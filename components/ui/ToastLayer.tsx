"use client";

import { X } from "lucide-react";
import type { Toast } from "@/types/app";

type ToastLayerProps = {
  toasts: Toast[];
  onRemove: (id: number) => void;
};

export default function ToastLayer({ toasts, onRemove }: ToastLayerProps) {
  return (
    <div className="fixed right-4 top-4 z-[100] flex w-[calc(100vw-32px)] max-w-sm flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${
            toast.type === "success"
              ? "border-[#b7eadc] bg-[#ecfff9] text-[#126b57]"
              : toast.type === "error"
                ? "border-[#ffc5d0] bg-[#fff0f3] text-[#b0183a]"
                : "border-[#bfe8ff] bg-[#eef9ff] text-[#096999]"
          }`}
        >
          <p className="flex-1 font-medium">{toast.message}</p>
          <button
            type="button"
            onClick={() => onRemove(toast.id)}
            className="mt-0.5 text-current opacity-70 transition hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
