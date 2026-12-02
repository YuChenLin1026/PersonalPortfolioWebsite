import React, { useEffect } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export function Privacy() {
  const { language } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const content = {
    zh: {
      title: "隱私權政策",
      subtitle: "PRIVACY POLICY",
      lastUpdated: "最後更新日期：2026年3月25日",
      sections: [
        {
          heading: "1. 資料收集與使用",
          text: "本網站為個人作品集展示平台。當您主動透過聯絡表單聯繫我時，系統會收集您提供的姓名、電子郵件及訊息內容。這些資訊僅用於直接回覆您的諮詢，絕不會出售、交換或出租給任何第三方。",
        },
        {
          heading: "2. Cookie 與本地儲存",
          text: "本網站致力於極簡與效能，不使用侵入式的追蹤型 Cookie 進行行銷分析。我們僅使用瀏覽器的本地儲存 (Local Storage) 來記住您的語系選擇 (中文/英文)，以提供一致的瀏覽體驗。",
        },
        {
          heading: "3. 外部連結",
          text: "本網站可能包含指向其他外部網站的連結。點擊這些連結離開本站後，您將受該網站之隱私權政策約束，我們無法對外部網站的內容與隱私保護措施負責。",
        },
      ],
      back: "返回首頁"
    },
    en: {
      title: "Privacy Policy",
      subtitle: "PRIVACY POLICY",
      lastUpdated: "Last Updated: March 25, 2026",
      sections: [
        {
          heading: "1. Data Collection & Usage",
          text: "This website serves as a personal portfolio. When you actively contact me through the form, the system collects your name, email, and message. This information is used strictly to respond to your inquiries and will never be sold, traded, or rented to third parties.",
        },
        {
          heading: "2. Cookies & Local Storage",
          text: "Committed to minimalism and performance, this site does not use invasive tracking cookies for marketing. We only use browser Local Storage to remember your language preference (English/Chinese) for a consistent browsing experience.",
        },
        {
          heading: "3. External Links",
          text: "This website may contain links to external sites. Once you leave this site, you are governed by the privacy policies of those external sites. We are not responsible for the content or privacy practices of external websites.",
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
