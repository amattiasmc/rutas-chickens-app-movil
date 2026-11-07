import { useState } from "react";
import { useRouter } from "expo-router";
import {
  Alert,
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

export default function Registro() {
  const router = useRouter();
  const { registrarUsuario } = useUsuarios();

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  const [errores, setErrores] = useState({
    nombre: "",
    telefono: "",
    correo: "",
    contrasena: "",
  });

  const registrar = () => {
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

    if (Object.values(nuevosErrores).some(Boolean)) {
      return;
    }

    const registrado = registrarUsuario({
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      contrasena,
    });

    if (!registrado) {
      setErrores((anterior) => ({
        ...anterior,
        correo: "Este correo ya está registrado.",
      }));
      return;
    }

    Alert.alert(
      "¡Cuenta creada!",
      "Ya puedes iniciar sesión en Ruta's Chickens.",
      [
        {
          text: "Continuar",
          onPress: () => router.replace("/"),
        },
      ],
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.contenido}
      >
        <View style={styles.encabezado}>
          <View style={styles.marca}>
            <Drumstick size={25} color={COLORES.textoBlanco} />
            <Text style={styles.nombreEmpresa}>RUTA'S CHICKENS</Text>
          </View>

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

          <CampoFormulario
            etiqueta="Contraseña"
            placeholder="Mínimo 8 caracteres"
            value={contrasena}
            onChangeText={setContrasena}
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

          <Pressable style={styles.boton} onPress={registrar}>
            <Text style={styles.textoBoton}>Crear mi cuenta →</Text>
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
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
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
});
