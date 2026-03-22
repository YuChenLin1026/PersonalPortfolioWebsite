import React from 'react';
import { ArrowLeft, Download, ExternalLink, Printer } from 'lucide-react';
import { Link } from 'react-router';
import { toast, Toaster } from 'sonner';
import { useLanguage } from '../context/LanguageContext';
import { motion } from "motion/react";
import { CustomCursor } from '../components/CustomCursor';

export function Resume() {
  const { t } = useLanguage();

  const handlePrint = () => {
    toast.info('請點擊 PDF 預覽畫面右上角的「列印」圖示', {
      description: '受限於瀏覽器安全性設定，無法直接從外部按鈕列印跨網域的檔案。',
      duration: 5000,
      action: {
        label: '在新分頁開啟',
        onClick: () => window.open('https://drive.google.com/file/d/14I2n8bfNj1pUFG4fjOh2VrXL5laZ_rCe/view?usp=sharing', '_blank')
      }
    });
  };

  return (
    <>
      <CustomCursor />
      <Toaster position="bottom-right" theme="dark" />
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="h-screen bg-[#0a0a0a] text-white flex flex-col font-sans overflow-hidden"
      >
      {/* Top Header Navigation */}
      <header className="px-4 md:px-8 py-3 flex items-center justify-between border-b border-white/10 bg-black/80 backdrop-blur-md z-50 flex-shrink-0 print:hidden">
        <Link 
          to="/#about" 
          className="inline-flex items-center gap-2 text-gray-400 hover:text-green-500 transition-colors duration-300"
        >
          <ArrowLeft size={20} />
          <span className="font-medium tracking-wide">返回關於</span>
        </Link>
        <div className="flex items-center gap-3">
          <a 
            href="https://drive.google.com/file/d/14I2n8bfNj1pUFG4fjOh2VrXL5laZ_rCe/view?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 border border-white/20 text-white text-sm font-medium rounded-full hover:bg-white/10 transition-colors duration-300"
            title="開啟於新分頁"
          >
            <ExternalLink size={16} />
            <span>在新分頁開啟</span>
          </a>
          <a 
            href="https://drive.google.com/file/d/14I2n8bfNj1pUFG4fjOh2VrXL5laZ_rCe/view?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2 bg-green-500 text-black text-sm font-bold rounded-full hover:bg-green-400 hover:shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all duration-300"
          >
            <Download size={16} />
            <span>{t("resume.download") || "下載 PDF"}</span>
          </a>
          <button 
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2 bg-green-500 text-black text-sm font-bold rounded-full hover:bg-green-400 hover:shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all duration-300"
            title="列印"
          >
            <Printer size={16} />
            <span className="hidden sm:inline">列印</span>
          </button>
        </div>
      </header>

      {/* Main Content - Fullscreen PDF Viewer */}
      <main className="flex-1 w-full relative bg-[#0a0a0a]">
        
        {/* Loading Indicator (Shows behind iframe initially) */}
        <div className="absolute inset-0 flex items-center justify-center z-0">
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <div className="w-8 h-8 border-2 border-green-500/30 border-t-green-500 rounded-full animate-spin"></div>
            <p className="text-sm font-medium tracking-wider animate-pulse">載入 PDF 中...</p>
          </div>
        </div>

        {/* Iframe for Google Drive PDF Preview */}
        <iframe 
          src="https://drive.google.com/file/d/14I2n8bfNj1pUFG4fjOh2VrXL5laZ_rCe/preview" 
          className="absolute inset-0 w-full h-full border-none z-10 print:w-full print:h-screen print:m-0 print:p-0"
          allow="autoplay"
          title="Resume PDF Viewer"
        />
        
      </main>
    </motion.div>
    </>
  );
}
