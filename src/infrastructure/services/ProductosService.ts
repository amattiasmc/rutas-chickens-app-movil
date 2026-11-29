import type { Producto } from "../../domain/models/Producto";

type ProductoRemoto = Omit<Producto, "id">;

export async function obtenerProductos(): Promise<Producto[]> {
  const baseUrl = process.env.EXPO_PUBLIC_FIREBASE_DB_URL;

  if (!baseUrl) {
    throw new Error("No se configuró la URL de Firebase.");
  }

  const url = `${baseUrl.replace(/\/$/, "")}/productos.json`;

  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(`Error al consultar productos: ${respuesta.status}`);
  }

  const datos = (await respuesta.json()) as Record<
    string,
    ProductoRemoto
  > | null;

  if (!datos) {
    return [];
  }

  return Object.entries(datos)
    .filter(
      ([, producto]) =>
        producto &&
        typeof producto.nombre === "string" &&
        typeof producto.precio === "number" &&
        producto.precio > 0 &&
        producto.disponible !== false,
    )
    .map(([id, producto]) => ({
      id,
      nombre: producto.nombre,
      descripcion: producto.descripcion ?? "",
      categoria: producto.categoria ?? "Otros",
      precio: producto.precio,
      imagenUrl: producto.imagenUrl ?? "",
      disponible: producto.disponible !== false,
    }));
}
