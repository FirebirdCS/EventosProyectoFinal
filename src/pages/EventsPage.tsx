import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import type { Event, CreateEventData } from "../types/Event";
import EventCard from "../components/EventCard";
import EventForm from "../components/EventForm";

const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | undefined>();
  const [formLoading, setFormLoading] = useState(false);
  const { userRole, logout } = useAuth();

  const isAdmin = userRole?.role === "admin";

  const fetchEvents = async () => {
    try {
      const eventsRef = collection(db, "eventos");
      const q = query(eventsRef, orderBy("fecha", "desc"));
      const querySnapshot = await getDocs(q);
      const eventsData: Event[] = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Event[];
      setEvents(eventsData);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreateEvent = async (data: CreateEventData) => {
    try {
      setFormLoading(true);
      const docRef = await addDoc(collection(db, "eventos"), data);
      const newEvent: Event = {
        id: docRef.id,
        ...data,
      };
      setEvents((prev) => [newEvent, ...prev]);
      setShowForm(false);
    } catch (error) {
      console.error("Error creating event:", error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateEvent = async (data: CreateEventData) => {
    if (!editingEvent) return;

    try {
      setFormLoading(true);
      await updateDoc(doc(db, "eventos", editingEvent.id), data);
      setEvents((prev) =>
        prev.map((event) =>
          event.id === editingEvent.id ? { ...event, ...data } : event
        )
      );
      setEditingEvent(undefined);
    } catch (error) {
      console.error("Error updating event:", error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteEvent = async (event: Event) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      await deleteDoc(doc(db, "eventos", event.id));
      setEvents((prev) => prev.filter((e) => e.id !== event.id));
    } catch (error) {
      console.error("Error deleting event:", error);
    }
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingEvent(undefined);
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "8rem",
              height: "8rem",
              border: "2px solid #e5e7eb",
              borderTop: "2px solid #4f46e5",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto",
            }}
          ></div>
          <p style={{ marginTop: "1rem", color: "#6b7280" }}>
            Cargando eventos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <nav
        style={{
          backgroundColor: "white",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
        }}
      >
        <div style={{ maxWidth: "80rem", margin: "0 auto", padding: "0 1rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              height: "4rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <h1
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "600",
                  color: "#111827",
                }}
              >
                Gestión de eventos
              </h1>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <span style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                Bienvenido, {userRole?.email} ({userRole?.role})
              </span>
              <button
                onClick={logout}
                style={{
                  backgroundColor: "#dc2626",
                  color: "white",
                  padding: "0.5rem 1rem",
                  borderRadius: "0.375rem",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div
        style={{ maxWidth: "80rem", margin: "0 auto", padding: "1.5rem 1rem" }}
      >
        <div style={{ padding: "0 1rem" }}>
          {isAdmin && (
            <div style={{ marginBottom: "1.5rem" }}>
              <button
                onClick={() => setShowForm(true)}
                style={{
                  backgroundColor: "#4f46e5",
                  color: "white",
                  padding: "0.5rem 1rem",
                  borderRadius: "0.375rem",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Crear nuevo evento
              </button>
            </div>
          )}

          {events.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 0" }}>
              <p style={{ color: "#6b7280", fontSize: "1.125rem" }}>
                No se encontraron eventos.
              </p>
              {isAdmin && (
                <p style={{ color: "#9ca3af", marginTop: "0.5rem" }}>
                  Crea tu primer evento para comenzar.
                </p>
              )}
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gap: "1.5rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              }}
            >
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onEdit={isAdmin ? handleEditEvent : undefined}
                  onDelete={isAdmin ? handleDeleteEvent : undefined}
                  showActions={isAdmin}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <EventForm
          event={editingEvent}
          onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
          onCancel={handleCancelForm}
          loading={formLoading}
        />
      )}
    </div>
  );
};

export default EventsPage;
