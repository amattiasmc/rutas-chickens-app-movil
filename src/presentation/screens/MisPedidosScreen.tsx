import { useRouter } from "expo-router";
import { useEffect, useState } from "react";

import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Flame,
  Plus,
  Search,
  SearchX,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react-native";

import { usePedidos, type EstadoPedido } from "../context/PedidosContext";

import { COLORES } from "../constants/colores";

// Tipos de filtros
type FiltroEstado = "TODOS" | EstadoPedido;

const FILTROS: {
  valor: FiltroEstado;
  etiqueta: string;
}[] = [
  { valor: "TODOS", etiqueta: "Todos" },
  { valor: "PENDIENTE", etiqueta: "Pendientes" },
  { valor: "EN_PROCESO", etiqueta: "En proceso" },
  { valor: "FINALIZADO", etiqueta: "Finalizados" },
];

// Información visual de los estados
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

export default function MisPedidos() {
  const router = useRouter();
  const { pedidos } = usePedidos();

  // Buscador
  const [busqueda, setBusqueda] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");

  // Filtro de estado
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("TODOS");

  // Aplicar la búsqueda después de 250 ms
  useEffect(() => {
    const temporizador = setTimeout(() => {
      setBusquedaAplicada(busqueda.trim().toLowerCase());
    }, 250);

    return () => clearTimeout(temporizador);
  }, [busqueda]);

  // Filtrar pedidos sin modificar el arreglo original
  const pedidosFiltrados = pedidos.filter((pedido) => {
    const coincideBusqueda = [
      pedido.nombre,
      pedido.telefono,
      pedido.tipo,
      pedido.descripcion,
      pedido.id,
    ].some((campo) => campo.toLowerCase().includes(busquedaAplicada));

    const coincideEstado =
      filtroEstado === "TODOS" || pedido.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  const limpiarFiltros = () => {
    setBusqueda("");
    setBusquedaAplicada("");
    setFiltroEstado("TODOS");
  };

  return (
    <View style={styles.pantalla}>
      <FlatList
        data={pedidosFiltrados}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.contenido}
        ListHeaderComponent={
          <View>
            {/* ENCABEZADO */}
            <View style={styles.encabezado}>
              <Pressable
                style={styles.botonVolver}
                onPress={() => router.back()}
              >
                <ChevronLeft size={22} color={COLORES.primario} />
              </Pressable>

              <Text style={styles.textoEncabezado}>Mis pedidos</Text>
            </View>

            {/* TÍTULO */}
            <Text style={styles.titulo}>Mis pedidos</Text>

            <Text style={styles.subtitulo}>
              Revisa tus pedidos y sigue su estado.
            </Text>

            {/* BUSCADOR */}
            <View style={styles.buscador}>
              <Search size={20} color={COLORES.textoSecundario} />

              <TextInput
                style={styles.inputBusqueda}
                placeholder="Busca por cliente, teléfono o pedido..."
                placeholderTextColor="#A99C91"
                value={busqueda}
                onChangeText={setBusqueda}
                autoCorrect={false}
              />

              {busqueda.length > 0 && (
                <Pressable
                  onPress={() => setBusqueda("")}
                  accessibilityLabel="Limpiar búsqueda"
                >
                  <X size={18} color={COLORES.textoSecundario} />
                </Pressable>
              )}
            </View>

            {/* FILTROS */}
            <View style={styles.filtros}>
              {FILTROS.map((filtro) => {
                const activo = filtroEstado === filtro.valor;

                return (
                  <Pressable
                    key={filtro.valor}
                    style={[styles.filtro, activo && styles.filtroActivo]}
                    onPress={() => setFiltroEstado(filtro.valor)}
                  >
                    <Text
                      style={[
                        styles.textoFiltro,
                        activo && styles.textoFiltroActivo,
                      ]}
                    >
                      {filtro.etiqueta}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* CONTADOR Y NUEVO PEDIDO */}
            <View style={styles.filaContador}>
              <Text style={styles.contador}>
                {pedidosFiltrados.length} de {pedidos.length} pedidos
              </Text>

              <Pressable
                style={styles.botonNuevo}
                onPress={() => router.push("/pedido")}
              >
                <Plus size={17} color={COLORES.primario} />

                <Text style={styles.textoNuevo}>Nuevo</Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const estado = ESTADOS[item.estado];

          const esDomicilio = item.tipo === "Pedido a domicilio";

          // Código visual abreviado
          const codigo = `RC-${item.id.slice(-6).toUpperCase()}`;

          return (
            <View style={styles.tarjeta}>
              {/* TIPO Y ESTADO */}
              <View style={styles.filaPrincipal}>
                <View style={styles.informacionPrincipal}>
                  <Text style={styles.codigo}>{codigo}</Text>

                  <Text style={styles.tipo}>{item.tipo}</Text>
                </View>

                <View
                  style={[styles.chipEstado, { backgroundColor: estado.fondo }]}
                >
                  {item.estado === "PENDIENTE" ? (
                    <Clock3 size={16} color={estado.color} />
                  ) : item.estado === "EN_PROCESO" ? (
                    <Flame size={16} color={estado.color} />
                  ) : (
                    <CircleCheck size={16} color={estado.color} />
                  )}

                  <Text style={[styles.textoEstado, { color: estado.color }]}>
                    {estado.etiqueta}
                  </Text>
                </View>
              </View>

              {/* CLIENTE Y FECHA */}
              <View style={styles.filaDatos}>
                <UserRound size={15} color={COLORES.textoSecundario} />

                <Text style={styles.dato} numberOfLines={1}>
                  {item.nombre}
                </Text>

                <Clock3 size={15} color={COLORES.textoSecundario} />

                <Text style={styles.dato}>
                  {new Date(item.fecha).toLocaleDateString("es-PE")}
                </Text>
              </View>

              {/* DESCRIPCIÓN */}
              <View style={styles.cajaDescripcion}>
                <Text style={styles.descripcion} numberOfLines={3}>
                  {item.descripcion}
                </Text>
              </View>

              <View style={styles.separador} />

              {/* PIE DE TARJETA */}
              <View style={styles.pieTarjeta}>
                <Text style={styles.modalidad}>
                  {esDomicilio ? "Entrega a domicilio" : "Recojo en tienda"}
                </Text>

                <Pressable
                  style={styles.botonDetalle}
                  onPress={() =>
                    router.push({
                      pathname: "/detalle-pedido",
                      params: { id: item.id },
                    })
                  }
                >
                  <Text style={styles.textoDetalle}>Ver detalle</Text>

                  <ChevronRight size={17} color={COLORES.primario} />
                </Pressable>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.contenedorVacio}>
            {pedidos.length === 0 ? (
              <ShoppingBag size={43} color={COLORES.dorado} />
            ) : (
              <SearchX size={43} color={COLORES.dorado} />
            )}

            <Text style={styles.tituloVacio}>
              {pedidos.length === 0
                ? "Aún no tienes pedidos"
                : "No encontramos pedidos"}
            </Text>

            <Text style={styles.descripcionVacio}>
              {pedidos.length === 0
                ? "¡Realiza tu primer pedido en Ruta's Chickens!"
                : "Prueba con otra búsqueda o cambia los filtros."}
            </Text>

            <Pressable
              style={styles.botonVacio}
              onPress={() => {
                if (pedidos.length === 0) {
                  router.push("/pedido");
                } else {
                  limpiarFiltros();
                }
              }}
            >
              <Text style={styles.textoBotonVacio}>
                {pedidos.length === 0 ? "Hacer pedido" : "Limpiar filtros"}
              </Text>
            </Pressable>
          </View>
        }
      />
    </View>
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
    paddingBottom: 50,
    flexGrow: 1,
  },

  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 34,
  },

  botonVolver: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    justifyContent: "center",
    alignItems: "center",
  },

  textoEncabezado: {
    color: COLORES.texto,
    fontSize: 15,
    fontWeight: "bold",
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
    marginBottom: 28,
  },

  buscador: {
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    minHeight: 52,
    marginBottom: 20,
  },

  inputBusqueda: {
    flex: 1,
    fontSize: 13,
    color: COLORES.texto,
    paddingVertical: 12,
  },

  filtros: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 25,
  },

  filtro: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 25,
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
  },

  filtroActivo: {
    backgroundColor: COLORES.primario,
    borderColor: COLORES.primario,
  },

  textoFiltro: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORES.textoSecundario,
  },

  textoFiltroActivo: {
    color: COLORES.textoBlanco,
  },

  filaContador: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  contador: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORES.texto,
  },

  botonNuevo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingVertical: 6,
  },

  textoNuevo: {
    fontSize: 13,
    fontWeight: "bold",
    color: COLORES.primario,
  },

  tarjeta: {
    backgroundColor: COLORES.tarjeta,
    borderRadius: 23,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORES.borde,
    elevation: 2,
  },

  filaPrincipal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 16,
  },

  informacionPrincipal: {
    flex: 1,
  },

  codigo: {
    color: COLORES.textoSecundario,
    fontSize: 11,
    fontWeight: "bold",
    marginBottom: 7,
  },

  tipo: {
    color: COLORES.texto,
    fontSize: 15,
    fontWeight: "bold",
  },

  chipEstado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  textoEstado: {
    fontSize: 11,
    fontWeight: "bold",
  },

  filaDatos: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 15,
  },

  dato: {
    color: COLORES.textoSecundario,
    fontSize: 12,
    marginRight: 5,
  },

  cajaDescripcion: {
    backgroundColor: COLORES.fondo,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },

  descripcion: {
    color: COLORES.textoSecundario,
    fontSize: 13,
    lineHeight: 20,
  },

  separador: {
    height: 1,
    backgroundColor: COLORES.borde,
    marginBottom: 15,
  },

  pieTarjeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  modalidad: {
    flex: 1,
    color: COLORES.textoSecundario,
    fontSize: 11,
  },

  botonDetalle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: COLORES.fondoSuave,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },

  textoDetalle: {
    color: COLORES.primario,
    fontSize: 12,
    fontWeight: "bold",
  },

  contenedorVacio: {
    alignItems: "center",
    marginTop: 65,
    paddingHorizontal: 15,
  },

  tituloVacio: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORES.texto,
    marginTop: 16,
    marginBottom: 8,
  },

  descripcionVacio: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    color: COLORES.textoSecundario,
    marginBottom: 20,
  },

  botonVacio: {
    backgroundColor: COLORES.primario,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 12,
  },

  textoBotonVacio: {
    color: COLORES.textoBlanco,
    fontWeight: "bold",
    fontSize: 13,
  },
});
