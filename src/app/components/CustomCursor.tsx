import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);

  // 使用 MotionValue 來追蹤滑鼠位置，這樣可以避免 React 在每次滑鼠移動時重新渲染整個元件，大幅提升效能
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // 為外圈加上平滑的彈簧物理效果
  const springConfig = { damping: 25, stiffness: 250, mass: 0.5 };
  const outerX = useSpring(mouseX, springConfig);
  const outerY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const updateMousePos = (e: MouseEvent) => {
      // 直接更新 MotionValue，不觸發 re-render
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName.toLowerCase() === "a" ||
        target.tagName.toLowerCase() === "button" ||
        target.closest("a") ||
        target.closest("button") ||
        target.classList.contains("cursor-pointer") ||
        window.getComputedStyle(target).cursor === "pointer"
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener("mousemove", updateMousePos);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", updateMousePos);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      {/* Outer Tracking Circle */}
      <motion.div
        style={{
          x: outerX,
          y: outerY,
        }}
        animate={{
          scale: isHovering ? 1.5 : 1,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`absolute -left-5 -top-5 w-10 h-10 border rounded-full transition-colors duration-300 ${
          isHovering ? "bg-green-500/10 border-green-400" : "border-green-500/50 bg-transparent"
        }`}
      />
      {/* Inner Glowing Dot */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
        }}
        animate={{
          scale: isHovering ? 0.5 : 1,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`absolute -left-1 -top-1 w-2 h-2 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.8)] transition-colors duration-300 ${
          isHovering ? "bg-green-400" : "bg-green-500"
        }`}
      />
    </div>
  );
}
