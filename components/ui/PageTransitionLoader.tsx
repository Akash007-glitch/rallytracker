"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ShuttlecockLoader } from "./ShuttlecockLoader";

function getLoaderLabel(pathname: string): string {
  if (pathname.includes("/live")) return "Opening live score";
  if (pathname.includes("/analysis")) return "Loading analysis";
  if (pathname.startsWith("/players")) return "Loading players";
  if (pathname === "/matches/new") return "Setting up match";
  if (pathname.startsWith("/matches")) return "Loading matches";
  return "Loading RallyTrack";
}

export function PageTransitionLoader() {
  const pathname = usePathname();
  const lastPathRef = useRef<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState("Loading RallyTrack");
  const [durationMs, setDurationMs] = useState(650);

  // Trigger loader only when route mounts or actually changes.
  // Updating lastPathRef inside rAF ensures React Strict Mode's first
  // cancelled effect pass never swallows the real mount/hide cycle.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const isInitial = lastPathRef.current === null;
      if (!isInitial && lastPathRef.current === pathname) return;

      lastPathRef.current = pathname;
      setLabel(isInitial ? "Loading RallyTrack" : getLoaderLabel(pathname));
      setDurationMs(isInitial ? 650 : 380);
      setVisible(true);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // Guaranteed auto-dismiss whenever visible becomes true
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, durationMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [visible, durationMs]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="page-transition-loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-[#0A0B0E]/95 backdrop-blur-md"
        >
          <ShuttlecockLoader size="lg" label={label} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
