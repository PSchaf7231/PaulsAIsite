"use client";
import { useState } from "react";
import s from "./directory.module.css";

export default function CardPhoto({src,office,fallback}:{src?:string;office?:string;fallback:string}) {
  const [failed,setFailed] = useState(false);
  const listing = src && office && !failed;
  return <div className={s.photo}>
    <img loading="lazy" alt="" src={listing ? src : fallback}
      ref={img => { if (listing && img?.complete && !img.naturalWidth) setFailed(true); }}
      onError={() => setFailed(true)} />
    <small>{listing ? "Courtesy of "+office : "Illustrative image"}</small>
  </div>;
}
