import { useEffect, useState } from "react";
import type { EventData, FormField } from "../data/events";

export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-IN", options ?? { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date));
}

export function formatLongDate(date: string | Date) {
  return formatDate(date, { weekday: "short", day: "2-digit", month: "long", year: "numeric" });
}

export function formatTime(date: string | Date) {
  return new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(date));
}

export function formatRange(start: string, end: string) {
  const a = new Date(start);
  const b = new Date(end);
  if (a.toDateString() === b.toDateString()) return formatDate(a);
  const sameMonth = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  if (sameMonth) return `${a.getDate()}–${formatDate(b)}`;
  return `${formatDate(a)} — ${formatDate(b)}`;
}

export const pad = (value: number) => String(Math.max(0, value)).padStart(2, "0");

export function countdownParts(target: string, now: number) {
  const distance = Math.max(0, new Date(target).getTime() - now);
  return {
    distance,
    days: Math.floor(distance / 86_400_000),
    hours: Math.floor((distance / 3_600_000) % 24),
    minutes: Math.floor((distance / 60_000) % 60),
    seconds: Math.floor((distance / 1000) % 60),
  };
}

export function useNow(interval = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), interval);
    return () => window.clearInterval(id);
  }, [interval]);
  return now;
}

/** localStorage-backed state: registration drafts and feedback survive reloads. */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? initial : (JSON.parse(stored) as T);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable */ }
  }, [key, value]);
  return [value, setValue] as const;
}

export function downloadFile(filename: string, content: string | Blob, type = "text/plain;charset=utf-8") {
  const blob = typeof content === "string" ? new Blob([content], { type }) : content;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const icsDate = (date: string) => new Date(date).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEscape = (text: string) => text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

export function calendarICS(event: EventData, ticketId = "GUEST") {
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IEEE Computer Society//Events//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${ticketId}-${event.id}@ieee-cs.local`, `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(event.start)}`, `DTEND:${icsDate(event.end)}`, `SUMMARY:${icsEscape(event.title)}`,
    `DESCRIPTION:${icsEscape(`${event.summary}\nTicket: ${ticketId}`)}`, `LOCATION:${icsEscape(`${event.venue.name}, ${event.venue.address}`)}`,
    "BEGIN:VALARM", "TRIGGER:-PT60M", "ACTION:DISPLAY", `DESCRIPTION:${icsEscape(event.title)} starts in one hour`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function googleCalendarUrl(event: EventData) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${icsDate(event.start)}/${icsDate(event.end)}`,
    details: event.summary,
    location: `${event.venue.name}, ${event.venue.address}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function validateValue(field: FormField, raw: unknown): string {
  if (field.disabled) return "";
  const value = typeof raw === "string" ? raw.trim() : raw;
  const empty = field.type === "checkbox" ? value !== true : !value;
  if (field.required && empty) return `${field.label} is required.`;
  if (empty) return "";
  if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) return "Enter a valid email address.";
  if (field.type === "phone" && !/^[+\d][\d\s()-]{7,17}$/.test(String(value))) return "Enter a valid phone number (8–18 digits).";
  if (field.type === "file" && value instanceof File) {
    if (value.size > 5 * 1024 * 1024) return "File must be smaller than 5 MB.";
    const extensions = field.accept?.split(",").map((item) => item.trim().toLowerCase()).filter((item) => item.startsWith(".")) ?? [];
    if (extensions.length && !extensions.some((extension) => value.name.toLowerCase().endsWith(extension))) return `Choose a ${extensions.join(", ")} file.`;
  }
  return "";
}

export function createTicketId(prefix: string) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return `${prefix}-${Array.from(bytes, (byte) => chars[byte % chars.length]).join("")}`;
}

export async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const input = document.createElement("textarea");
  input.value = text;
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.select();
  document.execCommand("copy");
  input.remove();
}

export function certificateSVG(event: EventData, attendeeName: string, ticketId: string) {
  const safeName = attendeeName.replace(/[<>&"']/g, "");
  const safe = (text: string) => text.replace(/[<>&"']/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="990" viewBox="0 0 1400 990">
  <rect width="1400" height="990" fill="#fff"/><rect x="40" y="40" width="1320" height="910" fill="none" stroke="#0a0a0a" stroke-width="2"/>
  <rect x="40" y="40" width="18" height="910" fill="#FFD400"/>
  <g fill="#0a0a0a" font-family="Arial, sans-serif"><text x="100" y="130" font-size="25" font-weight="700">IEEE COMPUTER SOCIETY</text>
  <text x="100" y="250" font-size="20" letter-spacing="5">CERTIFICATE OF PARTICIPATION</text>
  <text x="100" y="360" font-size="28">This certifies that</text><text x="100" y="460" font-size="64" font-weight="700">${safeName}</text>
  <line x1="100" y1="490" x2="1300" y2="490" stroke="#0a0a0a"/>
  <text x="100" y="570" font-size="28">participated in ${safe(event.title)}, organised by the IEEE Computer Society</text>
  <text x="100" y="615" font-size="28">Student Branch Chapter on ${safe(formatDate(event.start))} at ${safe(event.venue.name)}.</text>
  <text x="100" y="790" font-size="19" letter-spacing="2">REFERENCE</text><text x="100" y="830" font-size="26" font-weight="700">${safe(ticketId)}</text>
  <text x="1030" y="790" font-size="19" letter-spacing="2">CHAPTER CHAIR</text><text x="1030" y="830" font-size="26" font-weight="700">IEEE CS</text>
  <text x="100" y="900" font-size="17">Generated from the public event archive · ${safe(new Date().toISOString())}</text></g></svg>`;
}
