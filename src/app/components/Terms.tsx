import React, { useEffect } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export function Terms() {
  const { language } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const content = {
    zh: {
      title: "服務條款",
      subtitle: "TERMS OF SERVICE",
      lastUpdated: "最後更新日期：2026年3月25日",
      sections: [
        {
          heading: "1. 智慧財產權與禁止抄襲",
          text: "本網站及其內容（包含但不限於視覺設計、源代碼架構、React 元件、CSS 樣式表、文字與所有原創圖文資產）之著作權均歸 Yu-Chen Lin 所有。您不得在未經本人明確書面同意的情況下，複製、重製、散布或「抄襲」本站之設計框架或程式碼。任何形式之商業使用、修改或二次創作，均需事先獲得授權。",
        },
        {
          heading: "2. 使用者行為與責任",
          text: "本站僅作為個人作品集與聯繫管道使用。您同意在合理、合法的範圍內使用本網站，不得進行任何可能破壞網站安全性或可用性之行為（如惡意攻擊、自動化爬蟲等）。",
        },
        {
          heading: "3. 免責聲明",
          text: "本網站所提供的資訊及展示內容均「依現狀」提供。儘管我們致力於保持內容的準確性與最新性，但我們不對網站內容的完整性或無誤性作出任何明示或暗示的保證。對於您因存取或使用本站所導致的任何直接或間接損失，本站概不負責。",
        },
      ],
      back: "返回首頁"
    },
    en: {
      title: "Terms of Service",
      subtitle: "TERMS OF SERVICE",
      lastUpdated: "Last Updated: March 25, 2026",
      sections: [
        {
          heading: "1. Intellectual Property & Anti-Plagiarism",
          text: "All rights, including copyright, in this website and its contents (including but not limited to visual design, source code architecture, React components, CSS stylesheets, text, and original graphic assets) belong exclusively to Yu-Chen Lin. You may not copy, reproduce, distribute, or 'plagiarize' the design framework or code of this site without my explicit written consent. Any commercial use, modification, or derivative works require prior authorization.",
        },
        {
          heading: "2. User Conduct & Responsibilities",
          text: "This site serves solely as a personal portfolio and contact channel. You agree to use this site in a reasonable and lawful manner and not to engage in activities that may compromise its security or availability (e.g., malicious attacks, automated scraping).",
        },
        {
          heading: "3. Disclaimer of Liability",
          text: "The information and content provided on this website are on an 'as is' basis. While we strive to maintain accurate and up-to-date content, we make no explicit or implied guarantees regarding its completeness or error-free nature. We shall not be liable for any direct or indirect damages resulting from your access to or use of this site.",
        },
      ],
      back: "Back to Home"
    }
  };

  const t = content[language as keyof typeof content];

  return (
    <div className="min-h-screen bg-black text-gray-300 pt-32 pb-20 selection:bg-green-500/30">
      <div className="container mx-auto px-6 md:px-12 max-w-4xl">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-green-500 hover:text-green-400 mb-12 transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span>{t.back}</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            {t.title}
          </h1>
          <p className="text-green-500 tracking-widest text-sm mb-6">{t.subtitle}</p>
          <p className="text-gray-500 text-sm mb-12">{t.lastUpdated}</p>

          <div className="space-y-10">
            {t.sections.map((section, index) => (
              <div key={index} className="border-l-2 border-green-500/30 pl-6 hover:border-green-500 transition-colors">
                <h2 className="text-xl md:text-2xl font-semibold text-white mb-4">
                  {section.heading}
                </h2>
                <p className="leading-relaxed text-gray-400">
                  {section.text}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
