// Browser-safe Supabase REST adapter. No administrator secret belongs in this file.
const env = (import.meta as any).env || {}
export const cmsConfig = {
  url: String(
    env.VITE_SUPABASE_URL || "https://ozsgxrtzfcwipumethnm.supabase.co",
  ).replace(/\/$/, ""),
  key: String(
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      env.VITE_SUPABASE_ANON_KEY ||
      "sb_publishable_85LPcnPWycSCKzIUN9ZAug_S83SJO9_",
  ),
}
export const configured = /^https:\/\//.test(cmsConfig.url) && !!cmsConfig.key
const sessionKey = "portfolio-cms-session-v1"
let session: any = null
let refreshing: Promise<any> | null = null
try {
  session = JSON.parse(sessionStorage.getItem(sessionKey) || "null")
} catch {}
function keepSession(value: any) {
  session = value
  if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value))
  else sessionStorage.removeItem(sessionKey)
}
export function hasSession() {
  return !!session?.access_token
}
async function request(
  path: string,
  options: RequestInit = {},
  authenticated = false,
): Promise<any> {
  if (!configured) throw new Error("尚未連接雲端資料庫，暫時無法儲存或同步。")
  if (cmsConfig.key.startsWith("sb_secret_"))
    throw new Error("請使用公開 publishable key，不能使用伺服器 secret key。")
  if (
    authenticated &&
    session &&
    session.expires_at * 1000 < Date.now() + 60000
  ) {
    if (!refreshing)
      refreshing = request("/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        body: JSON.stringify({ refresh_token: session.refresh_token }),
      })
        .then((value) => {
          keepSession({
            ...value,
            expires_at: Math.floor(Date.now() / 1000) + value.expires_in,
          })
          return value
        })
        .catch((error) => {
          keepSession(null)
          throw error
        })
        .finally(() => {
          refreshing = null
        })
    await refreshing
  }
  if (authenticated && !session?.access_token)
    throw new Error("登入已過期，請重新登入。")
  const headers = new Headers(options.headers)
  headers.set("apikey", cmsConfig.key)
  if (authenticated)
    headers.set("Authorization", `Bearer ${session.access_token}`)
  if (typeof options.body === "string")
    headers.set("Content-Type", "application/json")
  const response = await fetch(`${cmsConfig.url}${path}`, {
    ...options,
    headers,
    cache: "no-store",
    signal: options.signal || AbortSignal.timeout(90000),
  })
  const text = await response.text()
  let body: any
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = null
  }
  if (!response.ok) {
    if (response.status === 401)
      throw new Error("登入已過期或帳號密碼不正確，請重新登入。")
    if (response.status === 403)
      throw new Error("這個帳號沒有管理權限。請確認後台管理員設定。")
    if (body?.message?.includes("CMS_CONFLICT"))
      throw new Error(
        "雲端已有較新版本。請先匯出備份，再重新載入，避免蓋掉其他修改。",
      )
    throw new Error(
      body?.message ||
        body?.msg ||
        body?.error_description ||
        `雲端服務回應 ${response.status}，請稍後再試。`,
    )
  }
  return body
}
export async function signIn(email: string, password: string) {
  const value = await request("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
  keepSession({
    ...value,
    expires_at: Math.floor(Date.now() / 1000) + value.expires_in,
  })
  try {
    const owner = await request(
      "/rest/v1/rpc/cms_is_admin",
      { method: "POST", body: "{}" },
      true,
    )
    if (!owner) throw new Error("這個帳號沒有管理權限。")
  } catch (error) {
    keepSession(null)
    throw error
  }
}
export async function signOut() {
  try {
    if (hasSession()) await request("/auth/v1/logout", { method: "POST" }, true)
  } finally {
    keepSession(null)
  }
}
export async function readPublic() {
  const rows = await request(
    "/rest/v1/cms_public?id=eq.1&select=data,revision,updated_at",
  )
  return rows?.[0] || null
}
export async function readDraft() {
  const rows = await request(
    "/rest/v1/cms_drafts?id=eq.1&select=data,revision,updated_at",
    {},
    true,
  )
  return rows?.[0] || null
}
export async function saveDraft(data: any, expected: number) {
  return request(
    "/rest/v1/rpc/cms_save",
    {
      method: "POST",
      body: JSON.stringify({ p_data: data, p_expected: expected }),
    },
    true,
  )
}
export async function publishDraft(expected: number) {
  return request(
    "/rest/v1/rpc/cms_publish",
    { method: "POST", body: JSON.stringify({ p_expected: expected }) },
    true,
  )
}
const accepted = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "video/mp4",
]
export async function uploadFile(file: Blob, name: string) {
  if (!accepted.includes(file.type))
    throw new Error("支援 JPG、PNG、WebP、GIF、PDF 與 MP4 檔案。")
  if (file.size > 50 * 1024 * 1024)
    throw new Error("檔案超過 50 MB。請壓縮檔案，或改貼成果檔案連結。")
  const extension = ({
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "application/pdf": "pdf",
    "video/mp4": "mp4",
  } as any)[file.type]
  const path = `${session?.user?.id}/${crypto.randomUUID()}.${extension}`
  const body = new FormData()
  body.append("cacheControl", "3600")
  body.append("", file, name)
  await request(
    `/storage/v1/object/portfolio-media/${path}`,
    { method: "POST", body, headers: { "x-upsert": "false" } },
    true,
  )
  return `${cmsConfig.url}/storage/v1/object/public/portfolio-media/${path}`
}
// Imported Vite assets in the editor can be temporary preview URLs. Migrate them
// before the first cloud save so published content never depends on that editor.
export async function migrateBundledAssets(
  data: any,
  progress: (text: string) => void,
) {
  const urls = new Set<string>()
  function local(value: string) {
    const media = /\.(jpe?g|png|webp|gif|pdf|mp4)(?:\?|$)/i.test(value)
    return (
      value.startsWith("blob:") ||
      (media &&
        ((value.startsWith(import.meta.env.BASE_URL) && !value.startsWith("//")) ||
          value.startsWith(location.origin + import.meta.env.BASE_URL) ||
          /^https:\/\/[^/]*(makeproxy|figmacachedpreview)[^/]*\//.test(value)))
    )
  }
  function visit(value: any) {
    if (typeof value === "string" && local(value)) urls.add(value)
    else if (Array.isArray(value)) value.forEach(visit)
    else if (value && typeof value === "object")
      Object.values(value).forEach(visit)
  }
  visit(data)
  const migrated = new Map<string, string>()
  let count = 0
  for (const url of urls) {
    progress(`正在保存既有素材 ${++count} / ${urls.size}，請保留此頁。`)
    const response = await fetch(url)
    if (!response.ok)
      throw new Error("既有圖片讀取失敗，已停止儲存，原網站資料保持完整。")
    const blob = await response.blob()
    migrated.set(url, await uploadFile(blob, `original-${count}`))
  }
  function replace(value: any): any {
    if (typeof value === "string") return migrated.get(value) || value
    if (Array.isArray(value)) return value.map(replace)
    if (value && typeof value === "object")
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, replace(item)]),
      )
    return value
  }
  return replace(data)
}
