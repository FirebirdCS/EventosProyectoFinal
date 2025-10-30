export type Event = {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string | { seconds: number; nanoseconds: number };
  capacidad: number;
};

export type CreateEventData = {
  titulo: string;
  descripcion: string;
  fecha: string;
  capacidad: number;
};
