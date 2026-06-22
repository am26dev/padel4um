"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { HERO_SLIDES } from "@/lib/site-config";

export function HeroCarousel() {
  const [i, setI] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  function go(n: number) {
    setI(((n % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length);
  }

  function reset() {
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => setI((prev) => (prev + 1) % HERO_SLIDES.length), 6000);
  }

  useEffect(() => {
    reset();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  return (
    <section className="hero" id="hero" aria-label="Destaques">
      <div className="hero__track" id="hero-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {HERO_SLIDES.map((s, k) => (
          <div className="hero__slide" data-accent={s.accent} key={k}>
            <div className="hero__bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.bg} alt="" loading={k === 0 ? "eager" : "lazy"} />
            </div>
            <div className="container">
              <div className="hero__inner">
                <div className="hero__copy">
                  <span className="hero__tag">{s.tag}</span>
                  <h1>
                    {s.titleLine1}
                    <br />
                    <em>{s.titleLine2Em}</em>
                  </h1>
                  <p>{s.text}</p>
                  <div className="hero__actions">
                    <Link href={s.primary.href} className="btn btn--accent btn--lg">
                      {s.primary.label} <Icon name="arrowR" />
                    </Link>
                    <Link href={s.secondary.href} className="btn btn--outline-light btn--lg">
                      {s.secondary.label}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="hero__controls">
        <div className="container">
          <div className="hero__dots" id="hero-dots">
            {HERO_SLIDES.map((_, k) => (
              <button
                key={k}
                className={`hero__dot ${k === i ? "active" : ""}`}
                aria-label={`Slide ${k + 1}`}
                onClick={() => {
                  go(k);
                  reset();
                }}
              />
            ))}
          </div>
          <div className="hero__arrows">
            <button
              className="hero__arrow"
              aria-label="Anterior"
              onClick={() => {
                go(i - 1);
                reset();
              }}
            >
              <Icon name="chevL" />
            </button>
            <button
              className="hero__arrow"
              aria-label="Seguinte"
              onClick={() => {
                go(i + 1);
                reset();
              }}
            >
              <Icon name="chevR" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
