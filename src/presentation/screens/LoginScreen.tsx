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

export default function Login() {
  const router = useRouter();
  const { iniciarSesion, usuarioActual, cargandoSesion } = useUsuarios();
  const [ingresando, setIngresando] = useState(false);

  useEffect(() => {
    if (!cargandoSesion && usuarioActual) {
      router.replace("/home");
    }
  }, [cargandoSesion, usuarioActual, router]);

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");

  const [errores, setErrores] = useState({
    correo: "",
    contrasena: "",
  });

  const [errorGeneral, setErrorGeneral] = useState("");

  // Firebase valida las credenciales; el formulario valida el formato primero.
  const ingresar = async () => {
    if (ingresando || cargandoSesion) return;

    const nuevosErrores = {
      correo: !correo.trim()
        ? "El correo es obligatorio."
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
          ? "Ingresa un correo válido."
          : "",
      contrasena: contrasena.trim() ? "" : "La contraseña es obligatoria.",
    };

    setErrores(nuevosErrores);
    setErrorGeneral("");
    if (nuevosErrores.correo || nuevosErrores.contrasena) return;

    setIngresando(true);
    try {
      await iniciarSesion(correo, contrasena);
      router.replace("/home");
    } catch (error) {
      const codigo = (error as { code?: string })?.code;
      if (codigo === "auth/network-request-failed") {
        setErrorGeneral(
          "Sin conexión. Revisa tu internet e inténtalo de nuevo.",
        );
      } else if (codigo === "auth/too-many-requests") {
        setErrorGeneral("Demasiados intentos. Inténtalo más tarde.");
      } else if (codigo === "auth/operation-not-allowed") {
        setErrorGeneral(
          "Habilita Correo electrónico/contraseña en Firebase Authentication.",
        );
      } else if (codigo === "auth/invalid-api-key") {
        setErrorGeneral(
          "No se pudo configurar Firebase. Revisa el archivo .env.",
        );
      } else if (
        codigo === "auth/invalid-credential" ||
        codigo === "auth/wrong-password" ||
        codigo === "auth/user-not-found" ||
        codigo === "auth/invalid-email"
      ) {
        setErrorGeneral("Correo o contraseña incorrectos. Verifica tus datos.");
      } else {
        console.error("Error al iniciar sesión:", error);
        setErrorGeneral("No pudimos iniciar sesión. Inténtalo nuevamente.");
      }
    } finally {
      setIngresando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* ENCABEZADO */}
        <View style={styles.encabezado}>
          <BrandLogo
            variant="full"
            width={205}
            height={160}
            style={styles.logo}
          />
          <Text style={styles.frase}>¡Qué gusto tenerte aquí!</Text>

          <Text style={styles.descripcion}>
            Inicia sesión y pide tu pollo favorito en minutos.
          </Text>
        </View>

        {/* TARJETA DE LOGIN */}
        <View style={styles.tarjeta}>
          {/* PESTAÑAS */}
          <View style={styles.pestanas}>
            <View style={styles.pestanaActiva}>
              <Text style={styles.textoActivo}>Iniciar sesión</Text>
            </View>

            <Pressable
              style={styles.pestana}
              onPress={() => router.push("/registro")}
            >
              <Text style={styles.textoInactivo}>Crear cuenta</Text>
            </Pressable>
          </View>

          <Text style={styles.titulo}>¡Bienvenido de vuelta!</Text>

          <Text style={styles.subtitulo}>
            Ingresa tus datos para continuar.
          </Text>

          {/* CORREO */}
          <CampoFormulario
            etiqueta="Correo electrónico"
            placeholder="nombre@correo.com"
            value={correo}
            onChangeText={(texto) => {
              setCorreo(texto);
              setErrores((anterior) => ({
                ...anterior,
                correo: "",
              }));
              setErrorGeneral("");
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errores.correo}
          />

          {/* CONTRASEÑA */}
          <CampoContrasena
            etiqueta="Contraseña"
            placeholder="Ingresa tu contraseña"
            value={contrasena}
            onChangeText={setContrasena}
            error={errores.contrasena}
          />

          {/* ERROR DE CREDENCIALES */}
          {errorGeneral ? (
            <Text style={styles.errorGeneral}>{errorGeneral}</Text>
          ) : null}

          {/* BOTÓN INGRESAR */}
          <Pressable
            disabled={ingresando || cargandoSesion}
            style={({ pressed }) => [
              styles.boton,
              (ingresando || cargandoSesion) && { opacity: 0.6 },
              pressed && !ingresando && !cargandoSesion && { opacity: 0.85 },
            ]}
            onPress={() => void ingresar()}
          >
            <Text style={styles.textoBoton}>
              {cargandoSesion
                ? "Comprobando sesión..."
                : ingresando
                  ? "Ingresando..."
                  : "Ingresar"}
            </Text>
          </Pressable>

          {/* ENLACE AL REGISTRO */}
          <Pressable
            style={styles.enlace}
            onPress={() => router.push("/registro")}
          >
            <Text style={styles.textoEnlace}>
              ¿Todavía no tienes cuenta?{" "}
              <Text style={styles.enlaceRojo}>Regístrate aquí</Text>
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
    marginBottom: 35,
  },
  iconoMarca: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  nombreEmpresa: {
    color: COLORES.textoBlanco,
    fontSize: 16,
    fontWeight: "bold",
  },
  polloDecorativo: {
    position: "absolute",
    right: 20,
    top: 115,
    opacity: 0.9,
    transform: [{ rotate: "-25deg" }],
  },
  frase: {
    color: COLORES.textoBlanco,
    fontSize: 27,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    alignSelf: "center",
    width: "100%",
  },

  descripcion: {
    color: COLORES.fondoSuave,
    fontSize: 14,
    lineHeight: 21,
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
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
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
    justifyContent: "center",
  },
  pestanaActiva: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORES.tarjeta,
    borderRadius: 11,
    elevation: 2,
  },
  textoActivo: {
    color: COLORES.primario,
    fontSize: 13,
    fontWeight: "bold",
  },
  textoInactivo: {
    color: COLORES.textoSecundario,
    fontSize: 13,
    fontWeight: "600",
  },
  titulo: {
    fontSize: 23,
    color: COLORES.texto,
    fontWeight: "bold",
    marginBottom: 7,
  },
  subtitulo: {
    fontSize: 14,
    color: COLORES.textoSecundario,
    marginBottom: 25,
  },
  mostrar: {
    alignSelf: "flex-end",
    paddingVertical: 4,
    marginBottom: 16,
  },
  textoMostrar: {
    color: COLORES.primario,
    fontSize: 12,
    fontWeight: "600",
  },
  errorGeneral: {
    color: COLORES.error,
    fontSize: 13,
    marginBottom: 15,
    textAlign: "center",
  },
  boton: {
    backgroundColor: COLORES.primario,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
  },
  textoBoton: {
    color: COLORES.textoBlanco,
    fontSize: 16,
    fontWeight: "bold",
  },
  enlace: {
    paddingVertical: 18,
    alignItems: "center",
  },
  textoEnlace: {
    color: COLORES.textoSecundario,
    fontSize: 13,
    textAlign: "center",
  },
  enlaceRojo: {
    color: COLORES.primario,
    fontWeight: "bold",
  },
  pie: {
    color: COLORES.textoSecundario,
    fontSize: 11,
    textAlign: "center",
    marginTop: 20,
  },
  logo: {
    alignSelf: "center",
    marginBottom: 12,
  },
});
