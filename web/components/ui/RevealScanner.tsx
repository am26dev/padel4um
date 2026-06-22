"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function scanReveal() {
  const els = document.querySelectorAll(".reveal:not(.in)");
  if (!("IntersectionObserver" in window)) {
    els.forEach((e) => e.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
  );
  els.forEach((e) => io.observe(e));
}

export function RevealScanner() {
  const pathname = usePathname();

  useEffect(() => {
    const id = requestAnimationFrame(scanReveal);
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
