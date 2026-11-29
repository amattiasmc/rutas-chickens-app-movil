import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { updateProfile, type User } from "firebase/auth";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  Usuario as DatosRegistro,
  UsuarioSesion,
} from "../../domain/models/Usuario";
import { auth } from "../../infrastructure/firebase/firebase";
import {
  cerrarSesionFirebase,
  iniciarSesionFirebase,
  observarSesion,
  registrarUsuarioFirebase,
} from "../../infrastructure/services/AuthService";
import {
  guardarPerfilNube,
  obtenerPerfilNube,
  type DatosPerfil,
} from "../../infrastructure/services/PerfilService";

export type {
  Usuario as DatosRegistro,
  UsuarioSesion,
} from "../../domain/models/Usuario";

interface ContextoUsuarios {
  usuarioActual: UsuarioSesion | null;
  cargandoSesion: boolean;
  registrarUsuario: (datos: DatosRegistro) => Promise<void>;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
  actualizarPerfil: (datos: DatosPerfil) => Promise<void>;
}

const UsuariosContext = createContext<ContextoUsuarios | undefined>(undefined);
const clavePerfil = (uid: string) => `@rutas_chickens/perfil/${uid}`;

type PerfilLocal = { nombre?: string; telefono?: string };

async function leerPerfilLocal(uid: string): Promise<PerfilLocal> {
  try {
    const guardado = await AsyncStorage.getItem(clavePerfil(uid));
    if (!guardado) return {};
    const datos: unknown = JSON.parse(guardado);
    if (!datos || typeof datos !== "object") return {};
    const perfil = datos as PerfilLocal;
    return {
      nombre: typeof perfil.nombre === "string" ? perfil.nombre : undefined,
      telefono:
        typeof perfil.telefono === "string" ? perfil.telefono : undefined,
    };
  } catch (error) {
    console.warn("No se pudo leer el perfil local:", error);
    return {};
  }
}

async function guardarPerfilLocal(
  uid: string,
  perfil: DatosPerfil,
): Promise<void> {
  try {
    await AsyncStorage.setItem(clavePerfil(uid), JSON.stringify(perfil));
  } catch (error) {
    console.warn("No se pudo actualizar el caché del perfil:", error);
  }
}

// RTDB es la fuente de verdad con internet; AsyncStorage sirve de respaldo offline.
async function leerSesion(usuario: User): Promise<UsuarioSesion> {
  const local = await leerPerfilLocal(usuario.uid);
  let nube: DatosPerfil | null = null;

  try {
    const conexion = await NetInfo.fetch();
    if (
      conexion.isConnected !== false &&
      conexion.isInternetReachable !== false
    ) {
      nube = await obtenerPerfilNube(usuario);
    }
  } catch (error) {
    // No bloquear el inicio de sesión si falta internet o hay un fallo remoto.
    console.warn("Perfil remoto no disponible; usando datos locales:", error);
  }

  const perfil: DatosPerfil = {
    nombre:
      nube?.nombre?.trim() ||
      usuario.displayName?.trim() ||
      local.nombre?.trim() ||
      "Usuario",
    telefono: nube?.telefono ?? local.telefono ?? "",
  };

  if (nube) await guardarPerfilLocal(usuario.uid, perfil);

  return {
    uid: usuario.uid,
    nombre: perfil.nombre,
    telefono: perfil.telefono,
    correo: usuario.email || "",
  };
}

