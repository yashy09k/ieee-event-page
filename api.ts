import type { EventData } from "../data/events";

export interface RegistrationPayload {
  eventId: string;
  mode: "solo" | "team";
  values: Record<string, unknown>;
  members: Record<string, unknown>[];
  consent: boolean;
  waitlist: boolean;
}

/**
 * Replace this one function with your backend request.
 * Return { ok: true } on success or { ok: false, message } for a server error.
 * Files are available as real File objects in payload.values before submission.
 */
export async function submitRegistration(_event: EventData, payload: RegistrationPayload) {
  // Intentional local placeholder requested for frontend preview. No network call is made.
  console.info("Registration payload ready for backend integration", { event: _event.id, ...payload });
  await new Promise((resolve) => window.setTimeout(resolve, 900));
  if (typeof payload.values.email === "string" && payload.values.email.toLowerCase().includes("fail@")) {
    return { ok: false, message: "The preview server rejected this address. Try another email." };
  }
  return { ok: true as const };
}
