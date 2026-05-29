"use client";

import { MoreHorizontal, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

type StatCardProps = {
  title: string;
  value: string;
  active?: boolean;
  color?: "purple" | "pink" | "green";
  delay?: number;
};

export default function StatCard({
  title,
  value,
  active = false,
  color = "purple",
  delay = 0,
}: StatCardProps) {
  const colorClasses = {
    purple: {
      card: active
        ? "bg-[#6546d9] text-white"
        : "bg-white text-[#252333]",
      badge: active
        ? "bg-white/15 text-white"
        : "bg-[#f2efff] text-[#6546d9]",
      wave: active
        ? "from-white/5 via-white/40 to-white/10"
        : "from-[#6546d9]/5 via-[#6546d9]/35 to-[#6546d9]/10",
    },
    pink: {
      card: "bg-white text-[#252333]",
      badge: "bg-[#fff0f3] text-[#ff6584]",
      wave: "from-[#ff6584]/5 via-[#ff6584]/35 to-[#ff6584]/10",
    },
    green: {
      card: "bg-white text-[#252333]",
      badge: "bg-[#eafff8] text-[#25bea6]",
      wave: "from-[#25bea6]/5 via-[#25bea6]/35 to-[#25bea6]/10",
    },
  };

  const theme = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45 }}
      className={`relative h-[140px] overflow-hidden rounded-xl border border-slate-200 p-4 shadow-sm ${theme.card}`}
    >
      <div className="flex items-start justify-between">
        <p
          className={`text-xs ${
            active ? "text-white/80" : "text-[#9b98a8]"
          }`}
        >
          {title}
        </p>

        <MoreHorizontal
          size={18}
          className={active ? "text-white" : "text-[#4a4658]"}
        />
      </div>

      <h3 className="mt-4 text-[22px] font-bold">{value}</h3>

      <div className="absolute bottom-4 left-4 flex items-center gap-2">
        <div
          className={`flex h-7 items-center gap-1 rounded-full px-3 text-[11px] font-semibold ${theme.badge}`}
        >
          <TrendingUp size={13} />
          +12.08%
        </div>
      </div>

      <div className="absolute bottom-4 right-4 h-12 w-24 overflow-hidden">
        <div
          className={`absolute bottom-0 h-11 w-full bg-gradient-to-t ${theme.wave}`}
        />

        <svg
          viewBox="0 0 120 55"
          className="absolute bottom-0 left-0 h-full w-full"
          preserveAspectRatio="none"
        >
          <path
            d="M0 45 C12 45 15 38 22 38 C30 38 32 25 40 31 C48 38 52 45 60 35 C68 22 75 24 80 34 C87 48 95 39 100 30 C108 18 112 38 120 18 L120 55 L0 55 Z"
            fill="currentColor"
            className={active ? "text-white/25" : "text-current/20"}
          />
        </svg>
      </div>
    </motion.div>
  );
}