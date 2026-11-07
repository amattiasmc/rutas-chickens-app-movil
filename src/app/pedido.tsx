import { useState } from "react";
import { useRouter } from "expo-router";

import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";

import {
  ChevronLeft,
  Drumstick,
  UserRound,
  Truck,
  ShoppingBag,
} from "lucide-react-native";

import CampoFormulario from "../components/CampoFormulario";
import { COLORES } from "../constants/colores";
import { usePedidos } from "../context/PedidosContext";
import { useUsuarios } from "../context/UsuariosContext";

const modalidades = ["Pedido a domicilio", "Pedido para recoger"];

export default function NuevoPedido() {
  const router = useRouter();

  const { agregarPedido } = usePedidos();
  const { usuarioActual } = useUsuarios();

  // Datos del formulario
  const [nombre, setNombre] = useState(usuarioActual?.nombre ?? "");

  const [telefono, setTelefono] = useState(usuarioActual?.telefono ?? "");

  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");

  // Errores visibles
  const [errores, setErrores] = useState({
    nombre: "",
    telefono: "",
    tipo: "",
    descripcion: "",
  });

  const registrarPedido = () => {
    const nuevosErrores = {
      nombre: nombre.trim() ? "" : "El nombre es obligatorio.",

      telefono: !telefono.trim()
        ? "El teléfono es obligatorio."
        : !/^[0-9]{9}$/.test(telefono.trim())
          ? "Ingresa un teléfono de 9 dígitos."
          : "",

      tipo: tipo ? "" : "Selecciona una modalidad de pedido.",

      descripcion: descripcion.trim() ? "" : "Describe qué deseas pedir.",
    };

    setErrores(nuevosErrores);

    const hayErrores = Object.values(nuevosErrores).some(
      (error) => error !== "",
    );

    if (hayErrores) return;

    // Guardar el pedido en Context API
    agregarPedido({
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      tipo,
      descripcion: descripcion.trim(),
    });

    Alert.alert(
      "¡Pedido registrado! 🍗",
      "Tu pedido quedó registrado correctamente.",
      [
        {
          text: "Ver mis pedidos",
          onPress: () => router.replace("/mis-pedidos"),
        },
        {
          text: "Aceptar",
          onPress: () => router.back(),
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
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
      >
        {/* NAVEGACIÓN */}
        <View style={styles.encabezado}>
          <Pressable style={styles.botonVolver} onPress={() => router.back()}>
            <ChevronLeft size={22} color={COLORES.primario} />
          </Pressable>

          <Text style={styles.textoEncabezado}>Nuevo pedido</Text>
        </View>

        {/* TÍTULO */}
        <Text style={styles.titulo}>Nuevo pedido</Text>

        <View style={styles.subtituloContenedor}>
          <Text style={styles.subtitulo}>
            Un buen momento para disfrutar algo delicioso.
          </Text>
        </View>

        {/* FORMULARIO */}
        <View style={styles.tarjeta}>
          <View style={styles.tituloFormulario}>
            <UserRound size={21} color={COLORES.primario} />

            <Text style={styles.textoTituloFormulario}>Datos del pedido</Text>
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
            placeholder="Ej. Un pollo a la brasa con papas, ensalada y dos cremas..."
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

          <Text style={styles.ayuda}>
            Describe tu pedido y cualquier indicación especial.
          </Text>

          {/* BOTÓN REGISTRAR */}
          <Pressable
            style={({ pressed }) => [
              styles.botonConfirmar,
              pressed && { opacity: 0.85 },
            ]}
            onPress={registrarPedido}
          >
            <ShoppingBag size={20} color={COLORES.textoBlanco} />

            <Text style={styles.textoConfirmar}>Confirmar pedido</Text>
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
    marginBottom: 35,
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
    fontSize: 15,
    fontWeight: "bold",
    color: COLORES.texto,
  },

  titulo: {
    fontSize: 29,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 8,
  },

  subtituloContenedor: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 28,
  },

  subtitulo: {
    color: COLORES.textoSecundario,
    fontSize: 14,
    lineHeight: 21,
    flexShrink: 1,
  },

  tarjeta: {
    backgroundColor: COLORES.tarjeta,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORES.borde,
    elevation: 2,
  },

  tituloFormulario: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 25,
  },

  textoTituloFormulario: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORES.texto,
  },

  etiqueta: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORES.texto,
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
    borderRadius: 20,
    padding: 8,
  },

  opcionActiva: {
    borderColor: COLORES.primario,
    backgroundColor: "#FFF1EE",
  },

  textoOpcion: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORES.textoSecundario,
    flexShrink: 1,
    textAlign: "center",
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

  ayuda: {
    fontSize: 12,
    color: COLORES.textoSecundario,
    lineHeight: 19,
    marginBottom: 22,
  },

  botonConfirmar: {
    backgroundColor: COLORES.primario,
    paddingVertical: 17,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    elevation: 2,
  },

  textoConfirmar: {
    color: COLORES.textoBlanco,
    fontSize: 15,
    fontWeight: "bold",
  },
});
