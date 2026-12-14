"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { usePersisted } from "@/lib/persist";
import { allCountries, formatPrice } from "@/lib/commerce";
import { BRAND } from "@/lib/brand";
import { CONTACT, whatsappWith } from "@/lib/policies";
import {
  DEFAULT_SPEC, EMBROIDERY, EMPTY_MEASUREMENTS, FABRICS, GARMENTS, MEASURE_FIELDS, OCCASIONS, PATTERNS, PLACEMENTS, SLEEVE_OPTIONS, THREADS,
  checkMeasurements, describe, estimate, newDesignRef, sleeveAllowed,
} from "@/lib/design";
import type { DesignRequest, DesignSpec, Measurements } from "@/lib/types";
import DesignArt from "@/components/DesignArt";
import { TelegramIcon, WhatsAppIcon } from "@/components/Icons";

const STEPS = ["Garment", "Fabric", "Tibeb", "Details", "Measurements", "Send"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Draft { spec: DesignSpec; m: Measurements }

export default function Builder() {
  const { user } = useAuth();
  const { currency, saveDesign } = useStore();
  const [draft, setDraft] = usePersisted<Draft>("sw-design-draft", { spec: DEFAULT_SPEC, m: EMPTY_MEASUREMENTS });
  const spec = { ...DEFAULT_SPEC, ...draft.spec };
  const m = { ...EMPTY_MEASUREMENTS, ...draft.m };
  const [step, setStep] = useState(0);
  const [view, setView] = useState<"front" | "back" | "detail">("front");
  const [showErrors, setShowErrors] = useState(false);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", country: "United States", via: "whatsapp" as DesignRequest["contactVia"], occasion: OCCASIONS[0], neededBy: "", notes: "" });
  const [contactErr, setContactErr] = useState("");
  const [sent, setSent] = useState<DesignRequest | null>(null);
  const [copied, setCopied] = useState(false);

  const minDate = useMemo(() => new Date(Date.now() + 21 * 864e5).toISOString().slice(0, 10), []);
  const setSpec = (p: Partial<DesignSpec>) => setDraft((d) => ({ ...d, spec: { ...DEFAULT_SPEC, ...d.spec, ...p } }));
  const setM = (p: Partial<Measurements>) => setDraft((d) => ({ ...d, m: { ...EMPTY_MEASUREMENTS, ...d.m, ...p } }));
  const errors = checkMeasurements(m);
  const price = estimate(spec);
  // Signed-in customers start with their saved details.
  useEffect(() => {
    if (!user) return;
    setContact((x) => ({
      ...x,
      name: x.name || user.name, email: x.email || user.email, phone: x.phone || user.phone,
      country: user.address?.country && allCountries.includes(user.address.country) ? user.address.country : x.country,
    }));
  }, [user]);
  const c = contact;
  const setC = (k: keyof typeof contact) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setContact({ ...c, [k]: e.target.value });

  function next() {
    if (step === 4 && Object.keys(errors).length) { setShowErrors(true); return; }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function goTo(i: number) {
    if (i > 4 && Object.keys(errors).length) { setStep(4); setShowErrors(true); return; }
    setStep(i);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (Object.keys(errors).length) { setStep(4); setShowErrors(true); return; }
    if (c.name.trim().length < 2) return setContactErr("Please enter your name.");
    if (!EMAIL_RE.test(c.email.trim())) return setContactErr("Please enter a valid email so we can send your quote.");
    if (c.via !== "email" && c.phone.trim().length < 6) return setContactErr("Please add your phone or WhatsApp number, or choose email as your contact.");
    setContactErr("");
    const now = new Date().toISOString();
    const req: DesignRequest = {
      kind: "design", number: newDesignRef(), createdAt: now, userId: user?.id,
      name: c.name.trim(), email: c.email.trim().toLowerCase(), phone: c.phone.trim(), country: c.country, contactVia: c.via,
      spec: { ...spec, sleeve: sleeveAllowed(spec.garment) ? spec.sleeve : "long" }, measurements: m,
      occasion: c.occasion, neededBy: c.neededBy, notes: c.notes.trim().slice(0, 800), estimate: price,
      status: "submitted", history: [{ status: "submitted", at: now }],
    };
    saveDesign(req);
    setSent(req);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const summaryText = (d: DesignRequest) => [
    `Hello ${BRAND.short}, I designed a piece on your website.`,
    `Reference: ${d.number}`,
    `Design: ${describe(d.spec)}`,
    `Measurements (${d.measurements.unit}): ${MEASURE_FIELDS.filter((f) => d.measurements[f.id]).map((f) => `${f.label.toLowerCase()} ${d.measurements[f.id]}`).join(", ")}`,
    `Occasion: ${d.occasion}${d.neededBy ? ` · needed by ${d.neededBy}` : ""}`,
    d.notes ? `Notes: ${d.notes}` : "",
    `Name: ${d.name} · ${d.country}`,
  ].filter(Boolean).join("\n");

  return (
    <div className="builder">
      <div className="builder-left">
      <div className="builder-stage">
        <div className="art">
          <DesignArt spec={spec} view={view} backdrop="#E9E4DC" scale={0.86} label={`Preview: ${describe(spec)}`} />
          <div className="seg" style={{ position: "absolute", top: 18, left: 18 }} role="group" aria-label="Preview view">
            {(["front", "back", "detail"] as const).map((v) => (
              <button key={v} className={view === v ? "on" : ""} aria-pressed={view === v} onClick={() => setView(v)}>{v === "detail" ? "Close-up" : v}</button>
            ))}
          </div>
        </div>
        <div className="stage-bar">
          <span style={{ maxWidth: 420 }}>{describe(spec)}</span>
          <span><span className="muted small">Estimate from </span><b>{formatPrice(price, currency)}</b></span>
        </div>
      </div>
      </div>

      <div className="builder-panel">
        {sent ? (
          <div>
            <span className="eyebrow" style={{ color: "var(--green)" }}>Design received</span>
            <h1 style={{ fontSize: 44 }}>Thank you, {sent.name.split(" ")[0]}.</h1>
            <p className="lede">Your design <b>{sent.number}</b> is with our atelier. We will reply with a quote by {sent.contactVia === "email" ? "email" : sent.contactVia === "whatsapp" ? "WhatsApp" : "Telegram"}. Nothing is made until you accept it.</p>
            <div className="notice" style={{ margin: "20px 0" }}>
              To reach our team straight away, send your design on WhatsApp or Telegram. The details are written for you.
            </div>
            <div style={{ display: "grid", gap: 10, maxWidth: 420 }}>
              <a className="btn" href={whatsappWith(summaryText(sent))} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} /> Send on WhatsApp</a>
              <button className="btn btn-outline" onClick={async () => {
                try { await navigator.clipboard.writeText(summaryText(sent)); setCopied(true); } catch { setCopied(false); }
                window.open(CONTACT.telegram, "_blank", "noopener");
              }}><TelegramIcon size={18} /> Copy details & open Telegram</button>
              {copied && <p className="small muted" style={{ margin: 0 }}>Copied. Paste the details into the Telegram chat.</p>}
              <Link className="btn btn-outline" href={`/track?order=${sent.number}&email=${encodeURIComponent(sent.email)}`}>Track this design</Link>
            </div>
            <hr className="rule" />
            <h2 className="h-label">What happens next</h2>
            <ol className="small muted" style={{ paddingLeft: 18, lineHeight: 2 }}>
              <li>Our atelier checks your design and measurements.</li>
              <li>You receive a quote and accept it in your account.</li>
              <li>We arrange payment, then weave and tailor your piece.</li>
              <li>It ships with a tracking number you can follow here.</li>
            </ol>
            {user ? (
              <Link className="link" href="/account?tab=designs">See it in my designs</Link>
            ) : (
              <p className="small muted">Create an account with {sent.email} to keep your designs and quotes in one place. <Link className="u" href="/sign-in?mode=up&next=/account?tab=designs">Create account</Link></p>
            )}
            <div style={{ marginTop: 28 }}>
              <button className="text-btn" onClick={() => { setSent(null); setStep(0); }}>Design another piece</button>
            </div>
          </div>
        ) : (
          <>
            <span className="eyebrow">Design your own · {BRAND.motto}</span>
            <h1 style={{ fontSize: 44 }}>{["Choose your garment", "Choose your fabric", "Weave your tibeb", "Finishing details", "Your measurements", "Review & send"][step]}</h1>
            <nav className="tabs-line" aria-label="Design steps" style={{ marginTop: 20 }}>
              {STEPS.map((s, i) => (
                <button key={s} className={step === i ? "on" : ""} aria-current={step === i ? "step" : undefined} onClick={() => goTo(i)}>{i + 1}. {s}</button>
              ))}
            </nav>

            {step === 0 && (
              <div className="opt-grid" role="radiogroup" aria-label="Garment">
                {GARMENTS.map((g) => (
                  <button key={g.id} role="radio" aria-checked={spec.garment === g.id} className={`opt ${spec.garment === g.id ? "on" : ""}`} onClick={() => setSpec({ garment: g.id })}>
                    <div className="thumb"><DesignArt spec={{ ...spec, garment: g.id }} label={g.label} /></div>
                    <div className="opt-text"><b>{g.label}</b><span>{g.who} · from {formatPrice(g.from, currency)}</span><span>{g.note}</span></div>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <>
                <div className="label" style={{ marginBottom: 14 }}>Fabric colour · <span style={{ color: "var(--ink)" }}>{spec.fabric}</span></div>
                <div className="swatch-row" role="radiogroup" aria-label="Fabric colour">
                  {FABRICS.map((f) => (
                    <button key={f.name} role="radio" aria-checked={spec.fabric === f.name} aria-label={`${f.name}: ${f.note}`} title={`${f.name} — ${f.note}`} className={`swatch ${spec.fabric === f.name ? "on" : ""}`} style={{ background: f.hex }} onClick={() => setSpec({ fabric: f.name, fabricHex: f.hex })} />
                  ))}
                </div>
                <p className="small muted" style={{ marginTop: 14 }}>{FABRICS.find((f) => f.name === spec.fabric)?.note}. All fabrics are handwoven cotton; ask us for chiffon or linen.</p>
                <div className="label" style={{ margin: "32px 0 14px" }}>Tibeb thread · <span style={{ color: "var(--ink)" }}>{spec.band}</span></div>
                <div className="swatch-row" role="radiogroup" aria-label="Thread colour">
                  {THREADS.map((t) => (
                    <button key={t.name} role="radio" aria-checked={spec.band === t.name} aria-label={t.name} title={t.name} className={`swatch ${spec.band === t.name ? "on" : ""}`} style={{ background: t.hex }} onClick={() => setSpec({ band: t.name, bandHex: t.hex })} />
                  ))}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="label" style={{ marginBottom: 14 }}>Pattern</div>
                <div className="opt-grid" role="radiogroup" aria-label="Tibeb pattern">
                  {PATTERNS.map((p) => (
                    <button key={p.id} role="radio" aria-checked={spec.pattern === p.id} className={`opt ${spec.pattern === p.id ? "on" : ""}`} onClick={() => setSpec({ pattern: p.id })}>
                      <div className="thumb"><DesignArt spec={{ ...spec, pattern: p.id }} view="detail" label={p.label} /></div>
                      <div className="opt-text"><b>{p.label}</b><span>{p.note}{p.add ? ` · +${formatPrice(p.add, currency)}` : ""}</span></div>
                    </button>
                  ))}
                </div>
                <div className="label" style={{ margin: "32px 0 14px" }}>Placement</div>
                <div className="opt-grid" role="radiogroup" aria-label="Tibeb placement">
                  {PLACEMENTS.map((p) => (
                    <button key={p.id} role="radio" aria-checked={spec.placement === p.id} className={`opt ${spec.placement === p.id ? "on" : ""}`} onClick={() => setSpec({ placement: p.id })}>
                      <div className="thumb"><DesignArt spec={{ ...spec, placement: p.id }} label={p.label} /></div>
                      <div className="opt-text"><b>{p.label}</b><span>{p.note}{p.add ? ` · ${p.add > 0 ? "+" : "−"}${formatPrice(Math.abs(p.add), currency)}` : ""}</span></div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="label" style={{ marginBottom: 14 }}>Embroidery</div>
                <div className="opt-grid" role="radiogroup" aria-label="Embroidery">
                  {EMBROIDERY.map((x) => (
                    <button key={x.id} role="radio" aria-checked={spec.embroidery === x.id} className={`opt ${spec.embroidery === x.id ? "on" : ""}`} onClick={() => setSpec({ embroidery: x.id })}>
                      <div className="thumb"><DesignArt spec={{ ...spec, embroidery: x.id }} label={x.label} /></div>
                      <div className="opt-text"><b>{x.label}</b><span>{x.note}{x.add ? ` · +${formatPrice(x.add, currency)}` : ""}</span></div>
                    </button>
                  ))}
                </div>
                {sleeveAllowed(spec.garment) ? (
                  <>
                    <div className="label" style={{ margin: "32px 0 14px" }}>Sleeves</div>
                    <div className="seg" role="radiogroup" aria-label="Sleeve length">
                      {SLEEVE_OPTIONS.map((s) => (
                        <button key={s.id} role="radio" aria-checked={spec.sleeve === s.id} className={spec.sleeve === s.id ? "on" : ""} onClick={() => setSpec({ sleeve: s.id })}>{s.label}</button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="small muted" style={{ marginTop: 24 }}>The wrap dress has a fixed short sleeve.</p>
                )}
              </>
            )}

            {step === 4 && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
                  <div className="seg" role="radiogroup" aria-label="Unit">
                    {(["cm", "in"] as const).map((u) => (
                      <button key={u} role="radio" aria-checked={m.unit === u} className={m.unit === u ? "on" : ""} onClick={() => setM({ unit: u })}>{u === "cm" ? "Centimetres" : "Inches"}</button>
                    ))}
                  </div>
                  <Link href="/size-guide" className="text-btn" target="_blank">How to measure</Link>
                </div>
                <div className="row">
                  {MEASURE_FIELDS.map((f) => (
                    <div className="field" key={f.id}>
                      <label htmlFor={`m-${f.id}`}>{f.label} ({m.unit}){f.required ? "" : " · optional"}</label>
                      <input id={`m-${f.id}`} className={`input ${showErrors && errors[f.id] ? "bad" : ""}`} inputMode="decimal" value={m[f.id]} onChange={(e) => setM({ [f.id]: e.target.value.replace(/[^\d.,]/g, "").slice(0, 6) })} aria-invalid={Boolean(showErrors && errors[f.id])} aria-describedby={`m-${f.id}-h`} />
                      <span id={`m-${f.id}-h`} className={showErrors && errors[f.id] ? "err" : "hint"}>{showErrors && errors[f.id] ? errors[f.id] : f.hint}</span>
                    </div>
                  ))}
                </div>
                <p className="small muted">Not sure? Ask someone to help you measure over light clothing, or <Link href="/appointments" className="u">book a fitting</Link> in {BRAND.city}.</p>
              </>
            )}

            {step === 5 && (
              <form onSubmit={submit} noValidate>
                <dl className="spec-list">
                  <dt>Design</dt><dd>{describe(spec)} <button type="button" className="text-btn" style={{ marginLeft: 8 }} onClick={() => setStep(0)}>Edit</button></dd>
                  <dt>Measurements</dt><dd>{MEASURE_FIELDS.filter((f) => m[f.id]).map((f) => `${f.label} ${m[f.id]} ${m.unit}`).join(" · ")} <button type="button" className="text-btn" style={{ marginLeft: 8 }} onClick={() => setStep(4)}>Edit</button></dd>
                  <dt>Estimate</dt><dd><span className="estimate">{formatPrice(price, currency)}</span><div className="small muted">Your final quote may differ. Shipping is quoted with it.</div></dd>
                </dl>
                <div className="row">
                  <div className="field"><label htmlFor="d-occ">Occasion</label><select id="d-occ" className="select" value={c.occasion} onChange={setC("occasion")}>{OCCASIONS.map((o) => (<option key={o}>{o}</option>))}</select></div>
                  <div className="field"><label htmlFor="d-date">Needed by · optional</label><input id="d-date" type="date" className="input" min={minDate} value={c.neededBy} onChange={setC("neededBy")} /><span className="hint">Allow at least three weeks.</span></div>
                </div>
                <div className="field"><label htmlFor="d-notes">Notes for the atelier · optional</label><textarea id="d-notes" className="textarea" maxLength={800} placeholder="Neckline, length, a photo you can share on WhatsApp, matching pieces for family…" value={c.notes} onChange={setC("notes")} /></div>
                <hr className="rule" />
                <h2 className="h-label">Where should we send your quote?</h2>
                <div className="row">
                  <div className="field"><label htmlFor="d-name">Full name</label><input id="d-name" className="input" autoComplete="name" value={c.name} onChange={setC("name")} /></div>
                  <div className="field"><label htmlFor="d-email">Email</label><input id="d-email" type="email" className="input" autoComplete="email" value={c.email} onChange={setC("email")} /></div>
                </div>
                <div className="row">
                  <div className="field"><label htmlFor="d-phone">Phone / WhatsApp</label><input id="d-phone" type="tel" className="input" autoComplete="tel" value={c.phone} onChange={setC("phone")} /></div>
                  <div className="field"><label htmlFor="d-country">Country</label><select id="d-country" className="select" value={c.country} onChange={setC("country")}>{allCountries.map((x) => (<option key={x}>{x}</option>))}</select></div>
                </div>
                <div className="label" style={{ marginBottom: 10 }}>Reply to me by</div>
                <div className="seg" role="radiogroup" aria-label="Preferred contact" style={{ marginBottom: 20 }}>
                  {(["whatsapp", "telegram", "email"] as const).map((v) => (
                    <button type="button" key={v} role="radio" aria-checked={c.via === v} className={c.via === v ? "on" : ""} onClick={() => setContact({ ...c, via: v })}>{v === "whatsapp" ? "WhatsApp" : v === "telegram" ? "Telegram" : "Email"}</button>
                  ))}
                </div>
                {contactErr && <p className="notice red" role="alert">{contactErr}</p>}
                <button className="btn btn-block">Send my design</button>
                <p className="demo-note" style={{ marginTop: 16 }}>Saved in this browser and in your account if you are signed in. On the next screen you can also send it straight to our team on WhatsApp or Telegram.</p>
              </form>
            )}

            {step < 5 && (
              <div className="builder-nav">
                <button className="btn btn-outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>Back</button>
                <button className="btn" onClick={next}>{step === 4 ? "Review" : `Next: ${STEPS[step + 1]}`}</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
