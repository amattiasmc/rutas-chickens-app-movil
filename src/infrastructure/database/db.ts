import type { SQLiteDatabase } from "expo-sqlite";

export async function inicializarBaseDatos(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS pedidos (
      id TEXT PRIMARY KEY NOT NULL,
      nombre TEXT NOT NULL,
      telefono TEXT NOT NULL,
      tipo TEXT NOT NULL,
      descripcion TEXT NOT NULL DEFAULT '',
      estado TEXT NOT NULL DEFAULT 'PENDIENTE',
      fecha TEXT NOT NULL,
      producto TEXT NOT NULL DEFAULT '',
      cantidad INTEGER NOT NULL DEFAULT 1,
      precio REAL NOT NULL DEFAULT 0,
      usuarioId TEXT,
      sincronizado INTEGER NOT NULL DEFAULT 0,
      eliminado INTEGER NOT NULL DEFAULT 0,
      revision INTEGER NOT NULL DEFAULT 0
    );

    -- Almacena la última respuesta válida del catálogo REST para uso offline.
    CREATE TABLE IF NOT EXISTS catalogo_cache (
      id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
      datos TEXT NOT NULL,
      actualizadoEn TEXT NOT NULL
    );
  `);

  // Migración no destructiva: la versión anterior de la app ya tiene pedidos.
  const columnas = await db.getAllAsync<{ name: string }>(
    "PRAGMA table_info(pedidos)",
  );
  const existentes = new Set(columnas.map((columna) => columna.name));

  if (!existentes.has("eliminado")) {
    await db.execAsync(
      "ALTER TABLE pedidos ADD COLUMN eliminado INTEGER NOT NULL DEFAULT 0;",
    );
  }
  if (!existentes.has("revision")) {
    await db.execAsync(
      "ALTER TABLE pedidos ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;",
    );
  }

  console.log("SQLite: pedidos preparados para sincronización");
}
