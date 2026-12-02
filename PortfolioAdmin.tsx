import React, { useEffect, useState } from "react"
import { useCMS, createWork, validDocument, type Document, type Work } from "./cmsState"
import { configured, hasSession, signIn, signOut, readDraft, saveDraft, publishDraft, uploadFile, migrateBundledAssets } from "./cmsClient"
import setupSQL from "./cms-schema.sql?raw"
import "./cms-admin.css"

const copy = <T,>(value: T): T => structuredClone(value)
const sections: any = { main: "首頁作品", more: "更多作品", text: "網站文字", experience: "經歷管理", settings: "連線與備份" }
function download(name: string, value: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([value], { type }))
  const link = document.createElement("a"); link.href = url; link.download = name; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function Field({ label, value, onChange, multiline = false, hint = "", type = "text" }: any) {
  return <div className="field"><label>{label}{multiline ? <textarea value={value ?? ""} onChange={e => onChange(e.target.value)} /> : <input type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} />}</label>{hint && <p className="hint">{hint}</p>}</div>
}
function normalizeURL(value: string) {
  if (!value.trim()) return ""
  const parsed = new URL(value)
  if (parsed.protocol !== "https:") throw new Error("請貼上完整的 https:// 網址。")
  const id = value.match(/drive\.google\.com\/file\/d\/([^/]+)/)?.[1]
  return id ? `https://drive.google.com/file/d/${id}/preview` : value.trim()
}
export function PortfolioAdmin() {
  const cms = useCMS()
  const [authenticated, setAuthenticated] = useState(hasSession())
  const [draft, setDraft] = useState<Document>(() => copy(cms.document))
  const [revision, setRevision] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [section, setSection] = useState("main")
  const [selected, setSelected] = useState<string | null>(null)
  const [lang, setLang] = useState<"zh" | "en">("zh")
  const [filter, setFilter] = useState("all")
  const [query, setQuery] = useState("")
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [confirmPublish, setConfirmPublish] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [lastSaved, setLastSaved] = useState("")
  const [pendingURL, setPendingURL] = useState("")
  const keyOf = (w: Work) => `${w.section}:${w.id}`
  const work = draft.works.find(w => keyOf(w) === selected)
  useEffect(() => {
    if (!authenticated || !configured) return
    setBusy(true)
    readDraft().then(row => {
      if (row) {
        if (!validDocument(row.data)) throw new Error("草稿格式不完整，請先恢復備份。")
        setDraft(copy(row.data)); setRevision(row.revision); setLastSaved(row.updated_at)
      } else { setDraft(copy(cms.document)); setMessage("目前作品已載入。首次儲存會將既有素材一起保存在雲端。") }
      setLoaded(true)
    }).catch(e => setError(e.message)).finally(() => setBusy(false))
  }, [authenticated])
  useEffect(() => {
    const protect = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = "" } }
    window.addEventListener("beforeunload", protect)
    return () => window.removeEventListener("beforeunload", protect)
  }, [dirty])
  function change(next: Document) { setDraft(next); setDirty(true); setMessage(""); setConfirmPublish(false) }
  function updateWork(value: Work) { change({ ...draft, works: draft.works.map(w => keyOf(w) === keyOf(value) ? value : w) }) }
  function field(name: string, value: any, shared = false) {
    if (!work) return
    const next = copy(work)
    next[lang][name] = value
    if (shared) { next.zh[name] = value; next.en[name] = value }
    updateWork(next)
  }
  async function run(action: () => Promise<void>) {
    setBusy(true); setError(""); setMessage("")
    try { await action() } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  function validate() {
    if (!validDocument(draft)) throw new Error("資料格式不完整，無法儲存。")
    const keys = draft.works.map(keyOf)
    if (new Set(keys).size !== keys.length) throw new Error("作品編號重複，請先修正。")
    for (const w of draft.works.filter(w => w.status === "published")) {
      if (!w.zh.title?.trim() || !w.en.title?.trim()) throw new Error(`作品 ${w.id} 請填寫中文及英文標題，或先設為草稿。`)
      if (w.section === "main" && !w.zh.imgUrl) throw new Error(`「${w.zh.title}」請先加入封面。`)
      if (w.section === "more" && !w.zh.gallery?.length) throw new Error(`「${w.zh.title}」請至少加入一張展示圖片。`)
    }
  }
  async function persist() {
    validate()
    const value = await migrateBundledAssets(draft, setMessage)
    const row = await saveDraft(value, revision)
    setDraft(value); setRevision(row.revision); setDirty(false); setLastSaved(row.updated_at)
    return row.revision
  }
  async function save() { await run(async () => { await persist(); setMessage("草稿已儲存到雲端。前台仍顯示上一個發布版本。") }) }
  async function publish() {
    await run(async () => {
      const next = await persist()
      await publishDraft(next)
      await cms.refresh()
      setConfirmPublish(false)
      setMessage("已發布到前台。其他已開啟的頁面會在 15 秒內同步，重新整理也能立即讀取。")
    })
  }
  function move(w: Work, direction: number) {
    const all = [...draft.works], group = all.filter(item => item.section === w.section)
    const i = group.findIndex(item => keyOf(item) === keyOf(w)), target = group[i + direction]
    if (!target) return
    const a = all.indexOf(w), b = all.indexOf(target)
    ;[all[a], all[b]] = [all[b], all[a]]
    change({ ...draft, works: all })
  }
  async function files(files: FileList | null, target: string) {
    if (!files?.length || !work) return
    const existing = copy(work), data = existing[lang]
    await run(async () => {
      const urls: string[] = [], pdfs: any[] = []
      for (let i = 0; i < files.length; i++) {
        setMessage(`正在上傳 ${i + 1} / ${files.length}：${files[i].name}`)
        const url = await uploadFile(files[i], files[i].name)
        urls.push(url); pdfs.push({ title: files[i].name, url })
      }
      const value = target === "pdfUrls" ? [...(data.pdfUrls || []), ...pdfs] : ["gallery", "posterUrl"].includes(target) ? [...(Array.isArray(data[target]) ? data[target] : data[target] ? [data[target]] : []), ...urls] : urls[0]
      existing.zh[target] = value; existing.en[target] = value
      updateWork(existing); setMessage("檔案已上傳。請儲存草稿或發布，才能更新作品內容。")
    })
  }
  function upload(target: string, label: string, multiple = false, accept = "image/jpeg,image/png,image/webp,image/gif") {
    return <label className="upload">{label}<input aria-label={label} type="file" disabled={!configured || !authenticated || busy || !loaded} accept={accept} multiple={multiple} onChange={e => { files(e.target.files, target); e.target.value = "" }} /></label>
  }
  function media(target: string, title: string, pdf = false) {
    const values = work?.[lang][target] || []
    const items = Array.isArray(values) ? values : [values]
    function edit(index: number, value: any) { field(target, items.map((item, i) => i === index ? value : item), true) }
    return <section className="panel"><h3>{title}</h3><p className="hint">{pdf ? "使用這個專案自己的成果檔案，可上傳 PDF 或貼上 Google Drive 檔案連結。" : "只使用你上傳的原始作品圖；箭頭可調整展示順序。"}</p><div className="media-list">{items.map((item: any, index: number) => <div className="media-row" key={`${index}-${pdf ? item.url : item}`}>{pdf ? <span className="tag">PDF</span> : <img src={item} alt={`${title} ${index + 1}`} />}<div>{pdf ? <><Field label={`檔案 ${index + 1} 名稱`} value={item.title} onChange={(title: string) => edit(index, { ...item, title })} /><a href={item.url} target="_blank" rel="noreferrer">查看檔案</a></> : <a href={item} target="_blank" rel="noreferrer">查看原圖 {index + 1}</a>}<div className="row"><button type="button" aria-label={`${title} ${index + 1} 往前`} disabled={index === 0 || busy} onClick={() => { const next = [...items]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; field(target, next, true) }}>↑</button><button type="button" aria-label={`${title} ${index + 1} 往後`} disabled={index === items.length - 1 || busy} onClick={() => { const next = [...items]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; field(target, next, true) }}>↓</button><button className="danger" type="button" onClick={() => field(target, items.filter((_, i) => i !== index), true)}>從作品移除</button></div></div></div>)}</div>{upload(target, pdf ? "上傳成果 PDF" : "新增原始圖片", true, pdf ? "application/pdf" : undefined)}<details><summary>{pdf ? "使用檔案連結" : "使用圖片網址"}</summary><div className="row"><input aria-label={`${title}網址`} placeholder="https://…" value={pendingURL} onChange={e => setPendingURL(e.target.value)} /><button type="button" onClick={() => { try { const url = normalizeURL(pendingURL); if (!url) return; field(target, [...items, pdf ? { title: "成果檔案", url } : url], true); setPendingURL(""); setError("") } catch (e) { setError((e as Error).message) } }}>加入</button></div></details></section>
  }
  const total = draft.works.filter(w => w.status !== "archived").length
  const published = draft.works.filter(w => w.status === "published").length
  const canSave = configured && authenticated && loaded && !busy
  if (configured && !authenticated) return <div className="cms" style={{ display: "block" }}><main className="login"><form className="panel" onSubmit={e => { e.preventDefault(); run(async () => { await signIn(email, password); setPassword(""); setAuthenticated(true) }) }}><p className="muted">YU CHEN LIN · CONTENT MANAGER</p><h1>作品網站後台</h1><p>使用管理員帳號登入，新增作品並同步到前台。</p><Field label="電子郵件" value={email} onChange={setEmail} type="email" /><Field label="密碼" value={password} onChange={setPassword} type="password" />{error && <div role="alert" className="notice error">{error}</div>}<button type="submit" className="primary" disabled={busy}>{busy ? "登入中…" : "登入後台"}</button><p><a href="/">返回作品網站</a></p></form></main></div>
  return <div className="cms"><aside><div className="brand">作品管理後台<small>YU CHEN LIN</small></div>{Object.entries(sections).map(([key, title]) => <button key={key} className={section === key ? "active" : ""} disabled={busy} onClick={() => { setSection(key); setSelected(null); setPendingURL("") }}>{String(title)}</button>)}<a href="/" target="_blank" rel="noreferrer">↗ 開啟前台網站</a>{authenticated && <button disabled={busy} onClick={() => { if (!dirty || window.confirm("還有尚未儲存的修改，確定登出？")) run(async () => { await signOut(); setAuthenticated(false); setLoaded(false); setDirty(false); setSelected(null) }) }}>登出</button>}</aside><main><header><div><p className="status-line">網站內容管理 / {sections[section]}</p><h1>{work ? "編輯作品" : sections[section]}</h1><p>保留現有模板，專心整理你的作品與故事。</p></div><div className="row"><button disabled={!canSave} onClick={save}>儲存草稿</button><button disabled={!canSave} className="primary" onClick={() => setConfirmPublish(true)}>發布到前台</button></div></header>
    {!configured && <div className="notice warning"><strong>後台預覽 · 尚未連接雲端</strong><p>你可以查看與試編內容；目前無法儲存、上傳或同步，離開頁面後試編內容會消失。完成「連線與備份」設定後即可正式使用。</p><button onClick={() => { setSection("settings"); setSelected(null) }}>查看連線設定</button></div>}
    {configured && !loaded && <div className="notice warning">正在讀取雲端草稿；如果連線失敗，請確認資料表與管理員已設定完成。<button disabled={busy} onClick={() => location.reload()}>重新讀取</button></div>}
    <div aria-live="polite" role="status">{message && <div className="notice">{message}</div>}</div>{error && <div className="notice error" role="alert">{error}</div>}
    {confirmPublish && <section className="publish-confirm"><h2>將目前內容同步到前台</h2><p>會儲存全部修改，並公開 {published} 件「已發布」作品；草稿與已封存作品不會顯示。你目前的網站版型維持原樣。</p><div className="row"><button className="primary" disabled={!canSave} onClick={publish}>確認發布</button><button disabled={busy} onClick={() => setConfirmPublish(false)}>繼續編輯</button></div></section>}
    <p className="status-line">{dirty ? "● 有尚未儲存的修改" : "修改已與目前載入的草稿一致"}{lastSaved && ` · 上次儲存 ${new Date(lastSaved).toLocaleString("zh-TW")}`} · 草稿版本 {revision} / 前台版本 {cms.publicRevision}</p>
    <fieldset disabled={busy || configured && !loaded} style={{ border: 0, padding: 0, margin: "20px 0 0", minWidth: 0 }}>
    {work ? <><div className="editor-head"><div className="row"><button onClick={() => { setSelected(null); setPendingURL("") }}>← 作品列表</button><strong>{work.zh.title || "尚未命名的作品"}</strong><span className={`tag ${work.status}`}>{work.status === "published" ? "已發布" : work.status === "draft" ? "草稿" : "已封存"}</span></div></div><div className="editor-grid"><div className="editor-body"><section className="panel"><div className="language-tabs"><button className={lang === "zh" ? "active" : ""} onClick={() => setLang("zh")}>繁體中文</button><button className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>English</button></div><Field label="作品名稱" value={work[lang].title} onChange={(v: string) => field("title", v)} />{work.section === "main" && <><Field label="一句話摘要" value={work[lang].brief} onChange={(v: string) => field("brief", v)} /><div className="fields"><Field label="分類 / 設計領域" value={work[lang].category} onChange={(v: string) => field("category", v)} /><Field label="完成時間" value={work[lang].date} onChange={(v: string) => field("date", v)} /></div></>}<Field label="作品說明 / 專案概述" multiline value={work[lang].description} onChange={(v: string) => field("description", v)} />{work.section === "main" && <><Field label="設計概念" multiline value={work[lang].designConcept} onChange={(v: string) => field("designConcept", v)} /><Field label="挑戰" multiline value={work[lang].challenge} onChange={(v: string) => field("challenge", v)} /><Field label="突破與解決方式" multiline value={work[lang].solution} onChange={(v: string) => field("solution", v)} /></>}</section>
    {work.section === "main" && <section className="panel"><h3>封面與頁首</h3>{[ ["imgUrl", "首頁作品封面"], ["bannerUrl", "專案頁首大圖"] ].map(([key, label]) => <div className="field" key={key}><label>{label}</label>{work[lang][key] && <img style={{ width: "100%", maxHeight: 220, objectFit: "contain", background: "#edf2ee" }} src={work[lang][key]} alt={label} />}{upload(key, `替換${label}`)}<Field label={`${label}網址`} value={work[lang][key]} onChange={(value: string) => { if (!value || /^https:\/\//.test(value) || value.startsWith("/")) field(key, value, true); else setError("圖片網址請以 https:// 開頭。") }} /></div>)}</section>}
    {media("gallery", "作品展示")}{media("pdfUrls", "作品成果與海報展示", true)}{work.section === "main" && <>{media("posterUrl", "成果海報圖片")}<section className="panel"><h3>設計歷程</h3><p className="hint">依照自己的實際設計過程填寫；歷程圖片可放入上方「作品展示」。</p>{(work[lang].process || []).map((step: any, i: number) => <div className="process-step" key={i}><Field label={`階段 ${i + 1} 名稱`} value={step.phase} onChange={(value: string) => field("process", work[lang].process.map((s: any, n: number) => n === i ? { ...s, phase: value } : s))} /><Field label="階段說明" multiline value={step.details} onChange={(value: string) => field("process", work[lang].process.map((s: any, n: number) => n === i ? { ...s, details: value } : s))} /><div className="row"><button disabled={i === 0} onClick={() => { const next = [...work[lang].process]; [next[i - 1], next[i]] = [next[i], next[i - 1]]; field("process", next) }}>↑ 往前</button><button disabled={i === work[lang].process.length - 1} onClick={() => { const next = [...work[lang].process]; [next[i + 1], next[i]] = [next[i], next[i + 1]]; field("process", next) }}>↓ 往後</button><button className="danger" onClick={() => field("process", work[lang].process.filter((_: any, n: number) => n !== i))}>移除此階段</button></div></div>)}<button onClick={() => field("process", [...(work[lang].process || []), { phase: "", details: "" }])}>＋ 新增設計階段</button></section><section className="panel"><Field label="設計心得與反思" multiline value={work[lang].reflection} onChange={(v: string) => field("reflection", v)} /><Field label="主要使用工具（每行一項）" multiline value={(work[lang].tools || []).join("\n")} onChange={(v: string) => field("tools", v.split("\n").filter(Boolean))} /><Field label="設計團隊人員" value={Array.isArray(work[lang].team?.members) ? work[lang].team.members.join("、") : work[lang].team?.members || ""} onChange={(v: string) => field("team", { ...work[lang].team, members: v })} /><Field label="指導老師" value={Array.isArray(work[lang].team?.advisors) ? work[lang].team.advisors.join("、") : work[lang].team?.advisors || ""} onChange={(v: string) => field("team", { ...work[lang].team, advisors: v })} /><Field label="影片網址" value={work[lang].videoUrl || ""} onChange={(v: string) => { if (!v || /^https:\/\//.test(v)) field("videoUrl", v, true) }} /></section></>}</div><div className="panel sticky-panel preview"><h3>作品卡片預覽</h3>{(work.zh.imgUrl || work.zh.gallery?.[0]) && <img src={work.zh.imgUrl || work.zh.gallery[0]} alt="目前作品封面" />}<h2>{work[lang].title || "作品名稱"}</h2><p>{work[lang].brief || work[lang].description?.slice(0, 100)}</p><hr style={{ border: 0, borderTop: "1px solid #dfe5e3", margin: "20px 0" }} /><label>顯示狀態<select value={work.status} onChange={e => updateWork({ ...work, status: e.target.value as any })}><option value="draft">草稿（不公開）</option><option value="published">已發布（發布後顯示）</option><option value="archived">已封存（可恢復）</option></select></label><p className="hint">位置：{sections[work.section]} · 編號 {work.id}<br />圖片與 PDF 兩種語言共用，文字分開編輯。<br />上傳素材可透過連結瀏覽，草稿文字不公開。</p><button className="primary" disabled={!canSave} onClick={save}>儲存草稿</button><p className="hint">儲存後再按「發布到前台」公開更新。</p></div></div></> : ["main", "more"].includes(section) ? <><div className="cards"><div className="card">作品總數<strong>{total}</strong></div><div className="card">已發布<strong>{published}</strong></div><div className="card">草稿<strong>{draft.works.filter(w => w.status === "draft").length}</strong></div></div><div className="toolbar"><div className="row"><input aria-label="搜尋作品" placeholder="搜尋作品名稱…" value={query} onChange={e => setQuery(e.target.value)} /><select aria-label="篩選狀態" value={filter} style={{ width: "auto" }} onChange={e => setFilter(e.target.value)}><option value="all">全部狀態</option><option value="published">已發布</option><option value="draft">草稿</option><option value="archived">已封存</option></select></div><button className="primary" onClick={() => { const next = createWork(section as any, draft.works); change({ ...draft, works: [...draft.works, next] }); setSelected(keyOf(next)); setLang("zh") }}>＋ 新增作品</button></div><div className="work-list">{draft.works.filter(w => w.section === section && (filter === "all" || w.status === filter) && `${w.zh.title} ${w.en.title}`.toLowerCase().includes(query.toLowerCase())).map(w => <article className="work-row" key={keyOf(w)}>{(w.zh.imgUrl || w.zh.gallery?.[0]) ? <img src={w.zh.imgUrl || w.zh.gallery?.[0]} alt={w.zh.title} /> : <div className="placeholder" />}<div className="description"><h3>{w.zh.title || "尚未命名的作品"}</h3><p>{w.zh.category || sections[w.section]} · {w.zh.date || `編號 ${w.id}`}</p><span className={`tag ${w.status}`}>{w.status === "published" ? "已發布" : w.status === "draft" ? "草稿" : "已封存"}</span></div><div className="row"><button aria-label={`${w.zh.title} 往前排序`} disabled={draft.works.filter(x => x.section === section).indexOf(w) === 0} onClick={() => move(w, -1)}>↑</button><button aria-label={`${w.zh.title} 往後排序`} disabled={draft.works.filter(x => x.section === section).indexOf(w) === draft.works.filter(x => x.section === section).length - 1} onClick={() => move(w, 1)}>↓</button><button onClick={() => { setSelected(keyOf(w)); setPendingURL(""); setLang("zh") }}>編輯</button><button onClick={() => { const item = copy(w); const blank = createWork(w.section, draft.works); item.id = blank.id; item.status = "draft"; item.zh.title += "（副本）"; item.en.title += " (Copy)"; change({ ...draft, works: [...draft.works, item] }) }}>複製</button><button className="danger" onClick={() => updateWork({ ...w, status: w.status === "archived" ? "draft" : "archived" })}>{w.status === "archived" ? "恢復草稿" : "封存"}</button></div></article>)}</div>{!draft.works.some(w => w.section === section) && <div className="empty">這裡還沒有作品。點擊「新增作品」開始整理。</div>}</> : section === "text" ? <section className="panel"><h2>網站文字</h2><p>修改既有標題、簡介、聯絡區塊文字；發布後套用到原本的版型。</p><div className="language-tabs"><button className={lang === "zh" ? "active" : ""} onClick={() => setLang("zh")}>繁體中文</button><button className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>English</button></div>{[["site.title", "網站名稱"], ["about.school_val", "學校 / 科系"], ["about.intro_val", "個人簡介"], ["portfolio.title", "作品集標題"], ["portfolio.desc", "作品集說明"], ["more_works.title", "更多作品標題"], ["more_works.subtitle", "更多作品說明"], ["exp.desc", "經驗歷程說明"], ["contact.heading", "聯絡區塊標題"], ["contact.subheading", "聯絡區塊說明"], ["contact.motto", "個人座右銘"], ["contact.copyright", "版權文字"]].map(([key, label]) => <Field key={key} label={label} multiline={key.includes("val") || key.includes("desc") || key.includes("subheading") || key.includes("motto")} value={draft.translations[lang][key]} onChange={(v: string) => change({ ...draft, translations: { ...draft.translations, [lang]: { ...draft.translations[lang], [key]: v } } })} />)}</section> : section === "experience" ? <section className="panel"><h2>經歷管理</h2><p>沿用既有經歷資料，中文、英文分開儲存。原有專案連結與證照圖片會保留。</p>{[["competitionZh", "競賽經歷 · 中文"], ["competitionEn", "競賽經歷 · English"], ["projectZh", "設計專案經歷 · 中文"], ["projectEn", "設計專案經歷 · English"]].map(([key, label]) => <details key={key} style={{ margin: "18px 0" }}><summary>{label}（{(draft as any)[key].length}）</summary>{(draft as any)[key].map((item: any, i: number) => <div className="process-step" key={i}>{Object.entries(item).filter(([_, value]) => typeof value === "string" || typeof value === "number").map(([name, value]) => <Field key={name} label={(({ title: "經歷名稱", date: "日期", award: "獎項", description: "說明", imgUrl: "圖片網址", image: "圖片網址", projectId: "關聯作品編號", id: "編號" } as any)[name] || name)} multiline={name === "description"} value={value} onChange={(v: string) => change({ ...draft, [key]: (draft as any)[key].map((x: any, n: number) => n === i ? { ...x, [name]: typeof value === "number" ? Number(v) : v } : x) })} />)}</div>)}</details>)}</section> : <section className="panel"><h2>連線與備份</h2><p>連線狀態：{configured ? "已填入 Supabase 設定" : "尚未設定 Supabase"}</p><ol><li>在 Figma Make「設定 → Supabase」連接你自己的專案。</li><li>下載下方資料庫設定檔，在該專案 SQL Editor 執行，建立私人草稿、公開內容及管理員權限。</li><li>在 Supabase Authentication 手動建立管理員帳號，將帳號 UUID 加入 cms_admins。關閉公眾註冊。</li><li>於 Figma Make Environment variables 設定 VITE_SUPABASE_URL 與 VITE_SUPABASE_PUBLISHABLE_KEY（或 VITE_SUPABASE_ANON_KEY），重新載入網站。</li><li>登入此後台，首次儲存既有作品，再發布內容。首次仍需更新 Figma 網站，之後內容更新由後台直接同步。</li></ol><div className="row"><button onClick={() => download("portfolio-cms-schema.sql", setupSQL, "text/plain")}>下載資料庫設定 SQL</button><button onClick={() => download(`portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(draft, null, 2))}>匯出目前內容備份</button></div><p className="hint">後台只使用公開 API key；不要把 service_role 或 secret key 放進網站。檔案移除與作品封存不會永久刪除原始素材。</p>{cms.cloudError && <div className="notice error">{cms.cloudError}</div>}</section>}
    </fieldset></main></div>
}
