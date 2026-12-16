import { AnimatePresence, motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CalendarDays, Check, CheckCircle2, Copy, Download, FileUp, LoaderCircle, Mail, MessageCircle, Minus, Plus, RotateCcw, Share2, Ticket, Users } from "lucide-react";
import type { EventData, FormField } from "../data/events";
import { submitRegistration } from "../lib/api";
import { calendarICS, copyText, createTicketId, cx, downloadFile, formatLongDate, formatTime, googleCalendarUrl, usePersistentState, validateValue } from "../lib/utils";
import { PaymentArea } from "./ProgramSections";
import { BrandLogo, Reveal, SeatBar, SectionHeading } from "./ui";

type Values = Record<string, unknown>;
interface Confirmation { ticketId: string; name: string; email: string; mode: "solo" | "team"; waitlist: boolean; referral: string; }

function Field({ field, value, error, onChange, onBlur, inputId }: { field: FormField; value: unknown; error?: string; onChange: (value: unknown) => void; onBlur: () => void; inputId?: string }) {
  const id = inputId ?? `field-${field.id}`;
  const describedBy = `${field.help ? `${id}-help` : ""} ${error ? `${id}-error` : ""}`.trim() || undefined;
  const shared = { id, name: field.id, disabled: field.disabled, "aria-invalid": !!error, "aria-describedby": describedBy, onBlur };
  const stringValue = typeof value === "string" ? value : "";
  return (
    <div className={cx(field.type === "textarea" || field.type === "file" || field.type === "radio" ? "sm:col-span-2" : "")}>
      {field.type !== "checkbox" && <label htmlFor={id} className="mb-2 block text-xs font-semibold">{field.label}{field.required && <span className="ml-1 text-muted" aria-hidden="true">*</span>}</label>}
      {(["text", "email", "phone"].includes(field.type)) && <input {...shared} className="input" type={field.type === "phone" ? "tel" : field.type} inputMode={field.type === "phone" ? "tel" : undefined} autoComplete={field.id === "email" ? "email" : field.id === "phone" ? "tel" : field.id === "fullName" ? "name" : undefined} placeholder={field.placeholder} value={stringValue} onChange={(e) => onChange(e.target.value)} />}
      {field.type === "dropdown" && <select {...shared} className="input" value={stringValue} onChange={(e) => onChange(e.target.value)}><option value="">{field.placeholder ?? "Select an option"}</option>{field.options?.map((option) => <option key={option} value={option}>{option}</option>)}</select>}
      {field.type === "textarea" && <textarea {...shared} className="input" placeholder={field.placeholder} value={stringValue} onChange={(e) => onChange(e.target.value)} />}
      {field.type === "radio" && <fieldset aria-describedby={describedBy}><legend className="sr-only">{field.label}</legend><div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">{field.options?.map((option) => <label key={option} className={cx("flex min-h-11 flex-1 cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-xs transition-colors", stringValue === option ? "border-ink bg-raised" : "border-line bg-background hover:border-muted")}><input type="radio" name={id} value={option} checked={stringValue === option} disabled={field.disabled} onChange={() => onChange(option)} onBlur={onBlur} aria-invalid={!!error} aria-describedby={describedBy} className="h-4 w-4 accent-[var(--accent)]" />{option}</label>)}</div></fieldset>}
      {field.type === "checkbox" && <label className="flex cursor-pointer items-start gap-3 rounded-md border border-line bg-background p-3.5 text-xs leading-5"><input id={id} type="checkbox" checked={value === true} disabled={field.disabled} onChange={(e) => onChange(e.target.checked)} onBlur={onBlur} aria-invalid={!!error} aria-describedby={describedBy} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]" /><span>{field.label}{field.required && <span className="ml-1 text-muted" aria-hidden="true">*</span>}</span></label>}
      {field.type === "file" && <div className="relative"><input {...shared} type="file" accept={field.accept} onChange={(e) => onChange(e.target.files?.[0])} className="input cursor-pointer !py-2.5 text-xs file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-brand file:px-3 file:py-2 file:font-display file:text-[10px] file:font-extrabold file:text-black" /><FileUp size={15} className="pointer-events-none absolute right-4 top-4 hidden text-muted" /></div>}
      {field.help && <p id={`${id}-help`} className="mt-2 text-[11px] leading-4 text-muted">{field.help}</p>}
      {error && <p id={`${id}-error`} role="alert" className="field-error">{error}</p>}
    </div>
  );
}

function TicketCard({ event, confirmation }: { event: EventData; confirmation: Confirmation }) {
  const qrValue = `IEEE-CS|${confirmation.ticketId}|${event.id}|${confirmation.waitlist ? "WAITLIST" : "CONFIRMED"}`;
  return (
    <div className="ticket-edge overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex items-start justify-between gap-4 border-b border-line p-5 sm:p-7"><div><p className="eyebrow text-muted">IEEE COMPUTER SOCIETY</p><h3 className="mt-3 font-display text-2xl font-extrabold tracking-[-.045em] sm:text-3xl">{event.title}</h3><p className="mt-2 text-xs text-muted">{event.edition}</p></div><Ticket size={25} strokeWidth={1.4} /></div>
      <div className="grid gap-6 p-5 sm:grid-cols-[1fr_auto] sm:p-7">
        <div><div className="grid grid-cols-2 gap-5"><div><p className="eyebrow text-muted">DATE</p><p className="mt-2 text-sm font-semibold">{formatLongDate(event.start)}</p></div><div><p className="eyebrow text-muted">TIME</p><p className="numeric mt-2 text-sm font-semibold">{formatTime(event.start)}</p></div></div><div className="mt-5"><p className="eyebrow text-muted">VENUE</p><p className="mt-2 text-sm font-semibold">{event.venue.name}</p></div><div className="mt-5 border-t border-line pt-5"><p className="eyebrow text-muted">ATTENDEE</p><p className="mt-2 text-sm font-semibold">{confirmation.name}</p><p className="mt-1 break-all text-xs text-muted">{confirmation.email}</p></div></div>
        <div className="flex items-center justify-between gap-5 border-t border-dashed border-line pt-5 sm:block sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0"><div className="rounded-md bg-white p-2.5"><QRCodeSVG value={qrValue} size={122} bgColor="#FFFFFF" fgColor="#0A0A0A" level="M" marginSize={0} title={`Ticket QR for ${confirmation.ticketId}`} /></div><div className="text-right sm:mt-4 sm:text-center"><p className="eyebrow text-muted">{confirmation.waitlist ? "REFERENCE" : "TICKET ID"}</p><p className="numeric mt-1 font-display text-sm font-extrabold">{confirmation.ticketId}</p></div></div>
      </div>
      <div className="flex items-center justify-between border-t border-dashed border-line px-5 py-4 sm:px-7"><span className={cx("eyebrow", confirmation.waitlist ? "text-[var(--warning)]" : "text-[var(--success)]")}>{confirmation.waitlist ? "WAITLIST · NOT A SEAT" : "REGISTRATION CONFIRMED"}</span><span className="numeric text-[10px] text-muted">{confirmation.mode.toUpperCase()}</span></div>
    </div>
  );
}

function EmailPreview({ event, confirmation, onCalendar }: { event: EventData; confirmation: Confirmation; onCalendar: () => void }) {
  return (
    <Reveal className="mt-14 border-t border-line pt-12">
      <div className="mb-6 flex items-end justify-between gap-4"><div><p className="eyebrow text-muted">TRANSACTIONAL EMAIL</p><h3 className="mt-2 font-display text-2xl font-extrabold tracking-[-.035em]">Confirmation email preview</h3></div><Mail size={22} className="text-muted" /></div>
      <div className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-line bg-background shadow-xl">
        <div className="border-b border-line bg-surface p-5"><BrandLogo /><p className="mt-5 text-xs text-muted">To: {confirmation.email}</p></div>
        <div className="p-6 sm:p-9"><p className="eyebrow text-muted">{confirmation.waitlist ? "WAITLIST RECEIVED" : "YOU’RE REGISTERED"}</p><h4 className="mt-3 font-display text-2xl font-extrabold tracking-[-.04em]">{confirmation.waitlist ? "We’ll be in touch if a place opens." : `See you at ${event.shortTitle}, ${confirmation.name.split(" ")[0]}.`}</h4><p className="mt-4 text-sm leading-6 text-muted">{confirmation.waitlist ? "Keep this reference. Joining the waitlist is free and does not guarantee admission." : "Your ticket is attached below. Bring this QR and a valid college ID for a quick check-in."}</p>
          <dl className="mt-7 rounded-md border border-line bg-surface p-5 text-xs"><div className="flex justify-between gap-4 border-b border-line pb-3"><dt className="text-muted">Event</dt><dd className="text-right font-semibold">{event.title}</dd></div><div className="flex justify-between gap-4 border-b border-line py-3"><dt className="text-muted">Date & time</dt><dd className="numeric text-right font-semibold">{formatLongDate(event.start)}, {formatTime(event.start)}</dd></div><div className="flex justify-between gap-4 pt-3"><dt className="text-muted">Venue</dt><dd className="max-w-[65%] text-right font-semibold">{event.venue.name}</dd></div></dl>
          <div className="mt-6 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"><div className="rounded-md bg-white p-2"><QRCodeSVG value={confirmation.ticketId} size={94} bgColor="#FFFFFF" fgColor="#0A0A0A" /></div><div className="flex flex-wrap gap-2">{!confirmation.waitlist && <button onClick={onCalendar} className="btn btn-primary !min-h-10 !px-3 !text-[11px]"><CalendarDays size={14} />Add to Calendar</button>}<a href={event.registration.whatsapp} target="_blank" rel="noreferrer" className="btn btn-secondary !min-h-10 !px-3 !text-[11px]"><MessageCircle size={14} />WhatsApp group</a></div></div>
        </div><div className="border-t border-line bg-surface px-6 py-4 text-[10px] leading-5 text-muted">Reference {confirmation.ticketId} · Questions? cs.chapter@ieee.example<br />This is a design preview of the confirmation email, rendered in your current theme.</div>
      </div>
    </Reveal>
  );
}

function Success({ event, confirmation, onReset }: { event: EventData; confirmation: Confirmation; onReset: () => void }) {
  const [notice, setNotice] = useState("");
  const referral = `${window.location.origin}${window.location.pathname}#/event/${event.slug}?ref=${confirmation.referral}`;
  const calendar = () => { downloadFile(`${event.slug}-${confirmation.ticketId}.ics`, calendarICS(event, confirmation.ticketId), "text/calendar;charset=utf-8"); setNotice("Calendar file downloaded."); };
  const share = async () => {
    const data = { title: event.title, text: `Join me at ${event.title} by IEEE Computer Society.`, url: referral };
    if (navigator.share) { try { await navigator.share(data); setNotice("Share sheet opened."); return; } catch (error) { if ((error as Error).name === "AbortError") return; } }
    try { await copyText(referral); setNotice("Referral link copied to clipboard."); } catch { setNotice("Copy failed. Select the link below to copy it."); }
  };
  return (
    <motion.div key="success" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }}>
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-black"><Check size={24} strokeWidth={2.5} /></span><p className="eyebrow text-muted">{confirmation.waitlist ? "WAITLIST CONFIRMED" : "REGISTRATION COMPLETE"}</p><h2 className="mt-3 font-display text-[clamp(2.3rem,5vw,4.7rem)] font-extrabold leading-[1.03] tracking-[-.05em]">{confirmation.waitlist ? "You’re on the list." : "Your place is booked."}</h2><p className="mt-4 max-w-xl text-sm leading-6 text-muted">{confirmation.waitlist ? "We’ve saved your interest. If a seat becomes available, the chapter will contact you—no payment is due now." : "Save this ticket or use the calendar link below. Your confirmation is also stored on this device."}</p></div><button onClick={onReset} className="inline-flex items-center gap-2 self-start text-xs font-semibold text-muted hover:text-ink"><RotateCcw size={14} />New registration</button></div>
      <div className="grid gap-8 lg:grid-cols-12"><div className="lg:col-span-7"><TicketCard event={event} confirmation={confirmation} /></div><div className="lg:col-span-5"><div className="rounded-xl border border-line p-5 sm:p-6"><p className="eyebrow text-muted">NEXT STEPS</p><div className="mt-5 grid gap-2">{!confirmation.waitlist && <><button onClick={calendar} className="btn btn-primary w-full"><Download size={16} />Download calendar file</button><a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" className="btn btn-secondary w-full"><CalendarDays size={16} />Open Google Calendar</a></>}<a href={event.registration.whatsapp} target="_blank" rel="noreferrer" className={cx("btn w-full", confirmation.waitlist ? "btn-primary" : "btn-secondary")}><MessageCircle size={16} />Join WhatsApp group</a><button onClick={share} className="btn btn-secondary w-full"><Share2 size={16} />Share / referral link</button></div><div className="mt-5 border-t border-line pt-4"><label htmlFor="referral-link" className="eyebrow text-muted">YOUR REFERRAL LINK</label><div className="mt-2 flex gap-2"><input id="referral-link" readOnly value={referral} onFocus={(e) => e.target.select()} className="input min-w-0 !min-h-10 !px-3 !text-[10px]" /><button onClick={async () => { await copyText(referral); setNotice("Referral link copied."); }} className="icon-button !h-10 !w-10" aria-label="Copy referral link"><Copy size={14} /></button></div><p className="mt-2 text-[10px] leading-4 text-muted">Sharing is ready; referral attribution requires your backend.</p><p className="mt-2 text-[10px] leading-4 text-muted">WhatsApp is a configurable invite placeholder in events.ts; replace it with your chapter’s group URL before launch.</p></div></div></div></div>
      <AnimatePresence>{notice && <motion.p role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 inline-flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2 text-xs"><CheckCircle2 size={14} className="text-[var(--success)]" />{notice}</motion.p>}</AnimatePresence>
      <EmailPreview event={event} confirmation={confirmation} onCalendar={calendar} />
    </motion.div>
  );
}

export function Registration({ event, seats }: { event: EventData; seats: number }) {
  const emptyConfirmation = useMemo(() => null as Confirmation | null, []);
  const [confirmation, setConfirmation] = usePersistentState<Confirmation | null>(`ieee-confirmation-${event.id}`, emptyConfirmation);
  const [values, setValues] = usePersistentState<Values>(`ieee-draft-${event.id}`, {});
  const [members, setMembers] = usePersistentState<Values[]>(`ieee-team-${event.id}`, []);
  const [mode, setMode] = useState<"solo" | "team">(event.registration.modes[0]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const waitlist = seats === 0;

  useEffect(() => {
    setMode(event.registration.modes[0]);
    setErrors({});
    setServerError("");
    setConsent(false);
    setValues((current) => {
      const next = { ...current };
      event.registration.fields.filter((field) => field.type === "file").forEach((field) => { if (next[field.id] && !(next[field.id] instanceof File)) delete next[field.id]; });
      return next;
    });
  }, [event.id, event.registration.fields, event.registration.modes, setValues]);

  const update = (id: string, value: unknown) => { setValues((current) => ({ ...current, [id]: value })); if (errors[id]) setErrors((current) => ({ ...current, [id]: "" })); };
  const blur = (field: FormField) => { const error = validateValue(field, values[field.id]); setErrors((current) => ({ ...current, [field.id]: error })); };
  const updateMember = (index: number, id: string, value: unknown) => { setMembers((current) => current.map((member, i) => i === index ? { ...member, [id]: value } : member)); setErrors((current) => ({ ...current, [`member-${index}-${id}`]: "" })); };
  const switchMode = (next: "solo" | "team") => { setMode(next); if (next === "team") setMembers((current) => current.length >= event.registration.minTeam - 1 ? current : Array.from({ length: event.registration.minTeam - 1 }, (_, index) => current[index] ?? {})); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    event.registration.fields.forEach((field) => { const error = validateValue(field, values[field.id]); if (error) nextErrors[field.id] = error; });
    if (mode === "team") members.forEach((member, index) => event.registration.memberFields.forEach((field) => { const error = validateValue(field, member[field.id]); if (error) nextErrors[`member-${index}-${field.id}`] = error; }));
    if (!consent) nextErrors.consent = "Please accept the code of conduct and registration terms.";
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) { window.setTimeout(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(), 50); return; }
    setSubmitting(true); setServerError("");
    try {
      const response = await submitRegistration(event, { eventId: event.id, mode, values, members: mode === "team" ? members : [], consent, waitlist });
      if (!response.ok) { setServerError(response.message ?? "Registration could not be completed. Please try again."); return; }
      const ticketId = createTicketId(event.live.checkInPrefix || event.id.slice(0, 4).toUpperCase());
      setConfirmation({ ticketId, name: String(values.fullName ?? "Participant"), email: String(values.email ?? ""), mode, waitlist, referral: ticketId.replace(/-/g, "") });
      window.setTimeout(() => document.getElementById("register")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch { setServerError("A network error occurred. Your draft is saved; please try again."); } finally { setSubmitting(false); }
  };

  return (
    <section id="register" className="border-t border-line py-20 md:py-32">
      <div className="container-shell">
        <AnimatePresence mode="wait">{confirmation ? <Success key="confirmation" event={event} confirmation={confirmation} onReset={() => { setConfirmation(null); setValues({}); setMembers([]); setConsent(false); }} /> : <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <SectionHeading number="13" label={waitlist ? "WAITLIST" : "REGISTER"} title={waitlist ? "Be first to hear about a seat." : "Save your place in the room."} description={waitlist ? "All seats are currently allocated. Joining is free, carries no admission guarantee, and we’ll contact you only if a place opens." : "Complete the form below. Required fields are marked with an asterisk; your draft is saved locally as you type."} />
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4"><div className="rounded-lg border border-line bg-surface p-6 lg:sticky lg:top-24"><div className="flex items-end justify-between"><div><p className="eyebrow text-muted">{waitlist ? "EVENT AT CAPACITY" : "SEATS LEFT"}</p><p className="numeric mt-3 font-display text-5xl font-extrabold leading-none tracking-[-.05em]">{seats}</p></div><span className="numeric text-xs text-muted">/ {event.capacity}</span></div><div className="mt-5"><SeatBar seats={seats} capacity={event.capacity} /></div><dl className="mt-7 space-y-4 border-t border-line pt-6 text-xs"><div className="flex justify-between gap-4"><dt className="text-muted">Fee</dt><dd className="text-right font-semibold">{waitlist ? "Free waitlist" : event.details.fee}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Team size</dt><dd className="text-right font-semibold">{event.details.teamSize}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Deadline</dt><dd className="text-right font-semibold">{formatLongDate(event.details.deadline)}</dd></div></dl><div className="mt-6 border-t border-line pt-5"><PaymentArea /></div></div></div>
            <form ref={formRef} onSubmit={submit} noValidate className="lg:col-span-8">
              {event.registration.modes.length > 1 && <div className="mb-8"><p className="eyebrow mb-3 text-muted">REGISTRATION TYPE</p><div className="grid grid-cols-2 rounded-lg border border-line bg-surface p-1">{event.registration.modes.map((item) => <button type="button" key={item} onClick={() => switchMode(item)} className={cx("relative flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-xs font-semibold", mode === item ? "text-black" : "text-muted hover:text-ink")}>{mode === item && <motion.span layoutId="registration-mode" className="absolute inset-0 rounded-md bg-brand" />}<span className="relative flex items-center gap-2">{item === "team" ? <Users size={15} /> : <Ticket size={15} />}{item === "team" ? "Team registration" : "Solo registration"}</span></button>)}</div></div>}
              <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">{event.registration.fields.map((field) => <Field key={field.id} field={field} value={values[field.id]} error={errors[field.id]} onChange={(value) => update(field.id, value)} onBlur={() => blur(field)} />)}</div>
              {mode === "team" && <div className="mt-10 border-t border-line pt-8"><div className="mb-5 flex items-end justify-between gap-4"><div><p className="eyebrow text-muted">TEAM MEMBERS</p><p className="mt-2 text-xs text-muted">You are member 1. Add {event.registration.minTeam - 1}–{event.registration.maxTeam - 1} more.</p></div><span className="numeric font-display text-xl font-extrabold">{members.length + 1} / {event.registration.maxTeam}</span></div><AnimatePresence initial={false}>{members.map((member, index) => <motion.div key={index} initial={{ opacity: 0, height: 0, y: 10 }} animate={{ opacity: 1, height: "auto", y: 0 }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden"><div className="mb-4 rounded-lg border border-line bg-surface p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><p className="text-xs font-semibold">Member {index + 2}</p><button type="button" disabled={members.length <= event.registration.minTeam - 1} onClick={() => setMembers((current) => current.filter((_, i) => i !== index))} className="flex items-center gap-1 text-[11px] text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"><Minus size={13} />Remove</button></div><div className="grid gap-4 sm:grid-cols-2">{event.registration.memberFields.map((field) => <Field key={field.id} inputId={`member-${index}-${field.id}`} field={field} value={member[field.id]} error={errors[`member-${index}-${field.id}`]} onChange={(value) => updateMember(index, field.id, value)} onBlur={() => { const error = validateValue(field, member[field.id]); setErrors((current) => ({ ...current, [`member-${index}-${field.id}`]: error })); }} />)}</div></div></motion.div>)}</AnimatePresence><button type="button" disabled={members.length >= event.registration.maxTeam - 1} onClick={() => setMembers((current) => [...current, {}])} className="btn btn-secondary w-full disabled:opacity-40"><Plus size={15} />Add team member</button></div>}
              <div className="mt-8 border-t border-line pt-7"><label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-muted"><input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors((current) => ({ ...current, consent: "" })); }} aria-invalid={!!errors.consent} className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]" /><span>I agree to the IEEE code of conduct, event rules, and use of these details for event communication. <span className="text-ink">Required.</span></span></label>{errors.consent && <p role="alert" className="field-error">{errors.consent}</p>}</div>
              {serverError && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} role="alert" className="mt-5 rounded-md border border-[var(--error)] bg-[color-mix(in_srgb,var(--error)_8%,transparent)] p-4 text-xs text-[var(--error)]">{serverError}</motion.div>}
              <div className="mt-7 flex flex-col-reverse items-stretch justify-between gap-4 sm:flex-row sm:items-center"><p className="flex items-center gap-2 text-[11px] text-muted"><Check size={13} />Draft saved on this device</p><button type="submit" disabled={submitting} className="btn btn-primary min-w-48">{submitting ? <><LoaderCircle size={16} className="animate-spin" />Submitting…</> : <>{waitlist ? "Join Waitlist" : "Complete Registration"}<ArrowRight size={16} /></>}</button></div>
            </form>
          </div>
        </motion.div>}</AnimatePresence>
      </div>
    </section>
  );
}

export function RegistrationClosed({ event }: { event: EventData }) {
  return <section id="register" className="border-y border-line bg-surface py-16 md:py-20"><div className="container-shell"><Reveal className="flex flex-col justify-between gap-7 md:flex-row md:items-center"><div><p className="eyebrow text-muted"><span className="text-ink">13</span><span className="mx-2">/</span>REGISTRATION</p><h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-.04em]">The room is already live.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-muted">Registration for {event.title} is closed. Ticket holders can use the organizer desk for QR check-in and attendance support.</p></div><button disabled className="btn btn-secondary shrink-0">Registration closed</button></Reveal></div></section>;
}
