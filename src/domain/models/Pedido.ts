export type EstadoPedido = "PENDIENTE" | "EN_PROCESO" | "FINALIZADO";

export interface Pedido {
  id: string;
  // UID de Firebase Authentication. No puede modificarse desde el formulario.
  usuarioId: string;
  nombre: string;
  telefono: string;
  tipo: string;
  descripcion: string;
  // Datos estructurados del producto. El total se calcula: cantidad * precio.
  producto: string;
  cantidad: number;
  precio: number; // Precio unitario en soles
  estado: EstadoPedido;
  fecha: string;
}
