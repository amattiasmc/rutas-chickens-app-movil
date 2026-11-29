import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";

import NetInfo from "@react-native-community/netinfo";
import { useSQLiteContext } from "expo-sqlite";
import { AppState } from "react-native";
import type { Pedido } from "../../domain/models/Pedido";
import {
  borrarPedido,
  guardarPedido,
  modificarPedido,
  obtenerPedidos,
} from "../../infrastructure/repositories/PedidosRepository";
import { sincronizarPedidosPendientes } from "../../infrastructure/services/SincronizacionService";
import { useUsuarios } from "./UsuariosContext";

export type { EstadoPedido, Pedido } from "../../domain/models/Pedido";

// El UID nunca se recibe del formulario: se obtiene de la sesión Firebase.
type NuevoPedido = Omit<Pedido, "id" | "usuarioId" | "fecha" | "estado">;

type CambiosPedido = Partial<
  Pick<
    Pedido,
    | "nombre"
    | "telefono"
    | "tipo"
    | "descripcion"
    | "estado"
    | "producto"
    | "cantidad"
    | "precio"
  >
>;

type EstadoPedidos = {
  usuarioId: string | null;
  pedidos: Pedido[];
  cargando: boolean;
};

type AccionPedido =
  | { type: "CAMBIAR_USUARIO"; usuarioId: string | null }
  | { type: "CARGAR"; usuarioId: string; payload: Pedido[] }
  | { type: "ERROR_CARGA"; usuarioId: string }
  | { type: "AGREGAR"; usuarioId: string; payload: Pedido }
  | {
      type: "ACTUALIZAR";
      usuarioId: string;
      payload: { id: string; cambios: CambiosPedido };
    }
  | { type: "ELIMINAR"; usuarioId: string; payload: string };

interface ContextoPedidos {
  pedidos: Pedido[];
  cargandoPedidos: boolean;
  agregarPedido: (datos: NuevoPedido) => Promise<void>;
  actualizarPedido: (id: string, cambios: CambiosPedido) => Promise<void>;
  eliminarPedido: (id: string) => Promise<void>;
}

const PedidosContext = createContext<ContextoPedidos | undefined>(undefined);

const estadoInicial: EstadoPedidos = {
  usuarioId: null,
  pedidos: [],
  cargando: false,
};

function pedidosReducer(
  estado: EstadoPedidos,
  accion: AccionPedido,
): EstadoPedidos {
  if (accion.type === "CAMBIAR_USUARIO") {
    // Al cambiar/cerrar sesión se descarta inmediatamente el historial anterior.
    return {
      usuarioId: accion.usuarioId,
      pedidos: [],
      cargando: accion.usuarioId !== null,
    };
  }

  // Una operación anterior no debe modificar la lista de la cuenta nueva.
  if (estado.usuarioId !== accion.usuarioId) {
    return estado;
  }

  switch (accion.type) {
    case "CARGAR":
      return { ...estado, pedidos: accion.payload, cargando: false };

    case "ERROR_CARGA":
      return { ...estado, cargando: false };

    case "AGREGAR":
      return { ...estado, pedidos: [accion.payload, ...estado.pedidos] };

    case "ACTUALIZAR":
      return {
        ...estado,
        pedidos: estado.pedidos.map((pedido) =>
          pedido.id === accion.payload.id
            ? { ...pedido, ...accion.payload.cambios }
            : pedido,
        ),
      };

    case "ELIMINAR":
      return {
        ...estado,
        pedidos: estado.pedidos.filter(
          (pedido) => pedido.id !== accion.payload,
        ),
      };
  }
}

