import React, { useState } from "react";
import type { Event, CreateEventData } from "../types/Event";

interface EventFormProps {
  event?: Event;
  onSubmit: (data: CreateEventData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const EventForm: React.FC<EventFormProps> = ({
  event,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState<CreateEventData>({
    titulo: event?.titulo || "",
    descripcion: event?.descripcion || "",
    fecha: event?.fecha || "",
    capacidad: event?.capacidad || 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "capacidad" ? parseInt(value) || 1 : value,
    }));
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(75, 85, 99, 0.5)",
        overflowY: "auto",
        zIndex: 50,
      }}
    >
      <div
        style={{
          position: "relative",
          top: "5rem",
          margin: "0 auto",
          padding: "1.25rem",
          border: "1px solid #e5e7eb",
          width: "24rem",
          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
          borderRadius: "0.375rem",
          backgroundColor: "white",
        }}
      >
        <div>
          <h3
            style={{
              fontSize: "1.125rem",
              fontWeight: "500",
              color: "#111827",
              marginBottom: "1rem",
            }}
          >
            {event ? "Editar evento" : "Crear nuevo evento"}
          </h3>
          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <div>
              <label
                htmlFor="titulo"
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "0.5rem",
                }}
              >
                Título
              </label>
              <input
                type="text"
                id="titulo"
                name="titulo"
                value={formData.titulo}
                onChange={handleChange}
                required
                placeholder="Título del evento"
              />
            </div>

            <div>
              <label
                htmlFor="descripcion"
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "0.5rem",
                }}
              >
                Descripción
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                required
                rows={3}
                placeholder="Descripción del evento"
              />
            </div>

            <div>
              <label
                htmlFor="fecha"
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "0.5rem",
                }}
              >
                Fecha y hora
              </label>
              <input
                type="datetime-local"
                id="fecha"
                name="fecha"
                value={formData.fecha}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label
                htmlFor="capacidad"
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "0.5rem",
                }}
              >
                Capacidad
              </label>
              <input
                type="number"
                id="capacidad"
                name="capacidad"
                value={formData.capacidad}
                onChange={handleChange}
                required
                min="1"
              />
            </div>

            <div
              style={{ display: "flex", gap: "0.75rem", paddingTop: "1rem" }}
            >
              <button
                type="submit"
                disabled={loading}
                style={{
                  flex: 1,
                  backgroundColor: loading ? "#9ca3af" : "#4f46e5",
                  color: "white",
                  padding: "0.5rem 1rem",
                  borderRadius: "0.375rem",
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "Guardando..." : event ? "Actualizar" : "Crear"}
              </button>
              <button
                type="button"
                onClick={onCancel}
                style={{
                  flex: 1,
                  backgroundColor: "#d1d5db",
                  color: "#374151",
                  padding: "0.5rem 1rem",
                  borderRadius: "0.375rem",
                  cursor: "pointer",
                }}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventForm;
