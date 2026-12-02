import {
  portfolioData,
  competitionData,
  projectData,
} from "./src/app/data/portfolio"
import {
  portfolioDataEn,
  competitionDataEn,
  projectDataEn,
} from "./src/app/data/portfolioEn"
import { internshipMinorWorks } from "./internship_report_content_v2"
const MINOR_WORKS = [
  {
    id: "m1",
    title: {
      zh: "圖書館視聽中心海報",
      en: "Library Audiovisual Center Posters",
    },
    desc: {
      zh: "在長庚大學圖書館視聽中心任職期間，負責「每月主題選播」企劃與視覺海報設計，從內容篩選、主題發想至視覺呈現皆獨立完成。透過資訊與視覺整合，提升內容傳達的清晰度與吸引力，並負責網站內容上架與維護。",
      en: 'During my tenure at the Chang Gung University Library Audiovisual Center, I was responsible for the planning and visual poster design of the "Monthly Theme Selection." I independently completed the process from content screening and theme conceptualization to visual presentation. Through the integration of information and visuals, I enhanced the clarity and attractiveness of content delivery, and was also responsible for uploading and maintaining website content.',
    },
    images: [
      "https://i.meee.com.tw/4Su0Mff.jpg",
      "https://i.meee.com.tw/GsJOe4H.jpg",
      "https://i.meee.com.tw/eGc4dJv.jpg",
      "https://i.meee.com.tw/uVxPBCU.jpg",
      "https://i.meee.com.tw/iloIaUl.jpg",
      "https://i.meee.com.tw/LiKIlAI.jpg",
    ],
  },
  {
    id: "m2",
    title: { zh: "圖書館資料櫃標籤", en: "Library File Cabinet Labels" },
    desc: {
      zh: "在圖書館任職期間，重新設計並優化館內所有資料櫃標籤系統。針對原有手寫且老舊、缺乏視覺識別的問題，導入清晰的資訊架構與圖像化設計，提升辨識效率與整體一致性，改善使用者查找體驗。",
      en: "During my tenure at the library, I redesigned and optimized the entire file cabinet labeling system. Addressing the issues of the original handwritten, outdated labels lacking visual identity, I introduced a clear information architecture and graphical design. This improved recognition efficiency and overall consistency, enhancing the user search experience.",
    },
    images: [
      "https://i.meee.com.tw/atTlF0I.jpg",
      "https://i.meee.com.tw/Xu3iXLQ.jpg",
      "https://i.meee.com.tw/ECg7PFt.jpg",
    ],
  },
  {
    id: "m3",
    title: {
      zh: "Cube Design - 光的方向",
      en: "Cube Design - Direction of Light",
    },
    desc: {
      zh: "《光的方向（The Direction of Light）》是我進入工業設計系後完成的第一件作品，也是一段從迷惘到逐漸找到方向的過程。歷經三次設計調整，我試著用最簡單的點、線、面，去表達人在人生中追尋目標的樣子：球體像是在人海中的我們，各自擁有不同背景；階梯象徵著每個人選擇的路，有高有低、有快有慢；而中央的光，則像是那個一直存在心中的方向，默默指引著我們前進。這個作品不只是形式的練習，更是我第一次嘗試把抽象的情感轉化為可以被看見、被感受的設計。",
      en: '"The Direction of Light" is the first project I completed after entering the Department of Industrial Design, representing a journey from confusion to gradually finding my path. After three design revisions, I attempted to express how people pursue their goals in life using the simplest elements of dots, lines, and planes. The spheres represent us in the sea of humanity, each with a different background; the stairs symbolize the paths we choose, some high, some low, some fast, some slow. The central light acts as the guiding direction that always exists within our hearts, silently leading us forward. This project is not merely an exercise in form, but my first attempt to transform abstract emotions into visible, tangible design.',
    },
    images: [
      "https://i.meee.com.tw/dO4PTPA.jpg",
      "https://i.meee.com.tw/dhhb29i.jpg",
      "https://i.meee.com.tw/Mwec7rO.png",
      "https://i.meee.com.tw/KqeSXaZ.jpg",
      "https://i.meee.com.tw/kE2pdVa.jpg",
      "https://i.meee.com.tw/NOJ5aQB.png",
    ],
  },
  {
    id: "m4",
    title: {
      zh: "idesk磁吸模組化工作平台",
      en: "iDesk Magnetic Modular Workspace",
    },
    desc: {
      zh: "這個專案是我第一次把 AI 工具實際用在完整的設計流程中。從前期的資料蒐集、用 AI 建立 Persona 做訪談，到後面整理需求、訂出設計方向，再用 Vizcom 把草圖慢慢轉成具體的產品造型。過程中我不只是讓 AI 幫我生圖，而是一直在「調整想法、修改指令、再優化結果」，最後做出 iDesk 這個磁吸模組化的工作桌。這次經驗讓我學到，AI 比較像是幫助我加速思考的工具，真正重要的還是自己怎麼定義問題、怎麼做設計判斷。",
      en: "This project marks my first hands-on experience integrating AI tools throughout the entire design process. From initial data collection and creating AI-generated personas for interviews, to consolidating requirements, establishing a design direction, and finally using Vizcom to translate sketches into concrete product forms. Throughout the process, I wasn't just having AI generate images for me; I was constantly refining ideas, tweaking prompts, and optimizing the output, eventually creating the iDesk magnetic modular workspace. This experience taught me that AI serves more as a tool to accelerate thinking, but what truly matters is how I define the problem and make design judgments.",
    },
    images: [
      "https://i.meee.com.tw/usVXdyN.jpg",
      "https://i.meee.com.tw/pFG2SS4.jpg",
      "https://i.meee.com.tw/hgdVF8b.jpg",
      "https://i.meee.com.tw/EIZto2P.jpg",
      "https://i.meee.com.tw/RV1QvX5.jpg",
    ],
  },
  ...internshipMinorWorks,
]
const translations = {
  zh: {
    "nav.home": "首頁",
    "nav.about": "關於",
    "nav.skills": "軟體專業",
    "nav.portfolio": "作品集",
    "nav.experience": "經歷",
    "nav.contact": "聯絡方式",
    "site.title": "個人履歷網站",

    "hero.greeting": "您好，我是",
    "hero.name": "林煜宸",
    "hero.role": "產品設計師 / 視覺設計師",
    "hero.desc": "專注於結合工業設計與視覺傳達，尋找科技與人性的平衡。",
    "hero.cta": "觀看作品",
    "hero.scroll": "向下滾動",

    "about.title": "關於我",
    "about.title_en": "About Me",
    "about.school_label": "就讀學校 :",
    "about.school_val": "長庚大學工業設計學系",
    "about.intro_label": "個人簡介 :",
    "about.intro_val":
      "我就讀於長庚大學工業設計學系二年級，關注平面設計、網頁前端與人因設計，並持續學習3D建模與程式開發，培養跨領域整合能力。從產品結構到介面細節，我享受在不斷修正中，讓設計更貼近使用者。對我而言，設計像一條繩子，慢慢拉近人與產品的距離；也像一個卡榫，讓想法穩定落實於生活。我習慣在感性觀察與理性分析之間來回推敲，從細節中持續優化。期望未來能將設計轉化為具實際價值的解決方案。",
    "about.resume": "詳細履歷",

    "resume.title": "林煜宸 - 個人履歷",
    "resume.download": "下載 PDF",
    "resume.print": "列印",
    "resume.education": "學歷",
    "resume.experience": "經歷",
    "resume.skills": "專業技能",
    "resume.projects": "精選專案",
    "resume.contact": "聯絡資訊",
    "resume.profile": "個人簡介",
    "resume.print_info": "請點擊 PDF 預覽畫面右上角的「列印」圖示",
    "resume.print_desc":
      "受限於瀏覽器安全性設定,無法直接從外部按鈕列印跨網域的檔案。",
    "resume.open_new_tab": "在新分頁開啟",
    "resume.back_about": "返回關於",
    "resume.loading_pdf": "載入 PDF 中...",

    "more_works.title": "更多作品",
    "more_works.subtitle": "工業設計與其他專案歷程",
    "more_works.coming_soon": "更多專案內容持續更新中...",

    "skills.title": "軟體專業",
    "skills.desc":
      "結合 3D 建模與 2D 視覺傳達，能夠獨立完成從概念發想到最終視覺呈現的完整設計流程。",
    "skills.proficiency_note": "（各項技能以百分比表示熟練程度）",
    "skills.3d": "3D 建模與渲染",
    "skills.2d": "視覺與介面設計",
    "skills.other": "其他技能",
    "skills.tab_2d": "平面",
    "skills.tab_3d": "3D",
    "skills.tab_web": "網頁",
    "skills.tab_ai": "AI",

    "portfolio.title": "作品集組合",
    "portfolio.desc":
      "探索我在工業設計、視覺傳達與數位介面上的代表作。點擊各項專案了解從概念發想至最終落地的詳細設計歷程。",
    "portfolio.more": "查看更多作品",

    "exp.title": "經驗歷程",
    "exp.desc":
      "從 2022 年至 2025 年，這裡紀錄著我在設計領域的成長軌跡與獲獎里程碑。",
    "exp.tab.competition": "競賽經歷",
    "exp.tab.project": "設計專案經歷",
    "exp.view_details": "查看詳情",
    "exp.view_cert": "查看證照",

    "project.not_found": "專案不存在",
    "project.back_home": "返回首頁",
    "project.back_portfolio": "返回作品集",
    "project.back_exp": "返回設計專案經歷",
    "project.overview": "專案概述",
    "project.concept": "設計美學與概念",
    "project.gallery": "作品展示",
    "project.video": "影片展示",
    "project.challenge": "挑戰與突破",
    "project.challenge_title": "挑戰 Challenge",
    "project.solution_title": "突破 Breakthrough",
    "project.process": "設計歷程",
    "project.doc": "設計提案簡報-SDGS問題探討與解決",
    "project.reflection": "設計心得與反思",
    "project.poster": "作品成果與海報展示",
    "project.info": "專案資訊",
    "project.category": "領域 Category",
    "project.date": "完成時間 Date",
    "project.team": "設計團隊 Team",
    "project.tools": "主要使用工具 Tools",
    "project.independent": "個人獨立專案",
    "project.team_project": "團隊合作專案",
    "project.members": "團隊人員：",
    "project.advisors": "指導老師：",
    "project.doc_alt_1":
      "影像與歷史的對話——《流麻溝十五號》電影特映活動設計歷程",
    "project.doc_alt_2": "沃土新生-可分解外殼企畫書",

    "project.locked_title": "專案尚未公開",
    "project.locked_desc":
      "此專案目前正在參與競賽中，為保護原創設計構想與參賽權益，在競賽報名截止前暫不公開。預計將於 {date} 後開放觀看，感謝您的理解與耐心等候！",
    "project.locked_ok": "了解",
    "contact.title": "聯絡方式",
    "contact.desc":
      "如果您對我的作品感興趣，或有任何合作機會，歡迎隨時與我聯繫！",
    "contact.heading": "期待您的邀請",
    "contact.subheading":
      "如果您目前正在尋找實習生，歡迎與我聯絡。我很期待能有機會參與實際的專案，與團隊一起合作，並從業界前輩身上學習更多設計相關的知識與經驗。",
    "contact.email": "電子郵件",
    "contact.social": "社群媒體",
    "contact.form_title": "傳送訊息",
    "contact.form_firstname": "名字 *",
    "contact.form_lastname": "姓氏 *",
    "contact.form_email": "電子郵件 *",
    "contact.form_phone": "電話",
    "contact.form_message": "訊息",
    "contact.form_placeholder_first": "請輸入名字",
    "contact.form_placeholder_last": "請輸入姓氏",
    "contact.form_placeholder_email": "請輸入電子郵件",
    "contact.form_placeholder_phone": "請輸入電話號碼",
    "contact.form_placeholder_msg": "請輸入您的訊息...",
    "contact.form_submit": "傳送訊息",
    "contact.form_submitting": "傳送中...",
    "contact.success": "訊息已成功傳送！",
    "contact.success_desc": "感謝您的來信，我會盡快回覆您。",
    "contact.error": "傳送失敗，請稍後再試。",
    "contact.error_desc": "請稍後再試，或直接透過電子郵件與我聯絡。",
    "contact.form_subject": "網站聯絡表單：來自",
    "contact.copyright": "© 2026 Yu-Chen Lin. All rights reserved.",
    "contact.privacy": "隱私權政策",
    "contact.terms": "服務條款",
    "contact.motto":
      "有人會為了細化一片花瓣，而通宵一整晚，有人為了一個步驟，而查遍整個網路，我們不是在感動自己，而是不甘心，因為我們的能力不只如此……",
  },
  en: {
    "nav.home": "Home",
    "nav.about": "About",
    "nav.skills": "Skills",
    "nav.portfolio": "Portfolio",
    "nav.experience": "Experience",
    "nav.contact": "Contact",
    "site.title": "Portfolio",

    "hero.greeting": "Hello, I am",
    "hero.name": "Yu-Chen Lin",
    "hero.role": "Product Designer / Visual Designer",
    "hero.desc":
      "Focusing on the combination of industrial design and visual communication, seeking the balance between technology and humanity.",
    "hero.cta": "View Works",
    "hero.scroll": "Scroll Down",

    "about.title": "About",
    "about.title_en": "Me",
    "about.school_label": "University :",
    "about.school_val": "Chang Gung University, Industrial Design",
    "about.intro_label": "Profile :",
    "about.intro_val":
      "I am currently a sophomore majoring in Industrial Design at Chang Gung University, focusing on graphic design, front-end web development, and human factors engineering, while continuously learning 3D modeling and programming to cultivate cross-disciplinary integration skills. From product structures to interface details, I enjoy the process of constant refinement to bring designs closer to users. To me, design is like a tether that gradually closes the distance between people and products; it is also like a joint that securely anchors ideas into everyday life. I navigate back and forth between intuitive observation and rational analysis, continuously optimizing through details. I hope to transform designs into practical, real-world solutions in the future.",
    "about.resume": "Detailed Resume",

    "resume.title": "Yu-Chen Lin - Resume",
    "resume.download": "Download PDF",
    "resume.print": "Print",
    "resume.education": "Education",
    "resume.experience": "Experience",
    "resume.skills": "Skills",
    "resume.projects": "Featured Projects",
    "resume.contact": "Contact",
    "resume.profile": "Profile",
    "resume.print_info":
      'Please click the "Print" icon in the upper right corner of the PDF preview.',
    "resume.print_desc":
      "Due to browser security settings, files from other domains cannot be printed directly via external buttons.",
    "resume.open_new_tab": "Open in new tab",
    "resume.back_about": "Back to About",
    "resume.loading_pdf": "Loading PDF...",

    "more_works.title": "MORE WORKS",
    "more_works.subtitle": "Industrial Design & Other Projects",
    "more_works.coming_soon": "More projects coming soon...",

    "skills.title": "Software Skills",
    "skills.desc":
      "Combining 3D modeling with 2D visual communication, capable of independently completing the entire design process from concept ideation to final visual presentation.",
    "skills.proficiency_note":
      "(Skills are expressed as a percentage of proficiency)",
    "skills.3d": "3D Modeling & Rendering",
    "skills.2d": "Visual & UI Design",
    "skills.other": "Other Skills",
    "skills.tab_2d": "2D Design",
    "skills.tab_3d": "3D",
    "skills.tab_web": "Web Design",
    "skills.tab_ai": "AI",

    "portfolio.title": "Portfolio",
    "portfolio.desc":
      "Explore my representative works in industrial design, visual communication, and digital interfaces. Click on each project to learn about the detailed design process from concept to completion.",
    "portfolio.more": "View More",

    "exp.title": "Experience Journey",
    "exp.desc":
      "From 2022 to 2025, this records my growth and award milestones in the design field.",
    "exp.tab.competition": "Competition Experience",
    "exp.tab.project": "Design Project Experience",
    "exp.view_details": "View Details",
    "exp.view_cert": "View Certificate",

    "project.not_found": "Project Not Found",
    "project.back_home": "Back to Home",
    "project.back_portfolio": "Back to Portfolio",
    "project.back_exp": "Back to Design Project Experience",
    "project.overview": "Project Overview",
    "project.concept": "Design Concept",
    "project.gallery": "Gallery",
    "project.video": "Video",
    "project.challenge": "Challenges & Breakthroughs",
    "project.challenge_title": "Challenge",
    "project.solution_title": "Breakthrough",
    "project.process": "Design Process",
    "project.doc":
      "Design Proposal Presentation - SDGs Problem Exploration and Solution",
    "project.reflection": "Reflection",
    "project.poster": "Project Results and Poster Display",
    "project.info": "Project Info",
    "project.category": "Category",
    "project.date": "Date",
    "project.team": "Team",
    "project.tools": "Tools",
    "project.independent": "Independent Project",
    "project.team_project": "Team Project",
    "project.members": "Members: ",
    "project.advisors": "Advisors: ",
    "project.doc_alt_1":
      "Dialogue between Image and History - Design Process of 'Untold Herstory' Special Screening Event",
    "project.doc_alt_2":
      "New Life in Fertile Soil - Biodegradable Shell Proposal",

    "project.locked_title": "Project Not Yet Public",
    "project.locked_desc":
      "This project is currently participating in a competition. To protect original design concepts and competition rights, it is temporarily closed to the public before the registration deadline. It will be available for viewing after {date}. Thank you for your understanding and patience!",
    "project.locked_ok": "Got it",
    "contact.title": "Contact",
    "contact.desc":
      "If you are interested in my work or have any collaboration opportunities, feel free to contact me!",
    "contact.heading": "Looking Forward to Your Invitation",
    "contact.subheading":
      "If you are currently looking for an intern, please feel free to contact me. I am looking forward to the opportunity to participate in actual projects, collaborate with the team, and learn more design-related knowledge and experience from industry seniors.",
    "contact.email": "Email",
    "contact.social": "Social Media",
    "contact.form_title": "Send a Message",
    "contact.form_firstname": "First Name *",
    "contact.form_lastname": "Last Name *",
    "contact.form_email": "Email *",
    "contact.form_phone": "Phone",
    "contact.form_message": "Message",
    "contact.form_placeholder_first": "Enter first name",
    "contact.form_placeholder_last": "Enter last name",
    "contact.form_placeholder_email": "Enter email address",
    "contact.form_placeholder_phone": "Enter phone number",
    "contact.form_placeholder_msg": "Enter your message...",
    "contact.form_submit": "Send Message",
    "contact.form_submitting": "Sending...",
    "contact.success": "Message sent successfully!",
    "contact.success_desc":
      "Thank you for your message. I will reply to you as soon as possible.",
    "contact.error": "Failed to send message.",
    "contact.error_desc":
      "Please try again later or contact me via email directly.",
    "contact.form_subject": "Website Contact Form: From",
    "contact.copyright": "© 2026 Yu-Chen Lin. All rights reserved.",
    "contact.privacy": "Privacy Policy",
    "contact.terms": "Terms of Service",
    "contact.motto":
      "Some stay up all night to refine a single petal. Some scour the entire web for a single step. We are not trying to move ourselves, but refusing to settle—because our true capabilities reach far beyond this...",
  },
}
export const seedDocument: any = {
  version: 1,
  works: [
    ...portfolioData.map((zh: any) => ({
      id: zh.id,
      section: "main",
      status: "published",
      zh,
      en: portfolioDataEn.find((en: any) => en.id === zh.id) || zh,
    })),
    ...MINOR_WORKS.map((work: any) => ({
      id: work.id,
      section: "more",
      status: "published",
      extra: work,
      zh: {
        title: work.title.zh,
        description: work.desc.zh,
        gallery: work.images,
        pdfUrls: work.pdfUrls || [],
      },
      en: {
        title: work.title.en,
        description: work.desc.en,
        gallery: work.images,
        pdfUrls: work.pdfUrls || [],
      },
    })),
  ],
  translations,
  competitionZh: competitionData,
  competitionEn: competitionDataEn,
  projectZh: projectData,
  projectEn: projectDataEn,
}

