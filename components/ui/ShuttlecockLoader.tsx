"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ShuttlecockLoaderProps {
  label?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-12 w-12", px: 48, shadow: "w-7" },
  md: { box: "h-20 w-20", px: 80, shadow: "w-11" },
  lg: { box: "h-28 w-28", px: 112, shadow: "w-14" },
} as const;

export function ShuttlecockLoader({
  label,
  size = "md",
  fullScreen = false,
  className,
}: ShuttlecockLoaderProps) {
  const dims = SIZE_MAP[size];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label ?? "Loading"}
      className={cn(
        "flex flex-col items-center justify-center gap-3",
        fullScreen &&
          "min-h-[100dvh] w-full max-w-[480px] mx-auto bg-[#0A0B0E] px-6 sm:border-x sm:border-[#E2E8F0]/[0.07]",
        className
      )}
    >
      <div className="relative flex flex-col items-center justify-center">
        {/* Ambient amber glow behind logo */}
        <motion.div
          animate={{ opacity: [0.22, 0.52, 0.22], scale: [0.88, 1.12, 0.88] }}
          transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 h-20 w-20 rounded-full bg-[#FF5E00]/30 blur-2xl"
        />

        {/* Animated jump-smash logo mark */}
        <motion.div
          animate={{
            y: [0, -14, 0],
            rotate: [-4, 3, -4],
            scale: [0.98, 1.04, 0.98],
          }}
          transition={{
            duration: 1.1,
            repeat: Infinity,
            ease: [0.45, 0, 0.55, 1],
          }}
          className={cn("relative", dims.box)}
        >
          <Image
            src="/logo-mark-light.png"
            alt="RallyTrack loading"
            width={dims.px}
            height={dims.px}
            className="h-full w-full object-contain drop-shadow-[0_6px_22px_rgba(255,94,0,0.4)]"
            priority
          />
        </motion.div>

        {/* Ground impact shadow */}
        <motion.div
          animate={{ scaleX: [1.12, 0.56, 1.12], opacity: [0.6, 0.2, 0.6] }}
          transition={{
            duration: 1.1,
            repeat: Infinity,
            ease: [0.45, 0, 0.55, 1],
          }}
          aria-hidden="true"
          className={cn(
            "mt-1 h-1.5 rounded-full bg-black/90 ring-1 ring-white/5",
            dims.shadow
          )}
        />
      </div>

      {label && (
        <div className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-[#94A3B8]">
          <span>{label}</span>
          <span className="inline-flex gap-0.5" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                animate={{ opacity: [0.25, 1, 0.25] }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  delay: i * 0.18,
                }}
                className="h-1 w-1 rounded-full bg-[#FFA800]"
              />
            ))}
          </span>
        </div>
      )}
    </div>
  );
}
