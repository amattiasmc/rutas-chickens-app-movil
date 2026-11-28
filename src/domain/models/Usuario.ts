export interface Usuario {
  nombre: string;
  telefono: string;
  correo: string;
  contrasena: string;
}

// Usuario que ha iniciado sesión
// No incluye la contraseña
export type UsuarioSesion = Omit<Usuario, "contrasena">;
