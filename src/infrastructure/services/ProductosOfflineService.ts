import type { SQLiteDatabase } from "expo-sqlite";
import type { Producto } from "../../domain/models/Producto";
import { obtenerProductos } from "./ProductosService";

type FilaCache = { datos: string };

/**
 * Intenta descargar el catálogo real de Firebase y guarda la última respuesta.
 * Si no hay internet, recupera el catálogo previamente guardado en SQLite.
 * No sustituye el servicio REST ni modifica el CRUD de pedidos.
 */
export async function obtenerProductosConCache(
  db: SQLiteDatabase,
): Promise<Producto[]> {
  try {
    const productos = await obtenerProductos();

    // Una falla al escribir caché no debe impedir usar el catálogo descargado.
    try {
      await db.runAsync(
        `INSERT INTO catalogo_cache (id, datos, actualizadoEn)
         VALUES (1, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           datos = excluded.datos,
           actualizadoEn = excluded.actualizadoEn`,
        [JSON.stringify(productos), new Date().toISOString()],
      );
    } catch (error) {
      console.warn("No se pudo actualizar la caché del catálogo:", error);
    }

    return productos;
  } catch (errorRemoto) {
    let fila: FilaCache | null;
    try {
      fila = await db.getFirstAsync<FilaCache>(
        "SELECT datos FROM catalogo_cache WHERE id = 1",
      );
    } catch (errorLocal) {
      console.warn("No se pudo leer el catálogo local:", errorLocal);
      throw errorRemoto;
    }

    if (!fila) throw errorRemoto;

    try {
      const productos = JSON.parse(fila.datos) as unknown;
      if (!Array.isArray(productos)) {
        throw new Error("Catálogo almacenado no válido.");
      }
      console.log("Catálogo: productos recuperados desde SQLite sin conexión.");
      return productos as Producto[];
    } catch {
      throw new Error("No se pudo leer el catálogo guardado en SQLite.");
    }
  }
}
