import React, { createContext, useContext, useEffect, useState } from "react"
import { seedDocument } from "./cmsSeed"
import { configured, readPublic } from "./cmsApi"

export type Work = {
  id: number | string
  section: "main" | "more"
  status: "published" | "draft" | "archived"
  zh: any
  en: any
  extra?: any
}
export type Document = {
  version: number
  works: Work[]
  translations: any
  competitionZh: any[]
  competitionEn: any[]
  projectZh: any[]
  projectEn: any[]
}
export function validDocument(data: any): data is Document {
  return (
    data?.version === 1 &&
    Array.isArray(data.works) &&
    data.works.every(
      (w: any) =>
        w &&
        w.id != null &&
        ["main", "more"].includes(w.section) &&
        w.zh &&
        w.en &&
        ["published", "draft", "archived"].includes(w.status),
    ) &&
    data.translations?.zh &&
    data.translations?.en &&
    ["competitionZh", "competitionEn", "projectZh", "projectEn"].every((k) =>
      Array.isArray(data[k]),
    )
  )
}
export function mainWorks(data: Document, language: string) {
  return data.works
    .filter((w) => w.section === "main" && w.status === "published")
    .map((w) => ({ ...(language === "en" ? w.en : w.zh), id: Number(w.id) }))
}
export function moreWorks(data: Document) {
  return data.works
    .filter((w) => w.section === "more" && w.status === "published")
    .map((w) => ({
      ...w.extra,
      id: String(w.id),
      title: { zh: w.zh.title, en: w.en.title },
      desc: { zh: w.zh.description, en: w.en.description },
      layout: w.zh.layout,
      images: w.zh.gallery || [],
      pdfUrls: w.zh.pdfUrls || [],
    }))
}
const CMSContext = createContext<any>(null)
export function CMSProvider({ children }: { children: React.ReactNode }) {
  const [document, setDocument] = useState<Document>(seedDocument as Document)
  const [publicRevision, setPublicRevision] = useState(0)
  const [cloudError, setCloudError] = useState("")
  const [ready, setReady] = useState(!configured)
  async function refresh() {
    if (!configured) return
    try {
      const row = await readPublic()
      if (row && validDocument(row.data)) {
        setDocument(row.data)
        setPublicRevision(row.revision)
      } else if (row) throw new Error("雲端資料格式不完整，目前顯示原有作品。")
      setCloudError("")
      setReady(true)
    } catch (error) {
      setCloudError((error as Error).message)
    }
  }
  useEffect(() => {
    refresh()
    const timer = window.setInterval(() => {
      if (documentVisibility()) refresh()
    }, 15000)
    const onFocus = () => refresh()
    window.addEventListener("focus", onFocus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("focus", onFocus)
    }
  }, [])
  const adminRoute = globalThis.location.pathname.replace(/\/$/, "").endsWith("/admin")
  return (
    <CMSContext.Provider
      value={{ document, publicRevision, cloudError, refresh }}
    >
      {!ready && !adminRoute ? (
        <div
          style={{
            minHeight: "100vh",
            display: "grid",
            placeContent: "center",
            padding: 32,
            background: "#080a09",
            color: "#d6dfda",
            textAlign: "center",
          }}
        >
          <p>
            {cloudError
              ? "作品內容暫時無法載入，請稍後再試。"
              : "正在載入作品…"}
          </p>
          <button
            onClick={refresh}
            style={{ marginTop: 16, padding: 12, color: "#4ade80" }}
          >
            重新載入
          </button>
        </div>
      ) : (
        children
      )}
    </CMSContext.Provider>
  )
}
function documentVisibility() {
  return globalThis.document.visibilityState === "visible"
}
export function useCMS() {
  const value = useContext(CMSContext)
  if (!value) throw new Error("CMSProvider is missing")
  return value
}
export function createWork(section: "main" | "more", works: Work[]): Work {
  const next =
    Math.max(
      0,
      ...works
        .filter((w) => w.section === section)
        .map((w) => Number(String(w.id).replace(/^m/, "")) || 0),
    ) + 1
  const empty = {
    title: "",
    brief: "",
    description: "",
    designConcept: "",
    category: "",
    date: "",
    imgUrl: "",
    bannerUrl: "",
    gallery: [],
    posterUrl: [],
    pdfUrls: [],
    process: [],
    tools: [],
    reflection: "",
    challenge: "",
    solution: "",
    team: { members: "", advisors: "" },
  }
  return {
    id: section === "main" ? next : `m${next}`,
    section,
    status: "draft",
    zh: structuredClone(empty),
    en: structuredClone(empty),
  }
}
