import type { SQLiteDatabase } from "expo-sqlite";
import { auth } from "../firebase/firebase";
import {
  marcarPedidoSincronizado,
  obtenerPedidosPendientes,
  type PedidoPendiente,
} from "../repositories/PedidosRepository";

// Cada UID tiene una cola para evitar dos procesos de envío simultáneos.
const ejecutando = new Map<string, Promise<void>>();
const repetir = new Set<string>();

function urlPedido(uid: string, id: string, token: string): string {
  const base = process.env.EXPO_PUBLIC_FIREBASE_DB_URL;
  if (!base) throw new Error("Falta EXPO_PUBLIC_FIREBASE_DB_URL en .env");
  return `${base.replace(/\/$/, "")}/pedidos/${encodeURIComponent(uid)}/${encodeURIComponent(id)}.json?auth=${encodeURIComponent(token)}`;
}

async function enviar(
  db: SQLiteDatabase,
  uid: string,
  pedido: PedidoPendiente,
): Promise<void> {
  const usuario = auth.currentUser;
  if (!usuario || usuario.uid !== uid)
    throw new Error("La sesión cambió durante la sincronización.");

  const token = await usuario.getIdToken();
  if (auth.currentUser?.uid !== uid)
    throw new Error("La sesión cambió durante la sincronización.");

  // PUT utiliza el mismo identificador local; reintentos NO crean pedidos duplicados.
  // DELETE propaga a Firebase las eliminaciones hechas sin conexión.
  const respuesta = await fetch(urlPedido(uid, pedido.id, token), {
    method: pedido.eliminado ? "DELETE" : "PUT",
    headers: pedido.eliminado
      ? undefined
      : { "Content-Type": "application/json" },
    body: pedido.eliminado
      ? undefined
      : JSON.stringify({
          id: pedido.id,
          usuarioId: uid,
          nombre: pedido.nombre,
          telefono: pedido.telefono,
          tipo: pedido.tipo,
          descripcion: pedido.descripcion,
          estado: pedido.estado,
          fecha: pedido.fecha,
          producto: pedido.producto,
          cantidad: pedido.cantidad,
          precio: pedido.precio,
          total: Math.round(pedido.precio * pedido.cantidad * 100) / 100,
        }),
  });

  if (!respuesta.ok) {
    throw new Error(
      `Firebase rechazó la sincronización (HTTP ${respuesta.status}).`,
    );
  }
  await marcarPedidoSincronizado(db, pedido);
}

// Solo envía registros pendientes. Si falla la conexión, SQLite conserva los datos.
// En el próximo evento de conectividad se reintentará.
export async function sincronizarPedidosPendientes(
  db: SQLiteDatabase,
  uid: string,
): Promise<void> {
  const actual = ejecutando.get(uid);
  if (actual) {
    repetir.add(uid);
    return actual;
  }

  const trabajo = (async () => {
    do {
      repetir.delete(uid);
      if (auth.currentUser?.uid !== uid) return;
      const pendientes = await obtenerPedidosPendientes(db, uid);
      for (const pedido of pendientes) {
        if (auth.currentUser?.uid !== uid) return;
        await enviar(db, uid, pedido);
      }
    } while (repetir.has(uid));
  })();

  ejecutando.set(uid, trabajo);
  try {
    await trabajo;
  } finally {
    ejecutando.delete(uid);
    repetir.delete(uid);
  }
}
