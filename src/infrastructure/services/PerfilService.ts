import type { User } from "firebase/auth";

export interface DatosPerfil {
  nombre: string;
  telefono: string;
}

function urlPerfil(uid: string, token: string): string {
  const base = process.env.EXPO_PUBLIC_FIREBASE_DB_URL;
  if (!base) {
    throw new Error("No se configuró la URL de Firebase.");
  }

  return `${base.replace(/\/$/, "")}/perfiles/${encodeURIComponent(uid)}.json?auth=${encodeURIComponent(token)}`;
}

// Una petición lenta no debe dejar la aplicación bloqueada al iniciar sin internet.
async function consultarConLimite(
  url: string,
  opciones?: RequestInit,
): Promise<Response> {
  const controlador = new AbortController();
  const tiempo = setTimeout(() => controlador.abort(), 6500);

  try {
    return await fetch(url, { ...opciones, signal: controlador.signal });
  } finally {
    clearTimeout(tiempo);
  }
}

// El endpoint de perfil solo es accesible al propietario mediante las reglas RTDB.
export async function obtenerPerfilNube(
  usuario: User,
): Promise<DatosPerfil | null> {
  const token = await usuario.getIdToken();
  const respuesta = await consultarConLimite(urlPerfil(usuario.uid, token));

  if (!respuesta.ok) {
    throw new Error(
      `Firebase rechazó la lectura del perfil (${respuesta.status}).`,
    );
  }

  const datos: unknown = await respuesta.json();
  if (datos === null) return null;

  if (
    typeof datos !== "object" ||
    !datos ||
    !("nombre" in datos) ||
    !("telefono" in datos) ||
    typeof datos.nombre !== "string" ||
    typeof datos.telefono !== "string"
  ) {
    throw new Error("El perfil remoto tiene un formato incorrecto.");
  }

  return {
    nombre: datos.nombre,
    telefono: datos.telefono,
  };
}

export async function guardarPerfilNube(
  usuario: User,
  perfil: DatosPerfil,
): Promise<void> {
  const token = await usuario.getIdToken();
  const respuesta = await consultarConLimite(urlPerfil(usuario.uid, token), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(perfil),
  });

  if (!respuesta.ok) {
    throw new Error(
      `No se pudo guardar el perfil en Firebase (${respuesta.status}).`,
    );
  }
}
