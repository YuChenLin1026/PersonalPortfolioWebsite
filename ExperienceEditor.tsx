import React, { useState, useRef } from "react"
import { uploadFile } from "./cmsApi"

function LocalFile({ label, accept = "image/jpeg,image/png,image/webp,image/gif", multiple = false, disabled, onFiles }: any) {
  const input = useRef<HTMLInputElement>(null)
  return <><button type="button" disabled={disabled} onClick={() => input.current?.click()}>{label}</button><input ref={input} type="file" aria-label={label} style={{ display: "none" }} accept={accept} multiple={multiple} onChange={e => { const files = Array.from(e.currentTarget.files || []); e.currentTarget.value = ""; if (files.length) onFiles(files) }} /></>
}
function Inline({ label, value, onChange, multiline = false, className = "" }: any) {
  const props = { "aria-label": label, value: value || "", placeholder: label, onChange: (e: any) => onChange(e.target.value), className: `exp-inline ${className}` }
  return <label className="exp-inline-label"><span className="exp-caption">{label}</span>{multiline ? <textarea {...props} rows={Math.max(5, Math.min(18, Math.ceil((value || "").length / 42)))} /> : <input {...props} />}</label>
}
function dateValue(value: string) {
  const year = value?.match(/\d{4}/)?.[0] || "0"
  const month = value?.match(/(\d{1,2})\s*月/)?.[1] || String(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].findIndex(m => value?.includes(m)) + 1)
  return Number(year) * 100 + Number(month)
}
export function ExperienceEditor({ document: doc, getDocument, onChange, lang, setLang, busy, onUpload }: any) {
  const [group, setGroup] = useState("competition"), [selected, setSelected] = useState<string | null>(null)
  const key = `${group}${lang === "zh" ? "Zh" : "En"}`
  const items = [...doc[key]].sort((a: any, b: any) => dateValue(b.year) - dateValue(a.year))
  function update(id: any, property: string, value: any, shared = false) {
    const current = getDocument()
    const next = { ...current, [key]: current[key].map((item: any) => String(item.id) === String(id) ? { ...item, [property]: value } : item) }
    if (shared) {
      const other = `${group}${lang === "zh" ? "En" : "Zh"}`
      next[other] = current[other].map((item: any) => String(item.id) === String(id) ? { ...item, [property]: value } : item)
    }
    onChange(next)
  }
  async function upload(id: any, property: string, files: File[], index?: number) {
    await onUpload(async () => {
      const urls = []
      for (const file of files) urls.push(await uploadFile(file, file.name))
      const item = getDocument()[key].find((x: any) => String(x.id) === String(id))
      if (!item) return
      const value = ["extraImages", "certificates"].includes(property) ? index === undefined ? [...(item[property] || []), ...urls] : item[property].map((url: string, i: number) => i === index ? urls[0] : url) : urls[0]
      update(id, property, value, true)
    })
  }
  function add() {
    const current = getDocument()
    const id = Math.max(0, ...["competitionZh", "projectZh", "competitionEn", "projectEn"].flatMap(k => current[k].map((x: any) => Number(x.id) || 0))) + 1
    const item = { id, year: `${new Date().getFullYear()} 年`, title: "新增經歷", subtitle: "", description: "" }
    onChange({ ...current, [`${group}Zh`]: [...current[`${group}Zh`], item], [`${group}En`]: [...current[`${group}En`], { ...item, year: String(new Date().getFullYear()), title: "", subtitle: "", description: "" }] })
    setSelected(String(id)); setLang("zh")
  }
  function remove(id: any) {
    if (!window.confirm("要移除這筆經歷嗎？儲存並發布後才會從前台移除。")) return
    const current = getDocument(), next = { ...current }
    for (const locale of ["Zh", "En"]) next[`${group}${locale}`] = current[`${group}${locale}`].filter((x: any) => String(x.id) !== String(id))
    onChange(next); setSelected(null)
  }
  function removeImage(item: any, index: number) {
    const current = getDocument(), next = { ...current }
    for (const locale of ["Zh", "En"]) {
      const name = `${group}${locale}`
      next[name] = current[name].map((x: any) => {
        if (String(x.id) !== String(item.id)) return x
        const result = { ...x, extraImages: (x.extraImages || []).filter((_: any, i: number) => i !== index) }
        for (const p of ["extraLinks", "extraProjectIds"]) if (x[p]) result[p] = x[p].filter((_: any, i: number) => i !== index)
        return result
      })
    }
    onChange(next)
  }
  return <section className="experience-canvas"><div className="exp-toolbar"><div><h2>經驗歷程</h2><p>和前台相同的時間軸。點「編輯這筆」就能在原位置改文字、換圖。</p></div><button type="button" className="primary" onClick={add} disabled={busy}>＋ 新增經歷</button></div><div className="exp-toolbar"><div className="language-tabs"><button type="button" className={group === "competition" ? "active" : ""} onClick={() => { setGroup("competition"); setSelected(null) }}>競賽經歷（{doc.competitionZh.length}）</button><button type="button" className={group === "project" ? "active" : ""} onClick={() => { setGroup("project"); setSelected(null) }}>設計專案經歷（{doc.projectZh.length}）</button></div><div className="language-tabs"><button type="button" className={lang === "zh" ? "active" : ""} onClick={() => setLang("zh")}>繁體中文</button><button type="button" className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>English</button></div></div><p className="hint">依日期由新到舊排列，與前台一致。圖片與連結會同步套用至兩種語言。</p><div className="exp-timeline">{items.map((item: any) => {
    const editing = selected === String(item.id)
    return <article key={item.id} className={`exp-card ${editing ? "editing" : ""}`}><div className="exp-dot"/><div className="exp-card-header"><div className="exp-heading">{editing ? <><Inline label="日期" className="exp-year" value={item.year} onChange={(v: string) => update(item.id, "year", v)} /><Inline label="經歷名稱" className="exp-title" value={item.title} onChange={(v: string) => update(item.id, "title", v)} /><Inline label={group === "competition" ? "獎項 / 成績" : "擔任角色 / 工作內容"} className="exp-subtitle" value={item.subtitle} onChange={(v: string) => update(item.id, "subtitle", v)} /></> : <><span className="exp-year-badge">{item.year || "尚未填寫日期"}</span><h3>{item.title || "尚未填寫名稱"}</h3><p>{item.subtitle}</p></>}</div><button type="button" onClick={() => setSelected(editing ? null : String(item.id))}>{editing ? "收合編輯 ↑" : "編輯這筆 ↓"}</button></div>{editing && <div className="exp-card-body"><div className="exp-content-grid"><div>{<Inline label="經歷說明" multiline value={item.description} onChange={(v: string) => update(item.id, "description", v)} />}<div className="exp-certificates">{[...(item.certificate ? [{ property: "certificate", url: item.certificate }] : []), ...(item.certificates || []).map((url: string, index: number) => ({ property: "certificates", url, index }))].map((cert: any, n: number) => <div className="exp-certificate" key={`${cert.property}:${n}`}><img src={cert.url} alt={`證書 ${n + 1}`} /><div><a href={cert.url} target="_blank" rel="noreferrer">查看證書 {n + 1}</a><LocalFile label={`替換證書 ${n + 1}`} disabled={busy} onFiles={(files: File[]) => upload(item.id, cert.property, files, cert.index)} /><button type="button" className="danger" onClick={() => update(item.id, cert.property, cert.property === "certificate" ? "" : item.certificates.filter((_: any, i: number) => i !== cert.index), true)}>移除此證書</button></div></div>)}<LocalFile label="＋ 從本機新增證書圖片" multiple disabled={busy} onFiles={(files: File[]) => upload(item.id, "certificates", files)} /></div></div><div className="exp-images"><div className="exp-image"><div className="exp-caption">經歷主要圖片</div>{item.image ? <img src={item.image} alt={item.title} /> : <div className="exp-image-empty">尚未加入主要圖片</div>}<LocalFile label={item.image ? "從本機替換主要圖片" : "從本機加入主要圖片"} disabled={busy} onFiles={(files: File[]) => upload(item.id, "image", files)} /></div>{(item.extraImages || []).map((url: string, i: number) => <div className="exp-image" key={i}><img src={url} alt={`相關圖片 ${i + 1}`} /><LocalFile label={`替換相關圖片 ${i + 1}`} disabled={busy} onFiles={(files: File[]) => upload(item.id, "extraImages", files, i)} /><button type="button" className="danger" onClick={() => removeImage(item, i)}>移除此圖</button></div>)}<LocalFile label="＋ 新增相關圖片" multiple disabled={busy} onFiles={(files: File[]) => upload(item.id, "extraImages", files)} /></div></div><details className="exp-links"><summary>關聯作品與按鈕設定</summary><label>連到哪個作品？<select value={item.projectId == null ? "" : String(item.projectId)} onChange={e => update(item.id, "projectId", e.target.value ? Number(e.target.value) : undefined, true)}><option value="">不指定作品（可使用下方連結）</option>{doc.works.filter((w: any) => w.section === "main" && w.status !== "archived").map((w: any) => <option value={String(w.id)} key={w.id}>{w.zh.title}</option>)}</select></label><Inline label="其他連結（作品未指定時使用）" value={item.link} onChange={(v: string) => update(item.id, "link", v, true)} /><Inline label="證書按鈕文字" value={item.certificateText} onChange={(v: string) => update(item.id, "certificateText", v)} /><Inline label="作品連結按鈕文字" value={item.linkText} onChange={(v: string) => update(item.id, "linkText", v)} /></details><div className="exp-card-footer"><p className="hint">修改會先留在草稿，按右上角「發布到前台」才會公開。</p><button type="button" className="danger" onClick={() => remove(item.id)}>移除此經歷</button></div></div>}</article>
  })}</div>{!items.length && <div className="empty">這裡還沒有經歷。點上方「新增經歷」開始。</div>}</section>
}
