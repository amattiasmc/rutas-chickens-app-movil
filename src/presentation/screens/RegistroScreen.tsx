import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import BrandLogo from "../components/BrandLogo";
import CampoContrasena from "../components/CampoContrasena";
import CampoFormulario from "../components/CampoFormulario";
import { COLORES } from "../constants/colores";
import { useUsuarios } from "../context/UsuariosContext";

export default function Registro() {
  const router = useRouter();
  const { registrarUsuario, usuarioActual, cargandoSesion } = useUsuarios();
  const [registrando, setRegistrando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState("");

  useEffect(() => {
    if (!cargandoSesion && usuarioActual && !registrando) {
      router.replace("/home");
    }
  }, [cargandoSesion, usuarioActual, registrando, router]);

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");

  const [errores, setErrores] = useState({
    nombre: "",
    telefono: "",
    correo: "",
    contrasena: "",
  });

  const registrar = async () => {
    if (registrando || cargandoSesion) return;

    const nuevosErrores = {
      nombre: nombre.trim().length >= 2 ? "" : "Ingresa tu nombre completo.",
      telefono: /^[0-9]{9}$/.test(telefono.trim())
        ? ""
        : "Ingresa un teléfono de 9 dígitos.",
      correo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
        ? ""
        : "Ingresa un correo válido.",
      contrasena:
        contrasena.length >= 8
          ? ""
          : "La contraseña debe tener mínimo 8 caracteres.",
    };

    setErrores(nuevosErrores);
    setErrorGeneral("");
    if (Object.values(nuevosErrores).some(Boolean)) return;

    setRegistrando(true);
    try {
      await registrarUsuario({
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        correo: correo.trim(),
        contrasena,
      });
      // Firebase inicia sesión automáticamente al crear la cuenta.
      router.replace("/home");
    } catch (error) {
      console.error("ERROR FIREBASE REGISTRO:", error);
      const codigo = (error as { code?: string })?.code;
      if (codigo === "auth/email-already-in-use") {
        setErrores((anterior) => ({
          ...anterior,
          correo: "Este correo ya está registrado.",
        }));
      } else if (codigo === "auth/weak-password") {
        setErrores((anterior) => ({
          ...anterior,
          contrasena: "Elige una contraseña más segura.",
        }));
      } else if (codigo === "auth/network-request-failed") {
        setErrorGeneral(
          "Sin conexión. Revisa tu internet e inténtalo de nuevo.",
        );
      } else if (codigo === "auth/operation-not-allowed") {
        setErrorGeneral(
          "Habilita Correo electrónico/contraseña en Firebase Authentication.",
        );
      } else if (codigo === "auth/invalid-api-key") {
        setErrorGeneral(
          "No se pudo configurar Firebase. Revisa el archivo .env.",
        );
      } else {
        console.error("Error al registrar usuario:", error);
        setErrorGeneral("No se pudo crear la cuenta. Inténtalo nuevamente.");
      }
    } finally {
      setRegistrando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.contenido}
        keyboardDismissMode="on-drag"
      >
        <View style={styles.encabezado}>
          <BrandLogo
            variant="full"
            width={205}
            height={160}
            style={styles.logo}
          />

          <Text style={styles.frase}>¡Únete a nuestro sabor!</Text>

          <Text style={styles.descripcion}>
            Crea tu cuenta y comienza a disfrutar tus pedidos favoritos.
          </Text>
        </View>

        <View style={styles.tarjeta}>
          <View style={styles.pestanas}>
            <Pressable
              style={styles.pestana}
              onPress={() => router.replace("/")}
            >
              <Text style={styles.textoInactivo}>Iniciar sesión</Text>
            </Pressable>

            <View style={styles.pestanaActiva}>
              <Text style={styles.textoActivo}>Crear cuenta</Text>
            </View>
          </View>

          <Text style={styles.titulo}>Crea tu cuenta</Text>

          <Text style={styles.subtitulo}>
            Completa tus datos para comenzar.
          </Text>

          <CampoFormulario
            etiqueta="Nombre completo"
            placeholder="Ingresa tu nombre"
            value={nombre}
            onChangeText={setNombre}
            autoCapitalize="words"
            error={errores.nombre}
          />

          <CampoFormulario
            etiqueta="Teléfono"
            placeholder="Ej. XXXXXXXXX"
            value={telefono}
            onChangeText={setTelefono}
            keyboardType="phone-pad"
            maxLength={9}
            error={errores.telefono}
          />

          <CampoFormulario
            etiqueta="Correo electrónico"
            placeholder="nombre@correo.com"
            value={correo}
            onChangeText={setCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errores.correo}
          />

          <CampoContrasena
            etiqueta="Contraseña"
            placeholder="Mínimo 8 caracteres"
            value={contrasena}
            onChangeText={setContrasena}
            error={errores.contrasena}
          />

          {errorGeneral ? (
            <Text style={styles.errorGeneral}>{errorGeneral}</Text>
          ) : null}

          <Pressable
            disabled={registrando || cargandoSesion}
            style={({ pressed }) => [
              styles.boton,
              (registrando || cargandoSesion) && { opacity: 0.6 },
              pressed && !registrando && !cargandoSesion && { opacity: 0.85 },
            ]}
            onPress={() => void registrar()}
          >
            <Text style={styles.textoBoton}>
              {cargandoSesion
                ? "Comprobando sesión..."
                : registrando
                  ? "Creando cuenta..."
                  : "Crear mi cuenta"}
            </Text>
          </Pressable>

          <Pressable style={styles.enlace} onPress={() => router.replace("/")}>
            <Text style={styles.textoEnlace}>
              ¿Ya tienes cuenta?{" "}
              <Text style={styles.enlaceRojo}>Inicia sesión</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  contenido: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  encabezado: {
    backgroundColor: COLORES.primario,
    paddingHorizontal: 25,
    paddingTop: 65,
    paddingBottom: 65,
    minHeight: 420,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    overflow: "hidden",
  },
  marca: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 27,
  },
  nombreEmpresa: {
    color: COLORES.textoBlanco,
    fontSize: 16,
    fontWeight: "bold",
  },

  frase: {
    fontSize: 27,
    fontWeight: "bold",
    color: COLORES.textoBlanco,
    marginBottom: 10,
    textAlign: "center",
    alignSelf: "center",
    width: "100%",
  },

  descripcion: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORES.fondoSuave,
    textAlign: "center",
    alignSelf: "center",
    width: "100%",
  },

  tarjeta: {
    backgroundColor: COLORES.tarjeta,
    marginHorizontal: 18,
    marginTop: -28,
    borderRadius: 24,
    padding: 20,
    elevation: 4,
  },
  pestanas: {
    flexDirection: "row",
    backgroundColor: COLORES.fondo,
    borderRadius: 14,
    padding: 4,
    marginBottom: 25,
  },
  pestana: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  pestanaActiva: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: COLORES.tarjeta,
    borderRadius: 11,
    elevation: 2,
  },
  textoInactivo: {
    fontSize: 13,
    color: COLORES.textoSecundario,
    fontWeight: "600",
  },
  textoActivo: {
    fontSize: 13,
    color: COLORES.primario,
    fontWeight: "bold",
  },
  titulo: {
    fontSize: 23,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 7,
  },
  subtitulo: {
    color: COLORES.textoSecundario,
    fontSize: 14,
    marginBottom: 23,
  },
  mostrar: {
    alignSelf: "flex-end",
    paddingVertical: 4,
    marginBottom: 14,
  },
  textoMostrar: {
    color: COLORES.primario,
    fontWeight: "600",
    fontSize: 12,
  },
  errorGeneral: {
    color: COLORES.error,
    fontSize: 13,
    marginBottom: 15,
    textAlign: "center",
  },
  boton: {
    backgroundColor: COLORES.primario,
    paddingVertical: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  textoBoton: {
    color: COLORES.textoBlanco,
    fontWeight: "bold",
    fontSize: 16,
  },
  enlace: {
    paddingVertical: 17,
    alignItems: "center",
  },
  textoEnlace: {
    fontSize: 13,
    color: COLORES.textoSecundario,
  },
  enlaceRojo: {
    color: COLORES.primario,
    fontWeight: "bold",
  },
  pie: {
    textAlign: "center",
    color: COLORES.textoSecundario,
    fontSize: 11,
    marginTop: 20,
  },
  logo: {
    alignSelf: "center",
    marginBottom: 12,
  },
});