export function PedidosProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const { usuarioActual, cargandoSesion } = useUsuarios();
  const usuarioId = usuarioActual?.uid ?? null;

  const [estado, dispatch] = useReducer(pedidosReducer, estadoInicial);

  // Sincronización en segundo plano: los errores no impiden el CRUD local.
  const sincronizarActual = useCallback(async () => {
    if (!usuarioId || cargandoSesion) return;
    try {
      await sincronizarPedidosPendientes(db, usuarioId);
    } catch (error) {
      // No usar console.error: un fallo de red no debe mostrar pantalla roja.
      console.warn(
        "Pedidos pendientes de sincronización:",
        error instanceof Error ? error.message : String(error),
      );
    }
  }, [db, usuarioId, cargandoSesion]);

  useEffect(() => {
    if (!usuarioId || cargandoSesion) return;
    let activo = true;
    const comprobarYEnviar = async () => {
      try {
        const red = await NetInfo.fetch();
        if (activo && red.isConnected && red.isInternetReachable !== false) {
          void sincronizarActual();
        }
      } catch {
        // La falta de red no afecta el guardado en SQLite.
      }
    };

    void comprobarYEnviar();
    const subscripcionRed = NetInfo.addEventListener((red) => {
      if (red.isConnected && red.isInternetReachable !== false) {
        void sincronizarActual();
      }
    });
    const subscripcionApp = AppState.addEventListener("change", (estadoApp) => {
      if (estadoApp === "active") void comprobarYEnviar();
    });

    return () => {
      activo = false;
      subscripcionRed();
      subscripcionApp.remove();
    };
  }, [usuarioId, cargandoSesion, sincronizarActual]);

  // Evitar mostrar pedidos de la cuenta anterior incluso durante un render
  // en el que aún no se haya ejecutado el efecto de cambio de sesión.
  const pedidos =
    estado.usuarioId === usuarioId && !cargandoSesion ? estado.pedidos : [];

  const cargandoPedidos =
    cargandoSesion ||
    (usuarioId !== null && (estado.usuarioId !== usuarioId || estado.cargando));

  useEffect(() => {
    let activo = true;

    dispatch({ type: "CAMBIAR_USUARIO", usuarioId });

    if (usuarioId) {
      async function cargarPedidos() {
        try {
          const guardados = await obtenerPedidos(db, usuarioId!);
          if (activo) {
            dispatch({
              type: "CARGAR",
              usuarioId: usuarioId!,
              payload: guardados,
            });
          }
        } catch (error) {
          console.error("Error al cargar pedidos del usuario:", error);
          if (activo) {
            dispatch({ type: "ERROR_CARGA", usuarioId: usuarioId! });
          }
        }
      }

      void cargarPedidos();
    }

    return () => {
      activo = false;
    };
  }, [db, usuarioId]);

  function exigirUsuario(): string {
    if (!usuarioId || cargandoSesion) {
      throw new Error("Debes iniciar sesión para gestionar pedidos.");
    }
    return usuarioId;
  }

  const agregarPedido = async (datos: NuevoPedido) => {
    const uid = exigirUsuario();
    if (
      !datos.producto.trim() ||
      !Number.isInteger(datos.cantidad) ||
      datos.cantidad < 1 ||
      !Number.isFinite(datos.precio) ||
      datos.precio < 0
    ) {
      throw new Error(
        "Selecciona un producto válido antes de confirmar el pedido.",
      );
    }
    const nuevoPedido: Pedido = {
      ...datos,
      usuarioId: uid,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      estado: "PENDIENTE",
      fecha: new Date().toISOString(),
    };

    await guardarPedido(db, nuevoPedido);
    dispatch({ type: "AGREGAR", usuarioId: uid, payload: nuevoPedido });
    void sincronizarActual();
  };

  const actualizarPedido = async (id: string, cambios: CambiosPedido) => {
    const uid = exigirUsuario();
    await modificarPedido(db, id, uid, cambios);
    dispatch({ type: "ACTUALIZAR", usuarioId: uid, payload: { id, cambios } });
    void sincronizarActual();
  };

  const eliminarPedido = async (id: string) => {
    const uid = exigirUsuario();
    await borrarPedido(db, id, uid);
    dispatch({ type: "ELIMINAR", usuarioId: uid, payload: id });
    void sincronizarActual();
  };

  return (
    <PedidosContext.Provider
      value={{
        pedidos,
        cargandoPedidos,
        agregarPedido,
        actualizarPedido,
        eliminarPedido,
      }}
    >
      {children}
    </PedidosContext.Provider>
  );
}

export function usePedidos() {
  const contexto = useContext(PedidosContext);
  if (!contexto) {
    throw new Error("usePedidos debe utilizarse dentro de PedidosProvider");
  }
  return contexto;
}
