import { createContext, useContext, useReducer, type ReactNode } from "react";

// Estados posibles de un pedido
export type EstadoPedido = "PENDIENTE" | "EN_PROCESO" | "FINALIZADO";

// Modelo de un pedido
export interface Pedido {
  id: string;
  nombre: string;
  telefono: string;
  tipo: string;
  descripcion: string;
  estado: EstadoPedido;
  fecha: string;
}

// Datos necesarios para registrar un pedido
type NuevoPedido = Omit<Pedido, "id" | "fecha" | "estado">;

// Campos que se pueden modificar
type CambiosPedido = Partial<
  Pick<Pedido, "nombre" | "telefono" | "tipo" | "descripcion" | "estado">
>;

// Acciones del CRUD
type AccionPedido =
  | {
      type: "AGREGAR";
      payload: Pedido;
    }
  | {
      type: "ACTUALIZAR";
      payload: {
        id: string;
        cambios: CambiosPedido;
      };
    }
  | {
      type: "ELIMINAR";
      payload: string;
    };

// Información compartida entre pantallas
interface ContextoPedidos {
  pedidos: Pedido[];
  agregarPedido: (datos: NuevoPedido) => void;
  actualizarPedido: (id: string, cambios: CambiosPedido) => void;
  eliminarPedido: (id: string) => void;
}

// Crear el contexto
const PedidosContext = createContext<ContextoPedidos | undefined>(undefined);

// Reducer que administra el CRUD
function pedidosReducer(estado: Pedido[], accion: AccionPedido): Pedido[] {
  switch (accion.type) {
    case "AGREGAR":
      return [accion.payload, ...estado];

    case "ACTUALIZAR":
      return estado.map((pedido) =>
        pedido.id === accion.payload.id
          ? {
              ...pedido,
              ...accion.payload.cambios,
            }
          : pedido,
      );

    case "ELIMINAR":
      return estado.filter((pedido) => pedido.id !== accion.payload);

    default:
      return estado;
  }
}

// Provider principal
export function PedidosProvider({ children }: { children: ReactNode }) {
  const [pedidos, dispatch] = useReducer(pedidosReducer, []);

  // Registrar un pedido
  const agregarPedido = (datos: NuevoPedido) => {
    const nuevoPedido: Pedido = {
      ...datos,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      estado: "PENDIENTE",
      fecha: new Date().toISOString(),
    };

    dispatch({
      type: "AGREGAR",
      payload: nuevoPedido,
    });
  };

  // Actualizar un pedido
  const actualizarPedido = (id: string, cambios: CambiosPedido) => {
    dispatch({
      type: "ACTUALIZAR",
      payload: { id, cambios },
    });
  };

  // Eliminar un pedido
  const eliminarPedido = (id: string) => {
    dispatch({
      type: "ELIMINAR",
      payload: id,
    });
  };

  return (
    <PedidosContext.Provider
      value={{
        pedidos,
        agregarPedido,
        actualizarPedido,
        eliminarPedido,
      }}
    >
      {children}
    </PedidosContext.Provider>
  );
}

// Hook personalizado
export function usePedidos() {
  const contexto = useContext(PedidosContext);

  if (!contexto) {
    throw new Error("usePedidos debe utilizarse dentro de PedidosProvider");
  }

  return contexto;
}
