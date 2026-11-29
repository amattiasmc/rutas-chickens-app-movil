import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";

import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  CalendarDays,
  ChevronLeft,
  CircleCheck,
  Clock3,
  Flame,
  Pencil,
  Phone,
  ShoppingBag,
  Trash2,
  Truck,
  UserRound,
} from "lucide-react-native";

import { usePedidos, type EstadoPedido } from "../context/PedidosContext";

import { COLORES } from "../constants/colores";

const ESTADOS: Record<
  EstadoPedido,
  { etiqueta: string; fondo: string; color: string }
> = {
  PENDIENTE: {
    etiqueta: "Pendiente",
    fondo: COLORES.pendiente,
    color: COLORES.textoPendiente,
  },
  EN_PROCESO: {
    etiqueta: "En proceso",
    fondo: COLORES.enProceso,
    color: COLORES.textoEnProceso,
  },
  FINALIZADO: {
    etiqueta: "Finalizado",
    fondo: COLORES.finalizado,
    color: COLORES.textoFinalizado,
  },
};

export default function DetallePedido() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { pedidos, eliminarPedido } = usePedidos();

  const pedido = pedidos.find((item) => item.id === id);

  const [eliminando, setEliminando] = useState(false);

  const [errorEliminacion, setErrorEliminacion] = useState("");

  // Eliminar el pedido de SQLite
  const ejecutarEliminacion = async () => {
    if (!pedido || eliminando) return;

    setEliminando(true);
    setErrorEliminacion("");

    try {
      await eliminarPedido(pedido.id);

      // Navegar solo después de eliminar correctamente
      router.replace("/mis-pedidos");
    } catch (error) {
      console.error("Error al eliminar el pedido:", error);

      setErrorEliminacion(
        "No se pudo eliminar el pedido. Inténtalo nuevamente.",
      );
    } finally {
      setEliminando(false);
    }
  };

  // Solicitar confirmación antes de eliminar
  const confirmarEliminacion = () => {
    if (!pedido || eliminando) return;

    const mensaje =
      "¿Estás seguro de que deseas eliminar este pedido? Esta acción no se puede deshacer.";

    // Confirmación en navegador
    if (Platform.OS === "web") {
      const confirmado = window.confirm(mensaje);

      if (confirmado) {
        void ejecutarEliminacion();
      }

      return;
    }

    // Confirmación en Android e iOS
    Alert.alert("Eliminar pedido", mensaje, [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          void ejecutarEliminacion();
        },
      },
    ]);
  };

  if (!pedido) {
    return (
      <View style={styles.pantalla}>
        <View style={styles.contenido}>
          <Text style={styles.titulo}>Pedido no encontrado</Text>

          <Pressable onPress={() => router.back()}>
            <Text style={styles.volverTexto}>← Volver</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const estado = ESTADOS[pedido.estado];

  const esDomicilio = pedido.tipo === "Pedido a domicilio";

  const codigo = `RC-${pedido.id.slice(-6).toUpperCase()}`;

  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenido}
    >
      <View style={styles.encabezado}>
        <Pressable style={styles.botonVolver} onPress={() => router.back()}>
          <ChevronLeft size={22} color={COLORES.primario} />
        </Pressable>
      </View>

      <Text style={styles.titulo}>Detalle del pedido</Text>

      <Text style={styles.subtitulo}>
        Consulta la información y el estado de tu pedido.
      </Text>

      <View style={styles.tarjeta}>
        <View style={styles.filaPrincipal}>
          <Text style={styles.codigo}>{codigo}</Text>

          <View style={[styles.chipEstado, { backgroundColor: estado.fondo }]}>
            {pedido.estado === "PENDIENTE" ? (
              <Clock3 size={16} color={estado.color} />
            ) : pedido.estado === "EN_PROCESO" ? (
              <Flame size={16} color={estado.color} />
            ) : (
              <CircleCheck size={16} color={estado.color} />
            )}

            <Text style={[styles.textoEstado, { color: estado.color }]}>
              {estado.etiqueta}
            </Text>
          </View>
        </View>

        <View style={styles.encabezadoPedido}>
          <View style={styles.iconoPedido}>
            {esDomicilio ? (
              <Truck size={25} color={COLORES.primario} />
            ) : (
              <ShoppingBag size={25} color={COLORES.primario} />
            )}
          </View>

          <View style={styles.informacionPedido}>
            <Text style={styles.tipoPedido}>{pedido.tipo}</Text>

            <Text style={styles.descripcionTipo}>
              {esDomicilio ? "Entrega a domicilio" : "Recojo en tienda"}
            </Text>
          </View>
        </View>

        <View style={styles.separador} />

        <Text style={styles.tituloSeccion}>Datos del cliente</Text>

        <View style={styles.filaDato}>
          <UserRound size={19} color={COLORES.primario} />

          <View style={styles.informacionDato}>
            <Text style={styles.etiqueta}>Nombre completo</Text>

            <Text style={styles.valor}>{pedido.nombre}</Text>
          </View>
        </View>

        <View style={styles.filaDato}>
          <Phone size={19} color={COLORES.primario} />

          <View style={styles.informacionDato}>
            <Text style={styles.etiqueta}>Teléfono</Text>

            <Text style={styles.valor}>{pedido.telefono}</Text>
          </View>
        </View>

        <View style={styles.separador} />

        <Text style={styles.tituloSeccion}>¿Qué pediste?</Text>

        <View style={styles.cajaDescripcion}>
          <Text style={styles.descripcion}>{pedido.descripcion}</Text>
        </View>

        <View style={styles.filaDato}>
          <CalendarDays size={19} color={COLORES.primario} />

          <View style={styles.informacionDato}>
            <Text style={styles.etiqueta}>Fecha de registro</Text>

            <Text style={styles.valor}>
              {new Date(pedido.fecha).toLocaleString("es-PE")}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        style={styles.botonEditar}
        onPress={() =>
          router.push({
            pathname: "/editar-pedido",
            params: { id: pedido.id },
          })
        }
      >
        <Pencil size={19} color={COLORES.textoBlanco} />

        <Text style={styles.textoEditar}>Editar pedido</Text>
      </Pressable>

      {/* ERROR AL ELIMINAR */}
      {errorEliminacion ? (
        <Text style={styles.errorEliminacion}>{errorEliminacion}</Text>
      ) : null}

      {/* BOTÓN ELIMINAR */}
      <Pressable
        disabled={eliminando}
        style={[styles.botonEliminar, eliminando && { opacity: 0.6 }]}
        onPress={confirmarEliminacion}
      >
        <Trash2 size={19} color={COLORES.error} />

        <Text style={styles.textoEliminar}>
          {eliminando ? "Eliminando..." : "Eliminar pedido"}
        </Text>
      </Pressable>
    </ScrollView>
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

  volverTexto: {
    color: COLORES.primario,
    marginTop: 20,
    fontSize: 15,
  },

  titulo: {
    fontSize: 29,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 8,
  },

  subtitulo: {
    fontSize: 14,
    color: COLORES.textoSecundario,
    lineHeight: 21,
    marginBottom: 28,
  },

  tarjeta: {
    backgroundColor: COLORES.tarjeta,
    borderRadius: 23,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORES.borde,
    elevation: 2,
  },

  filaPrincipal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 23,
  },

  codigo: {
    fontSize: 12,
    color: COLORES.textoSecundario,
    fontWeight: "bold",
  },

  chipEstado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
  },

  textoEstado: {
    fontSize: 11,
    fontWeight: "bold",
  },

  encabezadoPedido: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconoPedido: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: COLORES.fondoSuave,
    alignItems: "center",
    justifyContent: "center",
  },

  informacionPedido: {
    flex: 1,
  },

  tipoPedido: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 5,
  },

  descripcionTipo: {
    fontSize: 12,
    color: COLORES.textoSecundario,
  },

  separador: {
    height: 1,
    backgroundColor: COLORES.borde,
    marginVertical: 23,
  },

  tituloSeccion: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 18,
  },

  filaDato: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginBottom: 20,
  },

  informacionDato: {
    flex: 1,
  },

  etiqueta: {
    fontSize: 12,
    color: COLORES.textoSecundario,
    marginBottom: 5,
  },

  valor: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORES.texto,
  },

  cajaDescripcion: {
    backgroundColor: COLORES.fondo,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 13,
    padding: 15,
    marginBottom: 25,
  },

  descripcion: {
    color: COLORES.textoSecundario,
    fontSize: 14,
    lineHeight: 22,
  },

  botonEditar: {
    backgroundColor: COLORES.primario,
    borderRadius: 14,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 24,
  },

  textoEditar: {
    color: COLORES.textoBlanco,
    fontSize: 15,
    fontWeight: "bold",
  },

  botonEliminar: {
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.error,
    borderRadius: 14,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 12,
  },

  textoEliminar: {
    color: COLORES.error,
    fontSize: 15,
    fontWeight: "bold",
  },
  errorEliminacion: {
    color: COLORES.error,
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 5,
  },
});
