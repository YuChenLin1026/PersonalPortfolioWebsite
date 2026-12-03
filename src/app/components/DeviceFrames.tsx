import React, { useEffect, useRef, useState } from "react";

// Measures the width of a box so an iframe can be drawn at a fixed
// "real device" size and scaled down to fit.
function useBoxWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function useInView<T extends HTMLElement>(ref: React.RefObject<T | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setInView(true);
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, inView]);
  return inView;
}

function Spinner({ show }: { show: boolean }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-[#151515] transition-opacity duration-500 z-10"
      style={{ opacity: show ? 1 : 0, pointerEvents: show ? "auto" : "none" }}
    >
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-4 border-green-500/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-green-500 rounded-full border-t-transparent animate-spin"></div>
      </div>
    </div>
  );
}

/** A website shown at desktop size (1440 x 900) in a browser window, scaled to fit. */
export function DesktopSiteFrame({ src, title }: { src: string; title?: string }) {
  const VW = 1440;
  const VH = 900;
  const [boxRef, width] = useBoxWidth<HTMLDivElement>();
  const inView = useInView(boxRef);
  const [loaded, setLoaded] = useState(false);
  const scale = width ? width / VW : 0;

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#1a1a1a] shadow-xl">
      <div className="flex items-center gap-2 px-4 h-9 bg-[#202020] border-b border-white/5">
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]"></span>
        <span className="w-3 h-3 rounded-full bg-[#febc2e]"></span>
        <span className="w-3 h-3 rounded-full bg-[#28c840]"></span>
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          className="ml-3 flex-1 min-w-0 truncate text-xs text-gray-400 hover:text-green-400 bg-black/30 rounded-md px-3 py-1"
        >
          {src.replace(/^https?:\/\//, "")}
        </a>
      </div>
      <div
        ref={boxRef}
        className="relative w-full overflow-hidden bg-black"
        style={{ aspectRatio: `${VW} / ${VH}` }}
      >
        <Spinner show={!loaded} />
        {inView && scale > 0 && (
          <iframe
            src={src}
            title={title}
            onLoad={() => setLoaded(true)}
            className="absolute top-0 left-0 border-0 origin-top-left"
            style={{ width: VW, height: VH, transform: `scale(${scale})` }}
            allow="autoplay; fullscreen"
          />
        )}
      </div>
    </div>
  );
}

/** A mobile web app shown inside an iPhone frame (393 x 852 points). */
export function IPhoneFrame({ src, title }: { src: string; title?: string }) {
  const VW = 393;
  const VH = 852;
  const BEZEL = 14;
  const [boxRef, width] = useBoxWidth<HTMLDivElement>();
  const inView = useInView(boxRef);
  const [loaded, setLoaded] = useState(false);
  const scale = width ? width / VW : 0;

  return (
    <div className="flex justify-center py-4">
      <div
        className="relative bg-[#0b0b0b] shadow-2xl"
        style={{
          // Fit the whole phone on screen: 393:852 screen plus the bezel.
          width: "min(340px, 80vw, calc((100vh - 140px) * 0.4613 + 28px))",
          padding: BEZEL,
          borderRadius: 56,
          border: "2px solid #3a3a3c",
          boxShadow:
            "0 0 0 1px #1c1c1e inset, 0 30px 60px rgba(0,0,0,0.5)",
        }}
      >
        {/* side buttons */}
        <span className="absolute -left-[4px] top-[110px] w-[3px] h-[30px] rounded-l bg-[#3a3a3c]"></span>
        <span className="absolute -left-[4px] top-[160px] w-[3px] h-[56px] rounded-l bg-[#3a3a3c]"></span>
        <span className="absolute -left-[4px] top-[226px] w-[3px] h-[56px] rounded-l bg-[#3a3a3c]"></span>
        <span className="absolute -right-[4px] top-[180px] w-[3px] h-[86px] rounded-r bg-[#3a3a3c]"></span>
        <div
          ref={boxRef}
          className="relative w-full overflow-hidden bg-white"
          style={{ aspectRatio: `${VW} / ${VH}`, borderRadius: 42 }}
        >
          <Spinner show={!loaded} />
          {inView && scale > 0 && (
            <iframe
              src={src}
              title={title}
              onLoad={() => setLoaded(true)}
              className="absolute top-0 left-0 border-0 origin-top-left"
              style={{ width: VW, height: VH, transform: `scale(${scale})` }}
              allow="autoplay"
            />
          )}
          {/* Dynamic Island */}
          <span
            className="absolute left-1/2 -translate-x-1/2 bg-black rounded-full z-20 pointer-events-none"
            style={{ top: "1.3%", width: "32%", height: "3.6%" }}
          ></span>
        </div>
      </div>
    </div>
  );
}
