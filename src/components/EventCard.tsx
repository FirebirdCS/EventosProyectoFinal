import React, { useEffect, useState } from "react";
import type { Event } from "../types/Event";
import { useAuth } from "../contexts/AuthContext";
import { sendEventSubscriptionEmail } from "../services/email";
import { isUserSubscribed, subscribeUser } from "../services/subscriptions";

interface EventCardProps {
  event: Event;
  onEdit?: (event: Event) => void;
  onDelete?: (event: Event) => void;
  showActions?: boolean;
}

const EventCard: React.FC<EventCardProps> = ({
  event,
  onEdit,
  onDelete,
  showActions = false,
}) => {
  const { currentUser } = useAuth();
  const [subscribing, setSubscribing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [alreadySubscribed, setAlreadySubscribed] = useState(false);

  useEffect(() => {
    const check = async () => {
      if (!currentUser?.uid) return;
      try {
        const exists = await isUserSubscribed(event.id, currentUser.uid);
        setAlreadySubscribed(exists);
      } catch {
        // ignore
      }
    };
    check();
  }, [currentUser?.uid, event.id]);

  const formatDate = (dateValue: any) => {
    try {
      // Handle Firebase Timestamp object
      if (dateValue && typeof dateValue === "object" && dateValue.seconds) {
        return new Date(dateValue.seconds * 1000).toLocaleString();
      }

      // Handle string dates
      if (typeof dateValue === "string") {
        if (dateValue.includes("de")) {
          // Format: "11 de octubre de 2025, 1:06:16 p.m. UTC-6"
          return new Date(dateValue).toLocaleString();
        } else {
          // ISO format or datetime-local format
          return new Date(dateValue).toLocaleString();
        }
      }

      // Fallback
      return dateValue?.toString() || "No date";
    } catch {
      return dateValue?.toString() || "Invalid date";
    }
  };

  return (
    <div
      style={{
        backgroundColor: "white",
        overflow: "hidden",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
        borderRadius: "0.5rem",
        border: "1px solid #e5e7eb",
      }}
    >
      <div style={{ padding: "1.25rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1rem",
          }}
        >
          <div style={{ flex: 1 }}>
            <h3
              style={{
                fontSize: "1.125rem",
                lineHeight: "1.5",
                fontWeight: "500",
                color: "#111827",
                marginBottom: "0.25rem",
              }}
            >
              {event.titulo}
            </h3>
            <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
              {event.descripcion}
            </p>
          </div>
          {showActions && (
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {onEdit && (
                <button
                  onClick={() => onEdit(event)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "0.5rem 0.75rem",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    borderRadius: "0.375rem",
                    color: "#4338ca",
                    backgroundColor: "#e0e7ff",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Editar
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(event)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "0.5rem 0.75rem",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    borderRadius: "0.375rem",
                    color: "#dc2626",
                    backgroundColor: "#fef2f2",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Eliminar
                </button>
              )}
            </div>
          )}
        </div>
        <div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "1rem",
            }}
          >
            <div>
              <dt
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: "#6b7280",
                  marginBottom: "0.25rem",
                }}
              >
                Fecha y hora
              </dt>
              <dd style={{ fontSize: "0.875rem", color: "#111827" }}>
                {formatDate(event.fecha)}
              </dd>
            </div>
            <div>
              <dt
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: "#6b7280",
                  marginBottom: "0.25rem",
                }}
              >
                Capacidad
              </dt>
              <dd style={{ fontSize: "0.875rem", color: "#111827" }}>
                {event.capacidad} personas
              </dd>
            </div>
          </div>
        </div>

        {currentUser && (
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
            <button
              onClick={async () => {
                if (!currentUser?.email) {
                  setStatusMessage("Debes tener un correo en tu perfil.");
                  return;
                }
                try {
                  setStatusMessage(null);
                  setSubscribing(true);
                  // prevent double subscription
                  if (currentUser?.uid) {
                    const exists = await isUserSubscribed(
                      event.id,
                      currentUser.uid
                    );
                    if (exists) {
                      setAlreadySubscribed(true);
                      setStatusMessage("Ya estás suscrito a este evento.");
                      return;
                    }
                  }
                  // write subscription record
                  if (currentUser?.uid && currentUser.email) {
                    await subscribeUser({
                      event,
                      userId: currentUser.uid,
                      email: currentUser.email,
                    });
                  }
                  await sendEventSubscriptionEmail({
                    toEmail: currentUser.email,
                    event,
                  });
                  setStatusMessage(
                    "¡Suscripción confirmada! Revisa tu correo."
                  );
                  setAlreadySubscribed(true);
                } catch (err: any) {
                  setStatusMessage(
                    err?.message ||
                      "No se pudo enviar el correo. Inténtalo de nuevo."
                  );
                } finally {
                  setSubscribing(false);
                }
              }}
              disabled={subscribing || alreadySubscribed}
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "0.5rem 0.75rem",
                fontSize: "0.875rem",
                fontWeight: "500",
                borderRadius: "0.375rem",
                color: subscribing || alreadySubscribed ? "#6b7280" : "#065f46",
                backgroundColor:
                  subscribing || alreadySubscribed ? "#e5e7eb" : "#d1fae5",
                border: "none",
                cursor:
                  subscribing || alreadySubscribed ? "not-allowed" : "pointer",
              }}
            >
              {subscribing
                ? "Suscribiendo..."
                : alreadySubscribed
                ? "Suscrito"
                : "Suscribirme"}
            </button>
            {statusMessage && (
              <span style={{ fontSize: "0.875rem", color: "#374151" }}>
                {statusMessage}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCard;
