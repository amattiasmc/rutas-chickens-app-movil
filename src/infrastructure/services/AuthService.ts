import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";

import { auth } from "../firebase/firebase";

// Registrar una cuenta nueva
export async function registrarUsuarioFirebase(
  nombre: string,
  correo: string,
  contrasena: string,
): Promise<User> {
  const credenciales = await createUserWithEmailAndPassword(
    auth,
    correo.trim(),
    contrasena,
  );

  await updateProfile(credenciales.user, {
    displayName: nombre.trim(),
  });

  return credenciales.user;
}

// Iniciar sesión con una cuenta existente
export async function iniciarSesionFirebase(
  correo: string,
  contrasena: string,
): Promise<User> {
  const credenciales = await signInWithEmailAndPassword(
    auth,
    correo.trim(),
    contrasena,
  );

  return credenciales.user;
}

// Cerrar sesión
export async function cerrarSesionFirebase(): Promise<void> {
  await signOut(auth);
}

// Detectar la sesión actual y sus cambios
export function observarSesion(callback: (usuario: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
