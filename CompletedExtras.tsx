import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowRight, Award, Check, Download, FileText, LoaderCircle, Mail, Star } from "lucide-react";
import type { EventData } from "../data/events";
import { certificateSVG, downloadFile, usePersistentState, validateValue } from "../lib/utils";
import { Reveal, SectionHeading } from "./ui";

interface Feedback { rating: number; comment: string; submittedAt: string; }

export function CompletedExtras({ event }: { event: EventData }) {
  const resources = event.resources ?? [];
  const [certificateName, setCertificateName] = usePersistentState(`ieee-certificate-name-${event.id}`, "");
  const [certificateError, setCertificateError] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [feedback, setFeedback] = usePersistentState<Feedback | null>(`ieee-feedback-${event.id}`, null);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyError, setNotifyError] = useState("");
  const [notifying, setNotifying] = useState(false);
  const [notified, setNotified] = usePersistentState<string | null>(`ieee-notify-${event.id}`, null);

  const downloadCertificate = () => {
    if (certificateName.trim().length < 2) { setCertificateError("Enter the attendee name for the certificate."); return; }
    const reference = `${event.certificate?.reference ?? `IEEE-CS-${event.id.toUpperCase()}`}-${Date.now().toString(36).toUpperCase()}`;
    downloadFile(`${event.slug}-certificate-${certificateName.trim().toLowerCase().replace(/\s+/g, "-")}.svg`, certificateSVG(event, certificateName.trim(), reference), "image/svg+xml;charset=utf-8");
    setCertificateError("");
  };
  const submitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) { setFeedbackError("Choose a star rating."); return; }
    if (comment.trim().length < 10) { setFeedbackError("Add a comment of at least 10 characters."); return; }
    setFeedback({ rating, comment: comment.trim(), submittedAt: new Date().toISOString() });
    setFeedbackError("");
  };
  const notify = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateValue({ id: "notify", label: "Email address", type: "email", required: true }, notifyEmail);
    if (error) { setNotifyError(error); return; }
    setNotifying(true); setNotifyError("");
    // Local-only fallback: no request is claimed until a mailing API is connected.
    await new Promise((resolve) => window.setTimeout(resolve, 550));
    setNotified(notifyEmail.trim()); setNotifying(false);
  };

  return (
    <section id="resources" className="border-t border-line py-20 md:py-32">
      <div className="container-shell"><SectionHeading number="13" label="RESOURCES + FEEDBACK" title="Take the useful parts with you." description="Slides, checklists, certificates, and a direct line to the team planning the next edition." />
        <div className="grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-7"><div className="h-full rounded-xl border border-line bg-surface p-6 md:p-8"><div className="flex items-center justify-between"><div><p className="eyebrow text-muted">SLIDES + DOWNLOADS</p><h3 className="mt-2 font-display text-2xl font-extrabold tracking-[-.035em]">Event resource library</h3></div><FileText size={24} strokeWidth={1.4} /></div><div className="mt-7 border-t border-line">{resources.map((resource, index) => <div key={resource.title} className="grid gap-4 border-b border-line py-5 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-sm font-semibold">{resource.title}</p><p className="mt-1 text-xs leading-5 text-muted">{resource.description}</p><p className="eyebrow mt-2 !text-[8px] text-muted">{resource.type} · {(new Blob([resource.content]).size / 1024).toFixed(1)} KB · TEXT EXPORT</p></div><button onClick={() => downloadFile(`${event.slug}-${index + 1}-${resource.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`, resource.content)} className="btn btn-secondary !min-h-10 !px-3 !text-[11px]"><Download size={14} />Download</button></div>)}</div></div></Reveal>
          <Reveal delay={.1} className="lg:col-span-5"><div className="flex h-full flex-col rounded-xl bg-brand p-6 text-black md:p-8"><Award size={30} strokeWidth={1.4} /><p className="eyebrow mt-8 text-black/60">CERTIFICATE OF PARTICIPATION</p><h3 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-[-.045em]">Your name. Your archive copy.</h3><p className="mt-3 text-sm leading-6 text-black/70">Generate a print-ready SVG certificate locally. In production, verify attendance before enabling this download.</p><div className="mt-auto pt-8"><label htmlFor="certificate-name" className="mb-2 block text-xs font-semibold">Attendee name</label><input id="certificate-name" value={certificateName} onChange={(e) => { setCertificateName(e.target.value); setCertificateError(""); }} placeholder="Name as it should appear" className="input !border-black/25 !bg-white !text-black placeholder:!text-black/50" aria-invalid={!!certificateError} />{certificateError && <p className="mt-2 text-xs font-semibold text-black">{certificateError}</p>}<button onClick={downloadCertificate} className="btn mt-4 w-full !border-black !bg-black !text-white hover:!bg-black/90"><Download size={16} />Download certificate</button></div></div></Reveal>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-7"><div className="h-full rounded-xl border border-line p-6 md:p-8"><p className="eyebrow text-muted">EVENT FEEDBACK</p>{feedback ? <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-black"><Check size={21} /></span><h3 className="mt-5 font-display text-2xl font-extrabold">Thank you for the thoughtful notes.</h3><div className="mt-4 flex gap-1" aria-label={`${feedback.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={19} className="text-ink" fill={star <= feedback.rating ? "var(--accent)" : "none"} />)}</div><blockquote className="mt-4 border-l border-line pl-4 text-sm leading-6 text-muted">“{feedback.comment}”</blockquote><p className="mt-4 text-[11px] text-muted">Saved on this device for the preview. Connect a form endpoint to collect responses centrally.</p><button onClick={() => { setFeedback(null); setRating(feedback.rating); setComment(feedback.comment); }} className="mt-5 text-xs font-semibold underline decoration-line underline-offset-4">Edit feedback</button></motion.div> : <form onSubmit={submitFeedback} className="mt-6"><h3 className="font-display text-2xl font-extrabold tracking-[-.035em]">How did this edition feel?</h3><fieldset className="mt-5"><legend className="text-xs font-semibold">Your rating</legend><div className="mt-3 flex gap-1" onMouseLeave={() => setHoverRating(0)}>{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" onClick={() => { setRating(star); setFeedbackError(""); }} onMouseEnter={() => setHoverRating(star)} className="rounded p-1.5 text-ink transition-transform hover:scale-110" aria-label={`${star} star${star > 1 ? "s" : ""}`} aria-pressed={rating === star}><Star size={27} strokeWidth={1.4} fill={star <= (hoverRating || rating) ? "var(--accent)" : "none"} /></button>)}</div></fieldset><label htmlFor="feedback-comment" className="mt-5 block text-xs font-semibold">What worked, and what should change?</label><textarea id="feedback-comment" value={comment} onChange={(e) => { setComment(e.target.value); setFeedbackError(""); }} className="input mt-2" placeholder="A specific session, logistics detail, or idea for next time…" aria-invalid={!!feedbackError} />{feedbackError && <p role="alert" className="field-error">{feedbackError}</p>}<div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><p className="text-[10px] text-muted">Local preview · no data leaves this device</p><button className="btn btn-primary" type="submit">Submit feedback<ArrowRight size={15} /></button></div></form>}</div></Reveal>
          <Reveal delay={.1} className="lg:col-span-5"><div className="flex h-full flex-col justify-between rounded-xl border border-line bg-surface p-6 md:p-8"><div><Mail size={24} strokeWidth={1.4} /><p className="eyebrow mt-7 text-muted">NEXT EDITION</p><h3 className="mt-3 font-display text-2xl font-extrabold tracking-[-.035em]">Be first to know.</h3><p className="mt-3 text-sm leading-6 text-muted">One useful email when the next event opens. No weekly noise.</p></div><AnimatePresence mode="wait">{notified ? <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8 rounded-md border border-[var(--success)] p-4"><p className="flex items-center gap-2 text-xs font-bold text-[var(--success)]"><Check size={14} />Preference saved</p><p className="mt-2 break-all text-xs">{notified}</p><p className="mt-2 text-[11px] leading-5 text-muted">Local preview only. Connect a mailing API to send actual notifications.</p><button onClick={() => setNotified(null)} className="mt-3 text-[11px] font-semibold underline">Use another email</button></motion.div> : <motion.form key="form" exit={{ opacity: 0 }} onSubmit={notify} className="mt-8"><label htmlFor="notify-email" className="mb-2 block text-xs font-semibold">Email address</label><input id="notify-email" type="email" value={notifyEmail} onChange={(e) => { setNotifyEmail(e.target.value); setNotifyError(""); }} placeholder="you@college.edu" className="input" aria-invalid={!!notifyError} />{notifyError && <p role="alert" className="field-error">{notifyError}</p>}<button disabled={notifying} className="btn btn-primary mt-3 w-full" type="submit">{notifying ? <LoaderCircle size={15} className="animate-spin" /> : <Mail size={15} />}{notifying ? "Saving…" : "Notify me for next event"}</button><p className="mt-3 text-[10px] leading-4 text-muted">Preview stores this preference locally; no subscription is sent.</p></motion.form>}</AnimatePresence></div></Reveal>
        </div>
      </div>
    </section>
  );
}
