import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";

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

import {
  ChevronLeft,
  Info,
  Pencil,
  Save,
  ShoppingBag,
  Truck,
} from "lucide-react-native";

import CampoFormulario from "../components/CampoFormulario";
import { COLORES } from "../constants/colores";
import { usePedidos } from "../context/PedidosContext";

const modalidades = ["Pedido a domicilio", "Pedido para recoger"];

export default function EditarPedido() {
  const router = useRouter();

  const { id } = useLocalSearchParams<{ id: string }>();

  const { pedidos, actualizarPedido } = usePedidos();

  // Recuperar el pedido seleccionado
  const pedido = pedidos.find((item) => item.id === id);

  // Cargar los datos actuales
  const [nombre, setNombre] = useState(pedido?.nombre ?? "");

  const [telefono, setTelefono] = useState(pedido?.telefono ?? "");

  const [tipo, setTipo] = useState(pedido?.tipo ?? "");

  const [descripcion, setDescripcion] = useState(pedido?.descripcion ?? "");

  const [guardando, setGuardando] = useState(false);

  const [errorGuardado, setErrorGuardado] = useState("");

  // Errores de validación
  const [errores, setErrores] = useState({
    nombre: "",
    telefono: "",
    tipo: "",
    descripcion: "",
  });

  const guardarCambios = async () => {
    if (!pedido || guardando) return;

    const nuevosErrores = {
      nombre: nombre.trim() ? "" : "El nombre es obligatorio.",

      telefono: !telefono.trim()
        ? "El teléfono es obligatorio."
        : !/^[0-9]{9}$/.test(telefono.trim())
          ? "Ingresa un teléfono de 9 dígitos."
          : "",

      tipo: modalidades.includes(tipo) ? "" : "Selecciona una modalidad.",

      descripcion: descripcion.trim() ? "" : "Describe qué deseas pedir.",
    };

    setErrores(nuevosErrores);
    setErrorGuardado("");

    if (Object.values(nuevosErrores).some(Boolean)) {
      return;
    }

    setGuardando(true);

    try {
      // Primero guardar los cambios en SQLite
      await actualizarPedido(pedido.id, {
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        tipo,
        descripcion: descripcion.trim(),
      });

      // Navegar solamente cuando el guardado termine
      const volverAlDetalle = () => {
        router.replace({
          pathname: "/detalle-pedido",
          params: { id: pedido.id },
        });
      };

      if (Platform.OS === "web") {
        volverAlDetalle();
        return;
      }

      Alert.alert(
        "¡Pedido actualizado!",
        "Los cambios se guardaron correctamente.",
        [
          {
            text: "Aceptar",
            onPress: volverAlDetalle,
          },
        ],
      );
    } catch (error) {
      console.error("Error al actualizar el pedido:", error);

      setErrorGuardado(
        "No se pudieron guardar los cambios. Inténtalo nuevamente.",
      );
    } finally {
      setGuardando(false);
    }
  };

  if (!pedido) {
    return (
      <View style={styles.pantalla}>
        <View style={styles.contenido}>
          <Text style={styles.titulo}>Pedido no encontrado</Text>

          <Pressable onPress={() => router.back()}>
            <Text style={styles.textoVolver}>← Volver</Text>
          </Pressable>
        </View>
      </View>
    );
  }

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
          <Pressable style={styles.botonVolver} onPress={() => router.back()}>
            <ChevronLeft size={22} color={COLORES.primario} />
          </Pressable>
        </View>

        <Text style={styles.titulo}>Editar pedido</Text>

        <Text style={styles.subtitulo}>
          Actualiza la información de tu pedido.
        </Text>

        {/* FORMULARIO */}
        <View style={styles.tarjeta}>
          <View style={styles.tituloFormulario}>
            <Pencil size={21} color={COLORES.primario} />

            <Text style={styles.textoTituloFormulario}>
              Información del pedido
            </Text>
          </View>

          {/* NOMBRE */}
          <CampoFormulario
            etiqueta="Nombre del cliente *"
            placeholder="Ingresa tu nombre completo"
            value={nombre}
            onChangeText={(texto) => {
              setNombre(texto);
              setErrores((anterior) => ({
                ...anterior,
                nombre: "",
              }));
            }}
            autoCapitalize="words"
            error={errores.nombre}
          />

          {/* TELÉFONO */}
          <CampoFormulario
            etiqueta="Teléfono de contacto *"
            placeholder="Ej. 987654321"
            value={telefono}
            onChangeText={(texto) => {
              setTelefono(texto);
              setErrores((anterior) => ({
                ...anterior,
                telefono: "",
              }));
            }}
            keyboardType="phone-pad"
            maxLength={9}
            error={errores.telefono}
          />

          {/* MODALIDAD */}
          <Text style={styles.etiqueta}>Modalidad del pedido *</Text>

          <View style={styles.contenedorModalidades}>
            {modalidades.map((modalidad) => {
              const seleccionado = tipo === modalidad;

              const esDomicilio = modalidad === "Pedido a domicilio";

              return (
                <Pressable
                  key={modalidad}
                  style={[
                    styles.opcionModalidad,
                    seleccionado && styles.opcionActiva,
                  ]}
                  onPress={() => {
                    setTipo(modalidad);
                    setErrores((anterior) => ({
                      ...anterior,
                      tipo: "",
                    }));
                  }}
                >
                  {esDomicilio ? (
                    <Truck
                      size={19}
                      color={
                        seleccionado
                          ? COLORES.primario
                          : COLORES.textoSecundario
                      }
                    />
                  ) : (
                    <ShoppingBag
                      size={19}
                      color={
                        seleccionado
                          ? COLORES.primario
                          : COLORES.textoSecundario
                      }
                    />
                  )}

                  <Text
                    style={[
                      styles.textoOpcion,
                      seleccionado && styles.textoActivo,
                    ]}
                  >
                    {esDomicilio ? "A domicilio" : "Para recoger"}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {errores.tipo ? (
            <Text style={styles.error}>{errores.tipo}</Text>
          ) : null}

          {/* DESCRIPCIÓN */}
          <CampoFormulario
            etiqueta="¿Qué vas a pedir? *"
            placeholder="Describe tu pedido..."
            value={descripcion}
            onChangeText={(texto) => {
              setDescripcion(texto);
              setErrores((anterior) => ({
                ...anterior,
                descripcion: "",
              }));
            }}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            error={errores.descripcion}
          />

          {/* INFORMACIÓN */}
          <View style={styles.aviso}>
            <Info size={19} color={COLORES.primario} />

            <Text style={styles.textoAviso}>
              El estado del pedido lo gestiona la pollería.
            </Text>
          </View>

          {/* ERROR AL GUARDAR */}
          {errorGuardado ? (
            <Text style={styles.error}>{errorGuardado}</Text>
          ) : null}

          {/* GUARDAR */}
          <Pressable
            disabled={guardando}
            style={({ pressed }) => [
              styles.botonGuardar,
              guardando && { opacity: 0.6 },
              pressed && !guardando && { opacity: 0.85 },
            ]}
            onPress={guardarCambios}
          >
            <Save size={20} color={COLORES.textoBlanco} />

            <Text style={styles.textoGuardar}>
              {guardando ? "Guardando..." : "Guardar cambios"}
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
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 45,
  },

  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },

  botonVolver: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    alignItems: "center",
    justifyContent: "center",
  },

  textoEncabezado: {
    color: COLORES.texto,
    fontSize: 15,
    fontWeight: "bold",
  },

  textoVolver: {
    color: COLORES.primario,
    marginTop: 20,
  },

  titulo: {
    color: COLORES.texto,
    fontSize: 29,
    fontWeight: "bold",
    marginBottom: 8,
  },

  subtitulo: {
    color: COLORES.textoSecundario,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 28,
  },

  tarjeta: {
    backgroundColor: COLORES.tarjeta,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORES.borde,
    padding: 20,
    elevation: 2,
  },

  tituloFormulario: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 25,
  },

  textoTituloFormulario: {
    color: COLORES.texto,
    fontSize: 17,
    fontWeight: "bold",
  },

  etiqueta: {
    color: COLORES.texto,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 11,
  },

  contenedorModalidades: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 15,
  },

  opcionModalidad: {
    flex: 1,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderWidth: 1,
    borderColor: COLORES.borde,
    backgroundColor: COLORES.tarjeta,
    borderRadius: 13,
    padding: 8,
  },

  opcionActiva: {
    backgroundColor: "#FFF1EE",
    borderColor: COLORES.primario,
  },

  textoOpcion: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORES.textoSecundario,
    textAlign: "center",
    flexShrink: 1,
  },

  textoActivo: {
    color: COLORES.primario,
    fontWeight: "bold",
  },

  error: {
    color: COLORES.error,
    fontSize: 12,
    marginBottom: 12,
  },

  aviso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORES.fondo,
    borderRadius: 13,
    padding: 15,
    marginTop: 5,
    marginBottom: 22,
  },

  textoAviso: {
    color: COLORES.textoSecundario,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },

  botonGuardar: {
    backgroundColor: COLORES.primario,
    borderRadius: 14,
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  textoGuardar: {
    color: COLORES.textoBlanco,
    fontWeight: "bold",
    fontSize: 15,
  },
});
