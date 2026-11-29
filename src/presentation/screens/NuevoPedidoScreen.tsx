import { useRouter } from "expo-router";
import { useState } from "react";

import type { ImageSourcePropType } from "react-native";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  UserRound,
} from "lucide-react-native";

import type { Producto } from "../../domain/models/Producto";
import CampoFormulario from "../components/CampoFormulario";
import CatalogoProductos from "../components/CatalogoProductos";
import { COLORES } from "../constants/colores";
import { usePedidos } from "../context/PedidosContext";
import { useUsuarios } from "../context/UsuariosContext";

const modalidades = ["Pedido a domicilio", "Pedido para recoger"];

// Fotografías locales; los datos y precios siguen viniendo de Firebase REST.
const IMAGENES_PRODUCTOS: Record<string, ImageSourcePropType> = {
  "pollo-entero": require("../../../assets/images/products/pollo-entero.png"),
  "medio-pollo": require("../../../assets/images/products/medio-pollo.png"),
  "cuarto-pollo": require("../../../assets/images/products/cuarto-pollo.png"),
  "mostro-cuarto": require("../../../assets/images/products/mostro-cuarto.png"),
  "mostrito-octavo": require("../../../assets/images/products/mostrito-octavo.png"),
  salchipapa: require("../../../assets/images/products/salchipapa.png"),
};

