"use client";
import { useState } from "react";

export default function Newsletter() {
  const [done, setDone] = useState(false);
  return (
    <section className="newsletter">
      <div className="eyebrow">Newsletter</div>
      <h2>Holiday edits, first</h2>
      <p className="muted">New collections before Genna, Timkat, Meskel and wedding season. Plus 10% off your first order.</p>
      {done ? (
        <p className="notice green" style={{ maxWidth: 460, margin: "18px auto 0" }}>Thank you. Use code <b>WELCOME10</b> on your first order.</p>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
          <input className="input" type="email" required placeholder="Email address" aria-label="Email address" />
          <button className="btn">Sign up</button>
        </form>
      )}
    </section>
  );
}
