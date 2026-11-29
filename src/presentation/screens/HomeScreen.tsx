import { useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { ArrowUpRight, ChevronRight, Store, Truck } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  type ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { Producto } from "../../domain/models/Producto";
import { obtenerProductosConCache } from "../../infrastructure/services/ProductosOfflineService";
import BrandLogo from "../components/BrandLogo";
import { COLORES } from "../constants/colores";
import { useUsuarios } from "../context/UsuariosContext";

// Las fotografías ya están incluidas en el APK y también funcionan sin internet.
const IMAGENES: Record<string, ImageSourcePropType> = {
  "pollo-entero": require("../../../assets/images/products/pollo-entero.png"),
  "cuarto-pollo": require("../../../assets/images/products/cuarto-pollo.png"),
  salchipapa: require("../../../assets/images/products/salchipapa.png"),
};

const DESTACADOS = ["pollo-entero", "cuarto-pollo", "salchipapa"];

export default function Home() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { usuarioActual } = useUsuarios();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargandoProductos, setCargandoProductos] = useState(true);

  const nombre = usuarioActual?.nombre?.trim().split(/\s+/)[0] || "cliente";
  const inicial = nombre.charAt(0).toUpperCase();

  useEffect(() => {
    let activo = true;

    async function cargarDestacados() {
      try {
        const catalogo = await obtenerProductosConCache(db);
        if (activo) {
          // Precios y nombres se leen del mismo catálogo REST/SQLite que Nuevo pedido.
          setProductos(
            DESTACADOS.flatMap((id) => {
              const producto = catalogo.find((item) => item.id === id);
              return producto ? [producto] : [];
            }),
          );
        }
      } catch (error) {
        // El Home sigue funcionando aunque todavía no exista catálogo en caché.
        console.warn("No se pudo cargar el catálogo del Home:", error);
      } finally {
        if (activo) setCargandoProductos(false);
      }
    }

    void cargarDestacados();
    return () => {
      activo = false;
    };
  }, [db]);

  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenido}
      showsVerticalScrollIndicator={false}
    >
      {/* Marca y perfil */}
      <View style={styles.encabezado}>
        <View style={styles.marca}>
          <BrandLogo variant="mascot" width={54} height={54} />
          <View>
            <Text style={styles.marcaTexto}>RUTA'S CHICKENS</Text>
            <Text style={styles.marcaSubtitulo}>El sabor de siempre</Text>
          </View>
        </View>
        <Pressable
          style={({ pressed }) => [styles.avatar, pressed && styles.pulsado]}
          onPress={() => router.navigate("/perfil")}
          accessibilityRole="button"
          accessibilityLabel="Abrir mi perfil"
        >
          <Text style={styles.avatarTexto}>{inicial}</Text>
        </Pressable>
      </View>

      <View style={styles.bienvenida}>
        <Text style={styles.saludo}>¡Hola, {nombre}!</Text>
        <Text style={styles.saludoSubtitulo}>¿Qué se te antoja hoy?</Text>
      </View>

      {/* Banner principal, manteniendo nuestra identidad visual */}
      <View style={styles.banner}>
        <View style={styles.circuloDecorativo} />
        <View style={styles.bannerContenido}>
          <Text style={styles.bannerEtiqueta}>RECIÉN SALIDO DEL HORNO</Text>
          <Text style={styles.bannerTitulo}>El sabor que te encanta.</Text>
          <Text style={styles.bannerSubtitulo}>
            Tu pollo a la brasa favorito, a un toque de distancia.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.botonPedir,
              pressed && styles.pulsado,
            ]}
            onPress={() => router.navigate("/pedido")}
            accessibilityRole="button"
            accessibilityLabel="Explorar el menú y hacer un pedido"
          >
            <Text style={styles.botonPedirTexto}>Pedir ahora</Text>
            <ArrowUpRight size={17} color={COLORES.primario} />
          </Pressable>
        </View>
      </View>

      {/* Vista previa del menú; el catálogo completo permanece en Pedir */}
      <View style={styles.encabezadoSeccion}>
        <View style={styles.titulosSeccion}>
          <Text style={styles.tituloSeccion}>Un vistazo al menú</Text>
          <Text style={styles.descripcionSeccion}>
            Algunas delicias de la casa
          </Text>
        </View>
        <Pressable
          onPress={() => router.navigate("/pedido")}
          style={styles.verMenu}
          accessibilityRole="button"
          accessibilityLabel="Ver el menú completo"
        >
          <Text style={styles.verMenuTexto}>Ver menú</Text>
          <ChevronRight size={16} color={COLORES.primario} />
        </Pressable>
      </View>

      {cargandoProductos ? (
        <View style={styles.cargando}>
          <ActivityIndicator color={COLORES.primario} />
          <Text style={styles.cargandoTexto}>Cargando menú...</Text>
        </View>
      ) : productos.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listaProductos}
        >
          {productos.map((producto) => (
            <Pressable
              key={producto.id}
              style={({ pressed }) => [
                styles.tarjetaProducto,
                pressed && styles.pulsado,
              ]}
              onPress={() => router.navigate("/pedido")}
              accessibilityRole="button"
              accessibilityLabel={`Ver ${producto.nombre} en el menú`}
            >
              <Image
                source={IMAGENES[producto.id]}
                resizeMode="cover"
                style={styles.fotoProducto}
              />
              <View style={styles.detalleProducto}>
                <Text style={styles.nombreProducto} numberOfLines={2}>
                  {producto.nombre}
                </Text>
                <Text style={styles.precioProducto}>
                  S/ {producto.precio.toFixed(2)}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <Pressable
          style={styles.fallbackMenu}
          onPress={() => router.navigate("/pedido")}
          accessibilityRole="button"
        >
          <Text style={styles.fallbackTexto}>
            Explora nuestros productos en el menú completo.
          </Text>
          <ChevronRight size={20} color={COLORES.primario} />
        </Pressable>
      )}

      {/* Información de modalidades, sin duplicar el historial de pedidos */}
      <Text style={[styles.tituloSeccion, styles.tituloModalidades]}>
        Tú eliges cómo disfrutarlo
      </Text>
      <View style={styles.modalidades}>
        <View style={styles.tarjetaModalidad}>
          <View style={styles.iconoModalidad}>
            <Truck size={23} color={COLORES.primario} />
          </View>
          <Text style={styles.modalidadTitulo}>A domicilio</Text>
          <Text style={styles.modalidadDescripcion}>
            Pide desde donde estés.
          </Text>
        </View>
        <View style={styles.tarjetaModalidad}>
          <View style={styles.iconoModalidad}>
            <Store size={23} color={COLORES.primario} />
          </View>
          <Text style={styles.modalidadTitulo}>Para recoger</Text>
          <Text style={styles.modalidadDescripcion}>
            Haz tu pedido y recógelo.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { paddingHorizontal: 20, paddingTop: 34, paddingBottom: 38 },
  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  marca: { flexDirection: "row", alignItems: "center", gap: 8 },
  marcaTexto: { color: COLORES.primario, fontSize: 14, fontWeight: "800" },
  marcaSubtitulo: {
    color: COLORES.textoSecundario,
    fontSize: 11,
    marginTop: 2,
  },
  avatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#FCE4D6",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTexto: { color: COLORES.primario, fontWeight: "bold", fontSize: 18 },
  pulsado: { opacity: 0.8 },
  bienvenida: { marginBottom: 22 },
  saludo: { color: COLORES.texto, fontSize: 28, fontWeight: "800" },
  saludoSubtitulo: {
    color: COLORES.textoSecundario,
    fontSize: 14,
    marginTop: 6,
  },
  banner: {
    minHeight: 203,
    backgroundColor: COLORES.primario,
    borderRadius: 24,
    borderBottomWidth: 4,
    borderBottomColor: COLORES.dorado,
    padding: 18,
    marginBottom: 28,
    flexDirection: "row",
    overflow: "hidden",
    alignItems: "center",
  },
  circuloDecorativo: {
    position: "absolute",
    width: 214,
    height: 214,
    borderColor: "rgba(255,255,255,0.13)",
    borderWidth: 1,
    borderRadius: 107,
    top: -88,
    right: -85,
  },
  bannerContenido: { flex: 1, zIndex: 1 },
  bannerEtiqueta: {
    color: "#FFE7B9",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  bannerTitulo: {
    color: COLORES.textoBlanco,
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 27,
    marginBottom: 8,
  },
  bannerSubtitulo: {
    color: "#FCE6DC",
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 15,
  },
  botonPedir: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 11,
  },
  botonPedirTexto: { color: COLORES.primario, fontSize: 12, fontWeight: "800" },
  mascotaBanner: { width: 93, alignItems: "center", justifyContent: "center" },
  encabezadoSeccion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 6,
  },
  titulosSeccion: { flex: 1 },
  tituloSeccion: { fontSize: 18, fontWeight: "800", color: COLORES.texto },
  descripcionSeccion: {
    color: COLORES.textoSecundario,
    fontSize: 12,
    marginTop: 4,
  },
  verMenu: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 8,
  },
  verMenuTexto: { color: COLORES.primario, fontSize: 12, fontWeight: "800" },
  cargando: { alignItems: "center", paddingVertical: 30, gap: 10 },
  cargandoTexto: { color: COLORES.textoSecundario, fontSize: 12 },
  listaProductos: { paddingBottom: 4, gap: 11 },
  tarjetaProducto: {
    width: 148,
    backgroundColor: COLORES.tarjeta,
    borderRadius: 19,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORES.borde,
  },
  fotoProducto: {
    width: "100%",
    height: 111,
    backgroundColor: COLORES.fondoSuave,
  },
  detalleProducto: {
    paddingHorizontal: 11,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 5,
  },
  nombreProducto: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORES.texto,
    minHeight: 32,
  },
  precioProducto: { fontSize: 14, fontWeight: "800", color: COLORES.primario },
  fallbackMenu: {
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORES.borde,
    backgroundColor: COLORES.tarjeta,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fallbackTexto: { flex: 1, fontSize: 12, color: COLORES.textoSecundario },
  tituloModalidades: { marginTop: 28, marginBottom: 14 },
  modalidades: { flexDirection: "row", gap: 12 },
  tarjetaModalidad: {
    flex: 1,
    backgroundColor: COLORES.tarjeta,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORES.borde,
    paddingHorizontal: 14,
    paddingVertical: 17,
    minHeight: 154,
  },
  iconoModalidad: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORES.fondoSuave,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  modalidadTitulo: { color: COLORES.texto, fontWeight: "800", fontSize: 14 },
  modalidadDescripcion: {
    color: COLORES.textoSecundario,
    marginTop: 6,
    lineHeight: 17,
    fontSize: 12,
  },
});
