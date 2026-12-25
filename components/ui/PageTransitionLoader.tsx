"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShuttlecockLoader } from "./ShuttlecockLoader";

export function PageTransitionLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 700);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="reload-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-[#0A0B0E]/96 backdrop-blur-md"
        >
          <ShuttlecockLoader size="lg" label="Loading RallyTrack" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
