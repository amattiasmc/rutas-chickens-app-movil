import { useRouter } from "expo-router";
import {
  LogOut,
  Mail,
  Pencil,
  Phone,
  Save,
  UserRound,
  X,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { COLORES } from "../constants/colores";
import { useUsuarios } from "../context/UsuariosContext";

export default function PerfilScreen() {
  const router = useRouter();
  const { usuarioActual, cerrarSesion, actualizarPerfil } = useUsuarios();
  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [nombreEditable, setNombreEditable] = useState(
    usuarioActual?.nombre ?? "",
  );
  const [telefonoEditable, setTelefonoEditable] = useState(
    usuarioActual?.telefono ?? "",
  );
  const [errorEdicion, setErrorEdicion] = useState("");

  const nombre = usuarioActual?.nombre?.trim() || "Usuario";
  const inicial = nombre.charAt(0).toUpperCase();
  const correo = usuarioActual?.correo?.trim() || "No disponible";
  const telefono = usuarioActual?.telefono?.trim() || "No registrado";

  // Mantener el formulario al día cuando se restaura la sesión.
  useEffect(() => {
    if (!editando) {
      setNombreEditable(usuarioActual?.nombre ?? "");
      setTelefonoEditable(usuarioActual?.telefono ?? "");
    }
  }, [editando, usuarioActual?.nombre, usuarioActual?.telefono]);

  const comenzarEdicion = () => {
    setNombreEditable(usuarioActual?.nombre ?? "");
    setTelefonoEditable(usuarioActual?.telefono ?? "");
    setErrorEdicion("");
    setEditando(true);
  };

  const cancelarEdicion = () => {
    if (guardando) return;
    setEditando(false);
    setErrorEdicion("");
  };

  const guardarCambios = async () => {
    if (guardando) return;

    const nombreLimpio = nombreEditable.trim().replace(/\s+/g, " ");
    const telefonoLimpio = telefonoEditable.trim();

    if (nombreLimpio.length < 2 || nombreLimpio.length > 80) {
      setErrorEdicion("El nombre debe tener entre 2 y 80 caracteres.");
      return;
    }
    if (!/^[0-9]{9}$/.test(telefonoLimpio)) {
      setErrorEdicion("Ingresa un teléfono de 9 dígitos.");
      return;
    }

    setErrorEdicion("");
    setGuardando(true);
    try {
      await actualizarPerfil({
        nombre: nombreLimpio,
        telefono: telefonoLimpio,
      });
      setEditando(false);
    } catch (error) {
      // No modificar lo que muestra la pantalla si Firebase no confirmó el guardado.
      setErrorEdicion(
        error instanceof Error &&
          /Debes iniciar sesión|entre 2 y 80|9 dígitos/.test(error.message)
          ? error.message
          : "No se pudo guardar en Firebase. Comprueba tu conexión y las reglas de perfiles.",
      );
    } finally {
      setGuardando(false);
    }
  };

  const salir = async () => {
    if (cerrandoSesion || guardando) return;
    setCerrandoSesion(true);

    try {
      await cerrarSesion();
      router.replace("/");
    } catch (error) {
      console.warn("No se pudo cerrar sesión:", error);
      if (Platform.OS === "web") {
        window.alert("No se pudo cerrar sesión. Inténtalo nuevamente.");
      } else {
        Alert.alert("Error", "No se pudo cerrar sesión. Inténtalo nuevamente.");
      }
    } finally {
      setCerrandoSesion(false);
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
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
      >
        {/* Pantalla principal de Tabs: no requiere botón de retroceso. */}
        <Text style={styles.titulo}>Mi perfil</Text>
        <Text style={styles.subtitulo}>
          Consulta y actualiza la información de tu cuenta en Ruta's Chickens.
        </Text>

        <View style={styles.tarjetaResumen}>
          <View style={styles.avatar}>
            <Text style={styles.inicial}>{inicial}</Text>
          </View>
          <Text style={styles.nombre} numberOfLines={2}>
            {nombre}
          </Text>
          <Text style={styles.correoResumen} numberOfLines={2}>
            {correo}
          </Text>
          <View style={styles.etiquetaCuenta}>
            <Text style={styles.textoEtiquetaCuenta}>Cuenta activa</Text>
          </View>
        </View>

        <View style={styles.tarjetaDatos}>
          <View style={styles.filaTituloSeccion}>
            <Text style={[styles.tituloSeccion, { marginBottom: 0 }]}>
              Datos personales
            </Text>
            {!editando && (
              <Pressable
                style={styles.botonEditar}
                onPress={comenzarEdicion}
                accessibilityRole="button"
                accessibilityLabel="Editar perfil"
              >
                <Pencil size={16} color={COLORES.primario} />
                <Text style={styles.textoEditar}>Editar</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.filaDato}>
            <View style={styles.cajaIcono}>
              <UserRound size={19} color={COLORES.primario} />
            </View>
            <View style={styles.textosDato}>
              <Text style={styles.etiquetaDato}>Nombre completo</Text>
              {editando ? (
                <TextInput
                  style={styles.campo}
                  value={nombreEditable}
                  onChangeText={(valor) => {
                    setNombreEditable(valor);
                    setErrorEdicion("");
                  }}
                  placeholder="Tu nombre completo"
                  placeholderTextColor={COLORES.textoSecundario}
                  autoCapitalize="words"
                  maxLength={80}
                  editable={!guardando}
                />
              ) : (
                <Text style={styles.valorDato}>{nombre}</Text>
              )}
            </View>
          </View>

          <View style={styles.separador} />

          <View style={styles.filaDato}>
            <View style={styles.cajaIcono}>
              <Mail size={19} color={COLORES.primario} />
            </View>
            <View style={styles.textosDato}>
              <Text style={styles.etiquetaDato}>Correo electrónico</Text>
              <Text style={styles.valorDato}>{correo}</Text>
            </View>
          </View>

          <View style={styles.separador} />

          <View style={styles.filaDato}>
            <View style={styles.cajaIcono}>
              <Phone size={19} color={COLORES.primario} />
            </View>
            <View style={styles.textosDato}>
              <Text style={styles.etiquetaDato}>Teléfono de contacto</Text>
              {editando ? (
                <TextInput
                  style={styles.campo}
                  value={telefonoEditable}
                  onChangeText={(valor) => {
                    setTelefonoEditable(valor);
                    setErrorEdicion("");
                  }}
                  placeholder="Ej. 987654321"
                  placeholderTextColor={COLORES.textoSecundario}
                  keyboardType="phone-pad"
                  maxLength={9}
                  editable={!guardando}
                />
              ) : (
                <Text style={styles.valorDato}>{telefono}</Text>
              )}
            </View>
          </View>

          {editando && (
            <View style={styles.edicionAcciones}>
              {errorEdicion ? (
                <Text style={styles.errorEdicion}>{errorEdicion}</Text>
              ) : null}
              <Text style={styles.notaEdicion}>
                El correo no se modifica. Tu nombre y teléfono se guardarán en
                Firebase.
              </Text>
              <View style={styles.botonesEdicion}>
                <Pressable
                  style={styles.botonCancelar}
                  onPress={cancelarEdicion}
                  disabled={guardando}
                  accessibilityRole="button"
                >
                  <X size={16} color={COLORES.primario} />
                  <Text style={styles.textoCancelar}>Cancelar</Text>
                </Pressable>
                <Pressable
                  style={[styles.botonGuardar, guardando && { opacity: 0.65 }]}
                  onPress={() => void guardarCambios()}
                  disabled={guardando}
                  accessibilityRole="button"
                >
                  <Save size={16} color={COLORES.textoBlanco} />
                  <Text style={styles.textoGuardar}>
                    {guardando ? "Guardando..." : "Guardar cambios"}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <Pressable
          disabled={cerrandoSesion || guardando}
          onPress={() => void salir()}
          style={({ pressed }) => [
            styles.botonSalir,
            (cerrandoSesion || guardando || pressed) && { opacity: 0.72 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
        >
          <LogOut size={19} color={COLORES.primario} />
          <Text style={styles.textoSalir}>
            {cerrandoSesion ? "Cerrando sesión..." : "Cerrar sesión"}
          </Text>
        </Pressable>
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
    paddingHorizontal: 22,
    paddingTop: 42,
    paddingBottom: 50,
  },
  titulo: {
    fontSize: 29,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORES.textoSecundario,
    marginBottom: 25,
  },
  tarjetaResumen: {
    backgroundColor: COLORES.tarjeta,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORES.borde,
    alignItems: "center",
    marginBottom: 18,
    elevation: 2,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#FCE4D6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  inicial: {
    fontSize: 31,
    fontWeight: "bold",
    color: COLORES.primario,
  },
  nombre: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORES.texto,
    textAlign: "center",
  },
  correoResumen: {
    fontSize: 13,
    color: COLORES.textoSecundario,
    textAlign: "center",
    marginTop: 6,
  },
  etiquetaCuenta: {
    backgroundColor: COLORES.fondoSuave,
    borderRadius: 50,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 15,
  },
  textoEtiquetaCuenta: {
    color: COLORES.primario,
    fontSize: 12,
    fontWeight: "bold",
  },
  tarjetaDatos: {
    backgroundColor: COLORES.tarjeta,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORES.borde,
    marginBottom: 20,
  },
  tituloSeccion: {
    color: COLORES.texto,
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 20,
  },
  filaDato: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  cajaIcono: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORES.fondoSuave,
    alignItems: "center",
    justifyContent: "center",
  },
  textosDato: {
    flex: 1,
    gap: 4,
  },
  etiquetaDato: {
    fontSize: 12,
    color: COLORES.textoSecundario,
  },
  valorDato: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORES.texto,
  },
  separador: {
    height: 1,
    backgroundColor: COLORES.borde,
    marginVertical: 11,
  },
  botonSalir: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.primario,
    borderRadius: 14,
    paddingVertical: 17,
  },
  textoSalir: {
    color: COLORES.primario,
    fontSize: 15,
    fontWeight: "bold",
  },

  filaTituloSeccion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 8,
  },
  botonEditar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 10,
  },
  textoEditar: {
    color: COLORES.primario,
    fontWeight: "bold",
    fontSize: 12,
  },
  campo: {
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORES.texto,
    backgroundColor: COLORES.fondo,
    marginTop: 4,
  },
  edicionAcciones: {
    marginTop: 20,
    gap: 10,
  },
  notaEdicion: {
    color: COLORES.textoSecundario,
    fontSize: 12,
    lineHeight: 18,
  },
  errorEdicion: {
    color: COLORES.error,
    fontSize: 12,
    lineHeight: 18,
  },
  botonesEdicion: {
    flexDirection: "row",
    gap: 10,
    marginTop: 5,
  },
  botonCancelar: {
    flex: 1,
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORES.primario,
    paddingVertical: 12,
  },
  textoCancelar: {
    color: COLORES.primario,
    fontWeight: "bold",
    fontSize: 12,
  },
  botonGuardar: {
    flex: 1.5,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: COLORES.primario,
    paddingVertical: 12,
  },
  textoGuardar: {
    color: COLORES.textoBlanco,
    fontWeight: "bold",
    fontSize: 12,
  },
});
