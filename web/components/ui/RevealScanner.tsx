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

    // Conteúdo carregado depois do mount (fetch client-side, ex. grids de /servicos, /loja)
    // não existe ainda quando o scan inicial corre — sem isto fica preso em opacity:0.
    const mo = new MutationObserver(() => scanReveal());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(id);
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
