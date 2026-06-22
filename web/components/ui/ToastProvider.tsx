"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Icon } from "@/lib/icons";

type ToastItem = { id: number; msg: string; leaving: boolean };

const ToastContext = createContext<(msg: string) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const toast = useCallback((msg: string) => {
    const id = ++counter.current;
    setItems((prev) => [...prev, { id, msg, leaving: false }]);
    setTimeout(() => {
      setItems((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
      setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== id));
      }, 300);
    }, 2800);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-wrap">
        {items.map((t) => (
          <div
            key={t.id}
            className="toast"
            style={t.leaving ? { opacity: 0, transform: "translateX(120%)", transition: ".3s" } : undefined}
          >
            <Icon name="check" />
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