const halo: any = seedDocument.works.find(
  (w: any) => w.section === "main" && Number(w.id) === 1,
)
if (halo) {
  halo.en.designConcept =
    "The exterior of StarVessel Halo features a six-way extending geometric shape as its primary visual language, symbolizing the stable output of energy from the core outward while forming a product outline with supportive and structural stability. Through clean lines and symmetrical proportions, the overall design creates a product aesthetic that embodies both a sense of future technology and order.\n\nIn terms of material and visual design, the product uses a low-profile matte black as its main color tone, paired with a central ring-shaped LED energy indicator to create a visual focus akin to an energy core. The soft halo not only provides intuitive battery information but also further enhances the technological atmosphere, integrating function and visual language seamlessly.\n\nThrough the combination of bionic forms and technological vocabulary, StarVessel Halo transforms a daily charging device into a mobile energy equipment that possesses both a sense of technology and lifestyle aesthetics."
  halo.zh.designConcept =
    "StarVessel Halo 的外型以六向延伸的幾何造型作為主要視覺語言，象徵能量由核心向外穩定輸出，同時形成具有支撐性與結構穩定性的產品輪廓。透過簡潔的線條與對稱比例，整體營造出兼具未來科技感與秩序感的產品美學。\n\n在材質與視覺設計上，產品以低調霧黑作為主體色調，搭配中央環形 LED 能量指示燈，形成如同能源核心般的視覺焦點。柔和的光環不僅提供直覺化的電量資訊，也進一步強化科技氛圍，使功能與視覺語言形成整合。\n\n透過仿生造型與科技語彙的結合，StarVessel Halo 將日常充電裝置轉化為兼具科技感與生活美學的行動能源設備。"
}
