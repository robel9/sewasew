"use client";
import Script from "next/script";
import { useEffect, useState } from "react";

// Consent banner; Google Analytics 4 loads only after "Accept" and only if NEXT_PUBLIC_GA_ID is set.
const GA = process.env.NEXT_PUBLIC_GA_ID;

export default function Consent() {
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  useEffect(() => setChoice(localStorage.getItem("sw-consent")), []);
  const decide = (v: "yes" | "no") => { localStorage.setItem("sw-consent", v); setChoice(v); };
  return (
    <>
      {choice === "yes" && GA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA}');`}</Script>
        </>
      )}
      {choice === null && (
        <div role="dialog" aria-label="Cookie consent" className="consent">
          <p>We use essential storage for your bag and, with your permission, analytics to improve the shop.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button className="btn btn-sm" onClick={() => decide("yes")}>Accept</button>
            <button className="btn btn-sm btn-outline" onClick={() => decide("no")}>Essential only</button>
          </div>
        </div>
      )}
    </>
  );
}
