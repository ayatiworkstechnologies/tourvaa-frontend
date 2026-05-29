"use client";

import {
  CircleCheck,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { motion } from "framer-motion";

type Task = {
  icon: LucideIcon;
  title: string;
  amount: string;
  from: string;
  to: string;
  primary: string;
  secondary: string;
};

const tasks: Task[] = [
  {
    icon: CircleCheck,
    title: "Pending Approval",
    amount: "$1,200.00",
    from: "Emilaia Tavares",
    to: "George Tavares",
    primary: "Approve",
    secondary: "Reject",
  },
  {
    icon: WalletCards,
    title: "Unreportsd Advances",
    amount: "$2,132.00",
    from: "Sophie Moukhigouli",
    to: "Playstation Corpo...",
    primary: "History",
    secondary: "Details",
  },
];

type PendingTasksProps = {
  onAction?: (message: string, type?: "success" | "error" | "info") => void;
};

export default function PendingTasks({ onAction }: PendingTasksProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.22, duration: 0.5 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-[#292738]">
          Pending Task
        </h3>

        <span className="text-xl leading-none text-[#2f2c3c]">...</span>
      </div>

      <div className="space-y-5">
        {tasks.map((task) => {
          const Icon = task.icon;

          return (
            <div
              key={task.title}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="mb-4 flex items-center gap-2">
                <Icon size={18} className="text-[#2f2c3c]" />

                <h4 className="text-sm font-semibold text-[#2f2c3c]">
                  {task.title}
                </h4>
              </div>

              <p className="text-xs text-[#9c98a8]">Amount</p>

              <h5 className="mb-4 text-2xl font-bold text-[#0b63d8]">
                {task.amount}
              </h5>

              <div className="mb-4 h-px bg-slate-200" />

              <div className="mb-5 grid grid-cols-2 gap-4">
                <div>
                  <p className="mb-2 text-xs text-[#9c98a8]">From</p>
                  <p className="truncate text-sm font-medium text-[#4d4a5a]">
                    {task.from}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs text-[#9c98a8]">To</p>
                  <p className="truncate text-sm font-medium text-[#4d4a5a]">
                    {task.to}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() =>
                    onAction?.(`${task.secondary} selected for ${task.title}`, "info")
                  }
                  className="h-11 rounded-md border border-slate-200 bg-white text-sm font-medium text-[#333041] transition hover:border-[#6546d9] hover:text-[#6546d9]"
                >
                  {task.secondary}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onAction?.(`${task.primary} selected for ${task.title}`, "success")
                  }
                  className="h-11 rounded-md bg-[#6546d9] text-sm font-medium text-white shadow-md shadow-[#6546d9]/20 transition hover:bg-[#5638c4]"
                >
                  {task.primary}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
