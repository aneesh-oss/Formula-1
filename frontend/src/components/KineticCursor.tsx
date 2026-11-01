"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function KineticCursor() {
  const [isVisible, setIsVisible] = useState(false);
  const [cursorText, setCursorText] = useState("");
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth spring physics for cursor follower
  const springConfig = { damping: 28, stiffness: 350, mass: 0.5 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Only enable on non-touch devices
    if (window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    const moveCursor = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest("button, a, input, [data-cursor]");
      if (interactive) {
        setIsHoveringInteractive(true);
        const customText = interactive.getAttribute("data-cursor");
        if (customText) {
          setCursorText(customText);
        } else if (interactive.tagName === "BUTTON") {
          setCursorText("SELECT");
        } else if (interactive.tagName === "A") {
          setCursorText("VIEW");
        } else {
          setCursorText("");
        }
      } else {
        setIsHoveringInteractive(false);
        setCursorText("");
      }
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener("mousemove", moveCursor);
    window.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [mouseX, mouseY, isVisible]);

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Outer Telemetry Crosshair / Halo */}
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-pitwall-cyan/50 flex items-center justify-center backdrop-blur-[1px]"
        style={{
          x: cursorX,
          y: cursorY,
          width: isHoveringInteractive ? 56 : 28,
          height: isHoveringInteractive ? 56 : 28,
          backgroundColor: isHoveringInteractive ? "rgba(0, 240, 255, 0.12)" : "rgba(0, 240, 255, 0.04)",
          boxShadow: isHoveringInteractive ? "0 0 25px rgba(0, 240, 255, 0.35)" : "none",
          transition: "width 0.2s ease-out, height 0.2s ease-out, background-color 0.2s ease-out",
        }}
      >
        {cursorText && (
          <span className="text-[9px] font-mono font-black text-pitwall-cyan tracking-widest uppercase">
            {cursorText}
          </span>
        )}
      </motion.div>

      {/* Center High-Precision Core Dot */}
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_#ffffff]"
        style={{
          x: mouseX,
          y: mouseY,
          width: isHoveringInteractive ? 4 : 5,
          height: isHoveringInteractive ? 4 : 5,
        }}
      />
    </div>
  );
}

