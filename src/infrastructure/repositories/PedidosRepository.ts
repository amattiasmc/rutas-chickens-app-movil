import type { SQLiteDatabase } from "expo-sqlite";
import type { Pedido } from "../../domain/models/Pedido";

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

// Las columnas adicionales son internas: no se mezclan con el modelo de la interfaz.
export interface PedidoPendiente extends Pedido {
  revision: number;
  eliminado: number;
}

export async function obtenerPedidos(
  db: SQLiteDatabase,
  usuarioId: string,
): Promise<Pedido[]> {
  return db.getAllAsync<Pedido>(
    `SELECT id, usuarioId, nombre, telefono, tipo, descripcion, estado, fecha,
            producto, cantidad, precio
       FROM pedidos
      WHERE usuarioId = ? AND eliminado = 0
      ORDER BY fecha DESC`,
    [usuarioId],
  );
}

export async function guardarPedido(
  db: SQLiteDatabase,
  pedido: Pedido,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO pedidos
      (id, usuarioId, nombre, telefono, tipo, descripcion, estado, fecha,
       producto, cantidad, precio, sincronizado, eliminado, revision)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0)`,
    [
      pedido.id,
      pedido.usuarioId,
      pedido.nombre,
      pedido.telefono,
      pedido.tipo,
      pedido.descripcion,
      pedido.estado,
      pedido.fecha,
      pedido.producto,
      pedido.cantidad,
      pedido.precio,
    ],
  );
}

export async function modificarPedido(
  db: SQLiteDatabase,
  id: string,
  usuarioId: string,
  cambios: CambiosPedido,
): Promise<void> {
  if (Object.values(cambios).every((valor) => valor === undefined)) return;

  const resultado = await db.runAsync(
    `UPDATE pedidos SET
       nombre = COALESCE(?, nombre),
       telefono = COALESCE(?, telefono),
       tipo = COALESCE(?, tipo),
       descripcion = COALESCE(?, descripcion),
       estado = COALESCE(?, estado),
       producto = COALESCE(?, producto),
       cantidad = COALESCE(?, cantidad),
       precio = COALESCE(?, precio),
       sincronizado = 0,
       revision = revision + 1
     WHERE id = ? AND usuarioId = ? AND eliminado = 0`,
    [
      cambios.nombre ?? null,
      cambios.telefono ?? null,
      cambios.tipo ?? null,
      cambios.descripcion ?? null,
      cambios.estado ?? null,
      cambios.producto ?? null,
      cambios.cantidad ?? null,
      cambios.precio ?? null,
      id,
      usuarioId,
    ],
  );
  if (resultado.changes === 0) {
    throw new Error("No se encontró el pedido para la cuenta actual.");
  }
}

// Borrado lógico: guardamos la intención para poder eliminar también en Firebase
// incluso cuando no haya conexión. No se muestra en el historial local.
export async function borrarPedido(
  db: SQLiteDatabase,
  id: string,
  usuarioId: string,
): Promise<void> {
  const resultado = await db.runAsync(
    `UPDATE pedidos
        SET eliminado = 1, sincronizado = 0, revision = revision + 1
      WHERE id = ? AND usuarioId = ? AND eliminado = 0`,
    [id, usuarioId],
  );
  if (resultado.changes === 0) {
    throw new Error("No se encontró el pedido para la cuenta actual.");
  }
}

export async function obtenerPedidosPendientes(
  db: SQLiteDatabase,
  usuarioId: string,
): Promise<PedidoPendiente[]> {
  return db.getAllAsync<PedidoPendiente>(
    `SELECT id, usuarioId, nombre, telefono, tipo, descripcion, estado, fecha,
            producto, cantidad, precio, revision, eliminado
       FROM pedidos
      WHERE usuarioId = ? AND sincronizado = 0
      ORDER BY fecha ASC`,
    [usuarioId],
  );
}

// Si un pedido cambió mientras se enviaba, NO lo marcamos como sincronizado.
export async function marcarPedidoSincronizado(
  db: SQLiteDatabase,
  pedido: Pick<PedidoPendiente, "id" | "usuarioId" | "revision">,
): Promise<void> {
  await db.runAsync(
    `UPDATE pedidos SET sincronizado = 1
      WHERE id = ? AND usuarioId = ? AND revision = ? AND sincronizado = 0`,
    [pedido.id, pedido.usuarioId, pedido.revision],
  );
}
