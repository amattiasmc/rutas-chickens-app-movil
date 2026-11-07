import { useState } from "react";
import { useRouter } from "expo-router";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Drumstick } from "lucide-react-native";

import CampoFormulario from "../components/CampoFormulario";
import { COLORES } from "../constants/colores";
import { useUsuarios } from "../context/UsuariosContext";

export default function Login() {
  const router = useRouter();
  const { iniciarSesion } = useUsuarios();

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  const [errores, setErrores] = useState({
    correo: "",
    contrasena: "",
  });

  const [errorGeneral, setErrorGeneral] = useState("");

  // Validar los datos del inicio de sesión
  const ingresar = () => {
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

    if (nuevosErrores.correo || nuevosErrores.contrasena) {
      return;
    }

    // Comprobar la cuenta registrada
    const accesoValido = iniciarSesion(correo.trim(), contrasena);

    if (!accesoValido) {
      setErrorGeneral("Correo o contraseña incorrectos. Verifica tus datos.");
      return;
    }

    // Ingreso correcto
    router.replace("/home");
  };

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
      >
        {/* ENCABEZADO */}
        <View style={styles.encabezado}>
          <View style={styles.marca}>
            <View style={styles.iconoMarca}>
              <Drumstick
                size={26}
                color={COLORES.textoBlanco}
                strokeWidth={2}
              />
            </View>

            <Text style={styles.nombreEmpresa}>RUTA'S CHICKENS</Text>
          </View>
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
          <CampoFormulario
            etiqueta="Contraseña"
            placeholder="Ingresa tu contraseña"
            value={contrasena}
            onChangeText={(texto) => {
              setContrasena(texto);
              setErrores((anterior) => ({
                ...anterior,
                contrasena: "",
              }));
              setErrorGeneral("");
            }}
            secureTextEntry={!mostrarContrasena}
            autoCapitalize="none"
            error={errores.contrasena}
          />

          <Pressable
            style={styles.mostrar}
            onPress={() => setMostrarContrasena(!mostrarContrasena)}
          >
            <Text style={styles.textoMostrar}>
              {mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
            </Text>
          </Pressable>

          {/* ERROR DE CREDENCIALES */}
          {errorGeneral ? (
            <Text style={styles.errorGeneral}>{errorGeneral}</Text>
          ) : null}

          {/* BOTÓN INGRESAR */}
          <Pressable
            style={({ pressed }) => [
              styles.boton,
              pressed && { opacity: 0.85 },
            ]}
            onPress={ingresar}
          >
            <Text style={styles.textoBoton}>Ingresar</Text>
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
});
