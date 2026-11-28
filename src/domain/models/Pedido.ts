export type EstadoPedido = "PENDIENTE" | "EN_PROCESO" | "FINALIZADO";

export interface Pedido {
  id: string;
  nombre: string;
  telefono: string;
  tipo: string;
  descripcion: string;
  estado: EstadoPedido;
  fecha: string;
}
