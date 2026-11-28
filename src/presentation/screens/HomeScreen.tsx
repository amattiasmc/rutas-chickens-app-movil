import { useRouter } from "expo-router";

import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ChevronRight, ClipboardList, ShoppingBag } from "lucide-react-native";

import BrandLogo from "../components/BrandLogo";
import { COLORES } from "../constants/colores";
import { usePedidos } from "../context/PedidosContext";
import { useUsuarios } from "../context/UsuariosContext";

export default function Home() {
  const router = useRouter();

  const { usuarioActual, cerrarSesion } = useUsuarios();
  const { pedidos } = usePedidos();

  // Mostrar el primer nombre del cliente
  const nombre = usuarioActual?.nombre?.trim().split(/\s+/)[0] || "cliente";

  const inicial = nombre.charAt(0).toUpperCase();

  // Mostrar como máximo los dos pedidos más recientes
  const pedidosRecientes = pedidos.slice(0, 2);

  const salir = () => {
    cerrarSesion();
    router.replace("/");
  };

  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenido}
    >
      {/* ENCABEZADO */}
      <View style={styles.encabezado}>
        <View style={styles.marca}>
          <BrandLogo variant="mascot" width={80} height={80} />
          <Text style={styles.nombreEmpresa}>RUTA'S CHICKENS</Text>
        </View>

        <View style={styles.avatar}>
          <Text style={styles.textoAvatar}>{inicial}</Text>
        </View>
      </View>

      {/* BIENVENIDA */}
      <Text style={styles.saludoPequeno}>¡Qué gusto verte por aquí!</Text>

      <Text style={styles.bienvenida}>¡Hola, {nombre}!</Text>

      <Text style={styles.subtitulo}>¿Qué se te antoja comer hoy?</Text>

      {/* BANNER PRINCIPAL */}
      <View style={styles.banner}>
        <View style={styles.decoracionBanner} />

        <View style={styles.contenidoBanner}>
          <Text style={styles.etiquetaBanner}>RECIÉN SALIDO DEL HORNO</Text>

          <Text style={styles.tituloBanner}>El sabor que te encanta.</Text>

          <Text style={styles.descripcionBanner}>
            Tu pollo a la brasa favorito, a un pedido de distancia.
          </Text>

          <Pressable
            style={styles.botonBanner}
            onPress={() => router.push("/pedido")}
          >
            <Text style={styles.textoBotonBanner}>Hacer pedido</Text>

            <ChevronRight size={17} color={COLORES.primario} />
          </Pressable>
        </View>

        <View style={styles.ilustracionBanner}></View>
      </View>

      {/* ACCESOS PRINCIPALES */}
      <Text style={styles.tituloSeccion}>¿Qué deseas hacer?</Text>

      <View style={styles.contenedorAcciones}>
        <Pressable
          style={styles.tarjetaAccion}
          onPress={() => router.push("/pedido")}
        >
          <View style={styles.iconoAccion}>
            <ShoppingBag size={24} color={COLORES.primario} />
          </View>

          <Text style={styles.tituloAccion}>Hacer pedido</Text>

          <Text style={styles.descripcionAccion}>
            Pide para recoger o a domicilio.
          </Text>
        </Pressable>

        <Pressable
          style={styles.tarjetaAccion}
          onPress={() => router.push("/mis-pedidos")}
        >
          <View style={styles.iconoAccion}>
            <ClipboardList size={24} color={COLORES.primario} />
          </View>

          <Text style={styles.tituloAccion}>Mis pedidos</Text>

          <Text style={styles.descripcionAccion}>
            Consulta su estado y detalles.
          </Text>
        </Pressable>
      </View>

      {/* PEDIDOS RECIENTES */}
      <View style={styles.encabezadoSeccion}>
        <Text style={styles.tituloSeccion}>Pedidos recientes</Text>

        <Pressable
          style={styles.verTodos}
          onPress={() => router.push("/mis-pedidos")}
        >
          <Text style={styles.textoVerTodos}>Ver todos</Text>

          <ChevronRight size={17} color={COLORES.primario} />
        </Pressable>
      </View>

      {pedidosRecientes.length === 0 ? (
        <View style={styles.sinPedidos}>
          <ShoppingBag size={30} color={COLORES.dorado} />

          <Text style={styles.textoSinPedidos}>
            Aún no hay pedidos registrados.
          </Text>

          <Text style={styles.subtextoSinPedidos}>
            ¡Anímate a realizar tu primer pedido!
          </Text>
        </View>
      ) : (
        pedidosRecientes.map((pedido) => (
          <Pressable
            key={pedido.id}
            style={styles.tarjetaPedido}
            onPress={() =>
              router.push({
                pathname: "/detalle-pedido",
                params: { id: pedido.id },
              })
            }
          >
            <View style={styles.informacionPedido}>
              <Text style={styles.tipoPedido}>{pedido.tipo}</Text>

              <Text style={styles.descripcionPedido} numberOfLines={2}>
                {pedido.descripcion}
              </Text>

              <Text style={styles.fechaPedido}>
                {new Date(pedido.fecha).toLocaleDateString("es-PE")}
              </Text>
            </View>

            <View style={styles.ladoPedido}>
              <View
                style={[
                  styles.estadoPedido,
                  pedido.estado === "PENDIENTE"
                    ? styles.pendiente
                    : pedido.estado === "EN_PROCESO"
                      ? styles.enProceso
                      : styles.finalizado,
                ]}
              >
                <Text
                  style={[
                    styles.textoEstado,
                    pedido.estado === "PENDIENTE"
                      ? styles.textoPendiente
                      : pedido.estado === "EN_PROCESO"
                        ? styles.textoEnProceso
                        : styles.textoFinalizado,
                  ]}
                >
                  {pedido.estado === "PENDIENTE"
                    ? "Pendiente"
                    : pedido.estado === "EN_PROCESO"
                      ? "En proceso"
                      : "Finalizado"}
                </Text>
              </View>

              <ChevronRight size={20} color={COLORES.primario} />
            </View>
          </Pressable>
        ))
      )}

      {/* CERRAR SESIÓN */}
      <Pressable style={styles.botonSalir} onPress={salir}>
        <Text style={styles.textoSalir}>Cerrar sesión</Text>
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
    justifyContent: "space-between",
    marginBottom: 32,
  },

  logo: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  nombreEmpresa: {
    color: COLORES.primario,
    fontSize: 15,
    fontWeight: "bold",
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FCE4D6",
    alignItems: "center",
    justifyContent: "center",
  },

  textoAvatar: {
    color: COLORES.primario,
    fontSize: 18,
    fontWeight: "bold",
  },

  saludoPequeno: {
    color: COLORES.textoSecundario,
    fontSize: 14,
    marginBottom: 8,
  },

  bienvenida: {
    color: COLORES.texto,
    fontSize: 29,
    fontWeight: "bold",
  },

  subtitulo: {
    color: COLORES.textoSecundario,
    fontSize: 14,
    marginTop: 7,
    marginBottom: 26,
  },

  banner: {
    backgroundColor: COLORES.primario,
    borderRadius: 25,
    borderBottomWidth: 5,
    borderBottomColor: COLORES.dorado,
    minHeight: 225,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 32,
  },

  decoracionBanner: {
    position: "absolute",
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    right: -100,
    top: -100,
  },

  contenidoBanner: {
    flex: 1,
    zIndex: 1,
    paddingVertical: 5,
  },

  etiquetaBanner: {
    color: COLORES.fondoSuave,
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 13,
  },

  tituloBanner: {
    color: COLORES.textoBlanco,
    fontSize: 22,
    fontWeight: "bold",
    lineHeight: 27,
    marginBottom: 12,
  },

  descripcionBanner: {
    color: COLORES.fondoSuave,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 17,
  },

  botonBanner: {
    backgroundColor: COLORES.tarjeta,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
  },

  textoBotonBanner: {
    color: COLORES.primario,
    fontSize: 12,
    fontWeight: "bold",
  },

  ilustracionBanner: {
    width: 100,
    alignItems: "center",
    justifyContent: "center",
  },

  circuloIlustracion: {
    width: 105,
    height: 105,
    borderRadius: 60,
    backgroundColor: COLORES.fondoSuave,
    justifyContent: "center",
    alignItems: "center",
  },

  tituloSeccion: {
    fontSize: 19,
    color: COLORES.texto,
    fontWeight: "bold",
    marginBottom: 17,
  },

  contenedorAcciones: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 33,
  },

  tarjetaAccion: {
    flex: 1,
    minHeight: 164,
    backgroundColor: COLORES.tarjeta,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORES.borde,
    padding: 15,
    justifyContent: "space-between",
  },

  iconoAccion: {
    width: 45,
    height: 45,
    backgroundColor: COLORES.fondoSuave,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
  },

  tituloAccion: {
    color: COLORES.texto,
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 7,
  },

  descripcionAccion: {
    color: COLORES.textoSecundario,
    fontSize: 12,
    lineHeight: 18,
  },

  encabezadoSeccion: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  verTodos: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },

  textoVerTodos: {
    color: COLORES.primario,
    fontSize: 13,
    fontWeight: "bold",
  },

  sinPedidos: {
    alignItems: "center",
    backgroundColor: COLORES.tarjeta,
    padding: 26,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORES.borde,
  },

  textoSinPedidos: {
    color: COLORES.texto,
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 12,
  },

  subtextoSinPedidos: {
    color: COLORES.textoSecundario,
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },

  tarjetaPedido: {
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  informacionPedido: {
    flex: 1,
  },

  tipoPedido: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 8,
  },

  descripcionPedido: {
    color: COLORES.textoSecundario,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 8,
  },

  fechaPedido: {
    color: COLORES.textoSecundario,
    fontSize: 11,
  },

  ladoPedido: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 15,
  },

  estadoPedido: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },

  textoEstado: {
    fontSize: 10,
    fontWeight: "bold",
  },

  pendiente: {
    backgroundColor: COLORES.pendiente,
  },

  textoPendiente: {
    color: COLORES.textoPendiente,
  },

  enProceso: {
    backgroundColor: COLORES.enProceso,
  },

  textoEnProceso: {
    color: COLORES.textoEnProceso,
  },

  finalizado: {
    backgroundColor: COLORES.finalizado,
  },

  textoFinalizado: {
    color: COLORES.textoFinalizado,
  },

  botonSalir: {
    marginTop: 30,
    borderWidth: 1,
    borderColor: COLORES.primario,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
  },

  textoSalir: {
    color: COLORES.primario,
    fontSize: 15,
    fontWeight: "bold",
  },
  barraSuperior: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  marca: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  nombreMarca: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORES.primario,
  },
});
