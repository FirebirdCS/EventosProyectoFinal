import emailjs from "@emailjs/browser";
import type { Event } from "../types/Event";

type SendEventSubscriptionEmailArgs = {
  toEmail: string;
  event: Event;
};

export async function sendEventSubscriptionEmail(
  args: SendEventSubscriptionEmailArgs
): Promise<void> {
  const { toEmail, event } = args;

  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string;

  if (!serviceId || !templateId || !publicKey) {
    throw new Error(
      "Missing EmailJS configuration. Please set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY in your .env file."
    );
  }

  const templateParams = {
    to_email: toEmail,
    event_title: event.titulo,
    event_description: event.descripcion,
    event_date: formatEventDate(event.fecha),
    event_capacity: String(event.capacidad),
  } as Record<string, string>;

  await emailjs.send(serviceId, templateId, templateParams, {
    publicKey,
  });
}

function formatEventDate(
  dateValue: string | { seconds: number; nanoseconds: number }
): string {
  try {
    if (dateValue && typeof dateValue === "object" && "seconds" in dateValue) {
      return new Date(dateValue.seconds * 1000).toLocaleString();
    }
    if (typeof dateValue === "string") {
      return new Date(dateValue).toLocaleString();
    }
    return String(dateValue ?? "");
  } catch {
    return String(dateValue ?? "");
  }
}