export default function NuevoPedido() {
  const router = useRouter();

  const { agregarPedido } = usePedidos();
  const { usuarioActual } = useUsuarios();

  // Datos del formulario
  const [nombre, setNombre] = useState(usuarioActual?.nombre ?? "");

  const [telefono, setTelefono] = useState(usuarioActual?.telefono ?? "");

  const [tipo, setTipo] = useState("");
  const [productoSeleccionado, setProductoSeleccionado] =
    useState<Producto | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [indicaciones, setIndicaciones] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState("");

  // Errores visibles
  const [errores, setErrores] = useState({
    nombre: "",
    telefono: "",
    tipo: "",
    descripcion: "",
  });

  const precioTotal = productoSeleccionado
    ? productoSeleccionado.precio * cantidad
    : 0;

  const imagenResumen = productoSeleccionado
    ? (IMAGENES_PRODUCTOS[productoSeleccionado.id] ??
      (productoSeleccionado.imagenUrl
        ? { uri: productoSeleccionado.imagenUrl }
        : null))
    : null;

  // La descripción sigue siendo un resumen legible para las pantallas actuales.
  // Producto, cantidad y precio se guardan también en columnas SQLite independientes.
  const descripcionPedido = productoSeleccionado
    ? `${cantidad} x ${productoSeleccionado.nombre} (S/ ${productoSeleccionado.precio.toFixed(2)} c/u). Total: S/ ${precioTotal.toFixed(2)}${indicaciones.trim() ? `. Indicaciones: ${indicaciones.trim()}` : ""}`
    : "";

  const registrarPedido = async () => {
    if (guardando) return;

    const nuevosErrores = {
      nombre: nombre.trim() ? "" : "El nombre es obligatorio.",

      telefono: !telefono.trim()
        ? "El teléfono es obligatorio."
        : !/^[0-9]{9}$/.test(telefono.trim())
          ? "Ingresa un teléfono de 9 dígitos."
          : "",

      tipo: tipo ? "" : "Selecciona una modalidad de pedido.",

      descripcion: productoSeleccionado
        ? ""
        : "Selecciona un producto del menú.",
    };

    setErrores(nuevosErrores);
    setErrorGuardado("");

    if (Object.values(nuevosErrores).some(Boolean)) {
      return;
    }

    setGuardando(true);

    try {
      // Esperar hasta que SQLite guarde el pedido
      await agregarPedido({
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        tipo,
        descripcion: descripcionPedido,
        producto: productoSeleccionado!.nombre,
        cantidad,
        precio: productoSeleccionado!.precio,
      });

      // En navegador, Alert.alert no funciona igual que en Android
      if (Platform.OS === "web") {
        window.alert("¡Pedido registrado correctamente!");
        router.replace("/mis-pedidos");
        return;
      }

      Alert.alert(
        "¡Pedido registrado!",
        "Tu pedido quedó guardado correctamente.",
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
    } catch (error) {
      console.error("Error al guardar el pedido:", error);

      setErrorGuardado("No se pudo guardar el pedido. Inténtalo nuevamente.");
    } finally {
      setGuardando(false);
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
        {/* El catálogo ya muestra «Nuestro menú», sin cabecera ni flecha duplicadas. */}
        {/* CATÁLOGO REST */}

        <CatalogoProductos
          seleccionadoId={productoSeleccionado?.id}
          onSeleccionar={(producto) => {
            // Pulsar el mismo producto lo deselecciona.
            if (productoSeleccionado?.id === producto.id) {
              setProductoSeleccionado(null);
              setCantidad(1);
              return;
            }

            setProductoSeleccionado(producto);
            setCantidad(1);

            setErrores((anterior) => ({
              ...anterior,
              descripcion: "",
            }));
          }}
        />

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

          {/* RESUMEN DEL PEDIDO */}
          <Text style={styles.etiqueta}>Tu pedido *</Text>

          {productoSeleccionado ? (
            <View style={styles.resumenPedido}>
              <View style={styles.resumenPrincipal}>
                {imagenResumen ? (
                  <Image
                    source={imagenResumen}
                    style={styles.imagenResumen}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.imagenResumenVacia}>
                    <ShoppingBag size={25} color={COLORES.primario} />
                  </View>
                )}
                <View style={styles.informacionResumen}>
                  <Text style={styles.nombreProducto} numberOfLines={2}>
                    {productoSeleccionado.nombre}
                  </Text>
                  <Text style={styles.precioUnitario}>
                    Precio unitario: S/ {productoSeleccionado.precio.toFixed(2)}
                  </Text>
                </View>
              </View>

              <View style={styles.separadorResumen} />

              <View style={styles.filaCantidad}>
                <Text style={styles.textoCantidad}>Cantidad</Text>
                <View style={styles.controlesCantidad}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Disminuir cantidad"
                    disabled={cantidad <= 1}
                    style={[
                      styles.botonCantidad,
                      cantidad <= 1 && styles.botonDeshabilitado,
                    ]}
                    onPress={() =>
                      setCantidad((actual) => Math.max(1, actual - 1))
                    }
                  >
                    <Minus size={17} color={COLORES.primario} />
                  </Pressable>
                  <Text style={styles.numeroCantidad}>{cantidad}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Aumentar cantidad"
                    disabled={cantidad >= 99}
                    style={[
                      styles.botonCantidad,
                      cantidad >= 99 && styles.botonDeshabilitado,
                    ]}
                    onPress={() =>
                      setCantidad((actual) => Math.min(99, actual + 1))
                    }
                  >
                    <Plus size={17} color={COLORES.primario} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.filaTotal}>
                <Text style={styles.etiquetaTotal}>Total del pedido</Text>
                <Text style={styles.precioTotal}>
                  S/ {precioTotal.toFixed(2)}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.resumenVacio}>
              <ShoppingBag size={24} color={COLORES.textoSecundario} />
              <Text style={styles.textoResumenVacio}>
                Selecciona un producto del menú para ver tu pedido.
              </Text>
            </View>
          )}

          {errores.descripcion ? (
            <Text style={styles.error}>{errores.descripcion}</Text>
          ) : null}

          <CampoFormulario
            etiqueta="Indicaciones adicionales (opcional)"
            placeholder="Ej. Sin ensalada, con más cremas..."
            value={indicaciones}
            onChangeText={setIndicaciones}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />

          <Text style={styles.ayuda}>
            Puedes dejar las indicaciones en blanco.
          </Text>

          {/* ERROR AL GUARDAR */}
          {errorGuardado ? (
            <Text style={styles.error}>{errorGuardado}</Text>
          ) : null}

          {/* BOTÓN REGISTRAR */}
          <Pressable
            disabled={guardando}
            style={({ pressed }) => [
              styles.botonConfirmar,
              guardando && { opacity: 0.6 },
              pressed && !guardando && { opacity: 0.85 },
            ]}
            onPress={registrarPedido}
          >
            <ShoppingBag size={20} color={COLORES.textoBlanco} />

            <Text style={styles.textoConfirmar}>
              {guardando ? "Guardando..." : "Confirmar pedido"}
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
    paddingTop: 42,
    paddingBottom: 50,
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

  resumenPedido: {
    backgroundColor: COLORES.fondo,
    borderColor: COLORES.borde,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
  },

  resumenPrincipal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  imagenResumen: {
    width: 78,
    height: 78,
    borderRadius: 12,
  },

  imagenResumenVacia: {
    width: 78,
    height: 78,
    borderRadius: 12,
    backgroundColor: COLORES.tarjeta,
    justifyContent: "center",
    alignItems: "center",
  },

  informacionResumen: {
    flex: 1,
    gap: 6,
  },

  nombreProducto: {
    color: COLORES.texto,
    fontSize: 15,
    fontWeight: "bold",
  },

  precioUnitario: {
    fontSize: 12,
    color: COLORES.textoSecundario,
  },

  separadorResumen: {
    height: 1,
    backgroundColor: COLORES.borde,
    marginVertical: 14,
  },

  filaCantidad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  textoCantidad: {
    color: COLORES.texto,
    fontSize: 14,
    fontWeight: "600",
  },

  controlesCantidad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  botonCantidad: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    alignItems: "center",
    justifyContent: "center",
  },

  botonDeshabilitado: {
    opacity: 0.4,
  },

  numeroCantidad: {
    color: COLORES.texto,
    fontSize: 16,
    fontWeight: "bold",
    minWidth: 20,
    textAlign: "center",
  },

  filaTotal: {
    borderTopWidth: 1,
    borderTopColor: COLORES.borde,
    paddingTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  etiquetaTotal: {
    color: COLORES.texto,
    fontWeight: "bold",
    fontSize: 14,
  },

  precioTotal: {
    color: COLORES.primario,
    fontSize: 19,
    fontWeight: "bold",
  },

  resumenVacio: {
    minHeight: 94,
    backgroundColor: COLORES.fondo,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORES.borde,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    gap: 8,
    marginBottom: 18,
  },

  textoResumenVacio: {
    color: COLORES.textoSecundario,
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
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
