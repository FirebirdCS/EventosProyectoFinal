import { db } from "../firebase/config";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import type { Event } from "../types/Event";

export async function isUserSubscribed(
  eventId: string,
  userId: string
): Promise<boolean> {
  const docRef = doc(db, "eventos", eventId, "subscriptions", userId);
  const snap = await getDoc(docRef);
  return snap.exists();
}

export async function subscribeUser(
  params: { event: Event; userId: string; email: string }
): Promise<void> {
  const { event, userId, email } = params;
  const subRef = doc(db, "eventos", event.id, "subscriptions", userId);
  await setDoc(subRef, {
    email,
    subscribedAt: serverTimestamp(),
    eventTitle: event.titulo,
  }, { merge: true });
}


