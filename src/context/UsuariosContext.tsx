import { createContext, useContext, useState, type ReactNode } from "react";

// Datos necesarios para crear una cuenta
export interface DatosRegistro {
  nombre: string;
  telefono: string;
  correo: string;
  contrasena: string;
}

// Datos visibles del usuario, sin contraseña
export type UsuarioSesion = Omit<DatosRegistro, "contrasena">;

interface ContextoUsuarios {
  usuarioActual: UsuarioSesion | null;
  registrarUsuario: (datos: DatosRegistro) => boolean;
  iniciarSesion: (correo: string, contrasena: string) => boolean;
  cerrarSesion: () => void;
}

const UsuariosContext = createContext<ContextoUsuarios | undefined>(undefined);

export function UsuariosProvider({ children }: { children: ReactNode }) {
  const [usuarios, setUsuarios] = useState<DatosRegistro[]>([]);
  const [usuarioActual, setUsuarioActual] = useState<UsuarioSesion | null>(
    null,
  );

  const registrarUsuario = (datos: DatosRegistro) => {
    const correo = datos.correo.trim().toLowerCase();

    const existe = usuarios.some((usuario) => usuario.correo === correo);

    if (existe) return false;

    setUsuarios((anteriores) => [
      ...anteriores,
      {
        ...datos,
        nombre: datos.nombre.trim(),
        telefono: datos.telefono.trim(),
        correo,
      },
    ]);

    return true;
  };

  const iniciarSesion = (correo: string, contrasena: string) => {
    const encontrado = usuarios.find(
      (usuario) =>
        usuario.correo === correo.trim().toLowerCase() &&
        usuario.contrasena === contrasena,
    );

    if (!encontrado) return false;

    setUsuarioActual({
      nombre: encontrado.nombre,
      telefono: encontrado.telefono,
      correo: encontrado.correo,
    });

    return true;
  };

  const cerrarSesion = () => {
    setUsuarioActual(null);
  };

  return (
    <UsuariosContext.Provider
      value={{
        usuarioActual,
        registrarUsuario,
        iniciarSesion,
        cerrarSesion,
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
