"use client";
import { useState } from "react";
export default function ContactForm({ kind = "message" }: { kind?: "message" | "fitting" }) {
  const [sent, setSent] = useState(false);
  if (sent) return <p className="notice green">Thank you. Our team will reply within one working day.</p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <div className="row">
        <div className="field"><label htmlFor="cn">Name</label><input id="cn" className="input" required /></div>
        <div className="field"><label htmlFor="ce">Email</label><input id="ce" className="input" type="email" required /></div>
      </div>
      {kind === "fitting" && (
        <div className="row">
          <div className="field"><label htmlFor="ct">Request</label><select id="ct" className="select"><option>Made to measure (send measurements)</option><option>Styling help</option><option>Fitting in Addis Ababa</option></select></div>
          <div className="field"><label htmlFor="cd">Needed by</label><input id="cd" className="input" type="date" /></div>
        </div>
      )}
      <div className="field"><label htmlFor="cm">{kind === "fitting" ? "Measurements and details" : "Message"}</label><textarea id="cm" className="textarea" required /></div>
      <button className="btn">{kind === "fitting" ? "Send request" : "Send message"}</button>
    </form>
  );
}