export function UsuariosProvider({ children }: { children: ReactNode }) {
  const [usuarioActual, setUsuarioActual] = useState<UsuarioSesion | null>(
    null,
  );
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const revisionSesion = useRef(0);

  useEffect(() => {
    let activo = true;

    const desuscribir = observarSesion((usuarioFirebase) => {
      const revision = ++revisionSesion.current;
      if (!usuarioFirebase) {
        if (activo) {
          setUsuarioActual(null);
          setCargandoSesion(false);
        }
        return;
      }

      void leerSesion(usuarioFirebase)
        .then((sesion) => {
          if (activo && revision === revisionSesion.current) {
            setUsuarioActual(sesion);
            setCargandoSesion(false);
          }
        })
        .catch((error) => {
          console.warn("No se pudo restaurar el perfil:", error);
          if (activo && revision === revisionSesion.current) {
            setUsuarioActual({
              uid: usuarioFirebase.uid,
              nombre: usuarioFirebase.displayName || "Usuario",
              telefono: "",
              correo: usuarioFirebase.email || "",
            });
            setCargandoSesion(false);
          }
        });
    });

    return () => {
      activo = false;
      ++revisionSesion.current;
      desuscribir();
    };
  }, []);

  const registrarUsuario = async (datos: DatosRegistro): Promise<void> => {
    const correo = datos.correo.trim().toLowerCase();
    const nombre = datos.nombre.trim().replace(/\s+/g, " ");
    const telefono = datos.telefono.trim();

    const usuario = await registrarUsuarioFirebase(
      nombre,
      correo,
      datos.contrasena,
    );
    const perfil: DatosPerfil = { nombre, telefono };

    await guardarPerfilLocal(usuario.uid, perfil);
    try {
      await guardarPerfilNube(usuario, perfil);
    } catch (error) {
      // Firebase Auth creó la cuenta. Mantener el registro y usar el caché.
      // El usuario podrá guardar el perfil desde Mi perfil al tener internet.
      console.warn("Cuenta creada, perfil remoto pendiente:", error);
    }

    ++revisionSesion.current;
    setUsuarioActual({ uid: usuario.uid, nombre, telefono, correo });
    setCargandoSesion(false);
  };

  const iniciarSesion = async (
    correo: string,
    contrasena: string,
  ): Promise<void> => {
    const usuario = await iniciarSesionFirebase(
      correo.trim().toLowerCase(),
      contrasena,
    );
    const sesion = await leerSesion(usuario);
    ++revisionSesion.current;
    setUsuarioActual(sesion);
    setCargandoSesion(false);
  };

  const cerrarSesion = async (): Promise<void> => {
    await cerrarSesionFirebase();
    ++revisionSesion.current;
    setUsuarioActual(null);
    setCargandoSesion(false);
  };

  const actualizarPerfil = async (datos: DatosPerfil): Promise<void> => {
    const usuarioFirebase = auth.currentUser;
    if (
      !usuarioFirebase ||
      !usuarioActual ||
      usuarioFirebase.uid !== usuarioActual.uid
    ) {
      throw new Error("Debes iniciar sesión nuevamente para editar tu perfil.");
    }

    const nombre = datos.nombre.trim().replace(/\s+/g, " ");
    const telefono = datos.telefono.trim();

    if (nombre.length < 2 || nombre.length > 80) {
      throw new Error("El nombre debe contener entre 2 y 80 caracteres.");
    }
    if (!/^[0-9]{9}$/.test(telefono)) {
      throw new Error("Ingresa un teléfono de 9 dígitos.");
    }

    const revision = revisionSesion.current;
    const perfil: DatosPerfil = { nombre, telefono };

    // No confirmar un guardado local si falla Firebase.
    await guardarPerfilNube(usuarioFirebase, perfil);

    if (usuarioFirebase.displayName !== nombre) {
      try {
        await updateProfile(usuarioFirebase, { displayName: nombre });
      } catch (error) {
        // RTDB conserva el nombre actualizado, que prevalece al iniciar sesión.
        console.warn(
          "Nombre guardado en RTDB, pero no actualizado en Auth:",
          error,
        );
      }
    }

    await guardarPerfilLocal(usuarioFirebase.uid, perfil);

    if (
      revision === revisionSesion.current &&
      auth.currentUser?.uid === usuarioFirebase.uid
    ) {
      setUsuarioActual((anterior) =>
        anterior?.uid === usuarioFirebase.uid
          ? { ...anterior, nombre, telefono }
          : anterior,
      );
    }
  };

  return (
    <UsuariosContext.Provider
      value={{
        usuarioActual,
        cargandoSesion,
        registrarUsuario,
        iniciarSesion,
        cerrarSesion,
        actualizarPerfil,
      }}
    >
      {children}
    </UsuariosContext.Provider>
  );
}

export function useUsuarios() {
  const contexto = useContext(UsuariosContext);
  if (!contexto) {
    throw new Error("useUsuarios debe utilizarse dentro de UsuariosProvider");
  }
  return contexto;
}
