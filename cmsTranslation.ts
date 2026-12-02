import { useRef, useState } from "react"

type Job = {
  key: string
  kind: string
  id?: string
  group?: string
  path: (string | number)[]
  text: string
  english: any
  originalText?: any
}
const workFields = [
  "title",
  "brief",
  "description",
  "designConcept",
  "category",
  "date",
  "challenge",
  "solution",
  "reflection",
  "tools",
  "process",
  "team",
]
const experienceFields = [
  "year",
  "title",
  "subtitle",
  "description",
  "certificateText",
  "linkText",
]
const get = (value: any, path: (string | number)[]) =>
  path.reduce((item, key) => item?.[key], value)
function set(value: any, path: (string | number)[], text: string) {
  let item = value
  path.slice(0, -1).forEach((key, i) => {
    item = item[key] ??= typeof path[i + 1] === "number" ? [] : {}
  })
  item[path[path.length - 1]] = text
}
function pair(doc: any, job: Job) {
  if (job.kind === "work") {
    const work = doc.works.find((w: any) => `${w.section}:${w.id}` === job.id)
    return [work?.zh, work?.en]
  }
  if (job.kind === "experience")
    return [
      doc[`${job.group}Zh`].find((x: any) => String(x.id) === job.id),
      doc[`${job.group}En`].find((x: any) => String(x.id) === job.id),
    ]
  return [doc.translations.zh, doc.translations.en]
}
export function translationChanges(before: any, after: any): Job[] {
  const jobs: Job[] = []
  function visit(
    old: any,
    value: any,
    english: any,
    base: Omit<Job, "key" | "path" | "text" | "english">,
    path: (string | number)[],
  ) {
    if (typeof value === "string") {
      if (old !== value)
        jobs.push({
          ...base,
          key: `${base.kind}:${base.group || ""}:${base.id || ""}:${JSON.stringify(path)}`,
          path,
          text: value,
          english,
          originalText: old,
        })
    } else if (Array.isArray(value))
      value.forEach((v, i) =>
        visit(old?.[i], v, english?.[i], base, [...path, i]),
      )
    else if (value && typeof value === "object")
      Object.keys(value).forEach((key) =>
        visit(old?.[key], value[key], english?.[key], base, [...path, key]),
      )
  }
  for (const work of after.works) {
    const old = before.works.find(
      (w: any) => w.id === work.id && w.section === work.section,
    )
    for (const field of workFields)
      visit(
        old?.zh?.[field],
        work.zh[field],
        work.en[field],
        { kind: "work", id: `${work.section}:${work.id}` },
        [field],
      )
  }
  for (const group of ["competition", "project"])
    for (const item of after[`${group}Zh`]) {
      const old = before[`${group}Zh`].find(
        (x: any) => String(x.id) === String(item.id),
      )
      const en = after[`${group}En`].find(
        (x: any) => String(x.id) === String(item.id),
      )
      for (const field of experienceFields)
        visit(
          old?.[field],
          item[field],
          en?.[field],
          { kind: "experience", group, id: String(item.id) },
          [field],
        )
    }
  for (const key of Object.keys(after.translations.zh))
    visit(
      before.translations.zh[key],
      after.translations.zh[key],
      after.translations.en[key],
      { kind: "text" },
      [key],
    )
  return jobs
}
export function applyTranslation(doc: any, job: Job, text: string) {
  const [zh, en] = pair(doc, job)
  if (
    !zh ||
    !en ||
    get(zh, job.path) !== job.text ||
    get(en, job.path) !== job.english
  )
    return null
  const next = structuredClone(doc)
  set(pair(next, job)[1], job.path, text)
  return next
}
export function translationChunks(text: string) {
  const encoder = new TextEncoder(),
    chunks: string[] = []
  let chunk = ""
  for (const character of text) {
    if (encoder.encode(chunk + character).length > 450) {
      chunks.push(chunk)
      chunk = ""
    }
    chunk += character
  }
  if (chunk) chunks.push(chunk)
  return chunks
}
const cache = new Map<string, string>()
export async function translateEnglish(text: string) {
  if (!/[\u3400-\u9fff]/.test(text)) return text
  if (cache.has(text)) return cache.get(text)!
  const paragraphs: string[] = []
  for (const paragraph of text.split(/(\n+)/)) {
    if (!paragraph.trim()) {
      paragraphs.push(paragraph)
      continue
    }
    const results: string[] = []
    for (const chunk of translationChunks(paragraph)) {
      if (!/[\u3400-\u9fff]/.test(chunk)) {
        results.push(chunk)
        continue
      }
      const query = new URLSearchParams({
        q: chunk,
        langpair: "zh-TW|en",
        mt: "1",
      })
      const response = await fetch(
        `https://api.mymemory.translated.net/get?${query}`,
        { signal: AbortSignal.timeout(25000), referrerPolicy: "no-referrer" },
      )
      const result = await response.json()
      if (
        !response.ok ||
        Number(result.responseStatus) !== 200 ||
        result.quotaFinished ||
        typeof result.responseData?.translatedText !== "string"
      )
        throw new Error(
          result.responseStatus === 429 || result.quotaFinished
            ? "今日翻譯額度已用完，請稍後重試或自行填寫英文。"
            : "翻譯服務暫時無法使用，原英文已保留。",
        )
      const entities: any = {
        "&amp;": "&",
        "&quot;": '"',
        "&#39;": "'",
        "&lt;": "<",
        "&gt;": ">",
      }
      results.push(
        result.responseData.translatedText.replace(
          /&amp;|&quot;|&#39;|&lt;|&gt;/g,
          (s: string) => entities[s],
        ),
      )
    }
    paragraphs.push(results.join(" "))
  }
  const value = paragraphs.join("")
  cache.set(text, value)
  return value
}
export function useAutoTranslation(
  getDocument: () => any,
  commit: (doc: any) => void,
) {
  const jobs = useRef(new Map<string, Job>()),
    running = useRef<Promise<void> | null>(null),
    enabledRef = useRef(true)
  const [enabled, enabledState] = useState(true),
    [pending, setPending] = useState(0),
    [status, setStatus] = useState("")
  function setEnabled(value: boolean) {
    enabledRef.current = value
    enabledState(value)
    if (!value) {
      jobs.current.clear()
      setPending(0)
      setStatus("已暫停自動翻譯，可直接編輯英文。")
    } else setStatus("儲存時只翻譯本次修改的中文。")
  }
  function queue(before: any, after: any) {
    if (!enabledRef.current) return
    const changed = translationChanges(before, after)
    for (const job of changed) {
      const previous = jobs.current.get(job.key)
      if (previous) job.originalText = previous.originalText
      if (job.text === job.originalText) jobs.current.delete(job.key)
      else jobs.current.set(job.key, job)
    }
    if (changed.length) {
      setPending(jobs.current.size)
      setStatus("中文已修改，按儲存草稿時只更新這些欄位的英文。")
    }
  }
  function flush(): Promise<void> {
    if (running.current) return running.current
    if (!enabledRef.current || !jobs.current.size) return Promise.resolve()
    const task = (async () => {
      while (enabledRef.current && jobs.current.size) {
        const job = jobs.current.values().next().value!
        const [zh, en] = pair(getDocument(), job)
        if (
          !zh ||
          !en ||
          get(zh, job.path) !== job.text ||
          get(en, job.path) !== job.english
        ) {
          if (jobs.current.get(job.key) === job) jobs.current.delete(job.key)
          continue
        }
        setStatus(`正在更新英文…剩餘 ${jobs.current.size} 個欄位`)
        const text = await translateEnglish(job.text)
        if (enabledRef.current) {
          const next = applyTranslation(getDocument(), job, text)
          if (next) commit(next)
        }
        if (jobs.current.get(job.key) === job) jobs.current.delete(job.key)
        setPending(jobs.current.size)
      }
      setPending(jobs.current.size)
      setStatus(
        enabledRef.current
          ? "英文已更新，可切換 English 檢查與微調。"
          : "已暫停自動翻譯。",
      )
    })()
      .catch((error) => {
        setStatus(error.message || "翻譯失敗，原英文已保留。請重試。")
        setPending(jobs.current.size)
        throw error
      })
      .finally(() => {
        running.current = null
      })
    running.current = task
    return task
  }
  return { enabled, setEnabled, pending, status, queue, flush }
}
