// Datos enviados al registrar una cuenta. La contraseña nunca se guarda aquí.
export interface Usuario {
  nombre: string;
  telefono: string;
  correo: string;
  contrasena: string;
}

// Datos de la sesión autenticada. Nunca incluye la contraseña.
export type UsuarioSesion = Omit<Usuario, "contrasena"> & {
  uid: string;
};
