"use client";
import { useEffect, useRef } from "react";
import { artwork } from "./art";
import s from "./directory.module.css";

export default function CardPhoto({ slug }: { slug: string }) {
  const water = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = water.current;
    if (!node || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-visible", entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [slug]);

  return (
    <div className={s.photo}>
      <img loading="lazy" alt="" src={artwork(slug, 640)} />
      {slug === "lotus-edge" && <span ref={water} className={s.water} aria-hidden="true" />}
      <small>AI illustration</small>
    </div>
  );
}
