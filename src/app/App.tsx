import { CMSProvider } from "../../cmsContent"
import React, { useState, useEffect } from "react"
import { RouterProvider } from "react-router"
import { router } from "./routes"
import { LanguageProvider } from "./context/LanguageContext"
import { LoadingScreen } from "./components/LoadingScreen"
import { AnimatePresence } from "motion/react"

export default function App() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 防止瀏覽器自動翻譯
    document.documentElement.setAttribute("translate", "no")

    let meta = document.querySelector('meta[name="google"]')
    if (!meta) {
      meta = document.createElement("meta")
      meta.setAttribute("name", "google")
      meta.setAttribute("content", "notranslate")
      document.head.appendChild(meta)
    } else {
      meta.setAttribute("content", "notranslate")
    }
  }, [])

  return (
    <CMSProvider>
      <LanguageProvider>
        <AnimatePresence mode="wait">
          {loading && (
            <LoadingScreen key="loader" onComplete={() => setLoading(false)} />
          )}
        </AnimatePresence>
        <RouterProvider router={router} />
      </LanguageProvider>
    </CMSProvider>
  )
}
