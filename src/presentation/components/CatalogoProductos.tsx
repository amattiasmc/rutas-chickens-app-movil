import { Check, RefreshCw, ShoppingBag } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useSQLiteContext } from "expo-sqlite";
import type { ImageSourcePropType } from "react-native";
import type { Producto } from "../../domain/models/Producto";
import { obtenerProductosConCache } from "../../infrastructure/services/ProductosOfflineService";
import { COLORES } from "../constants/colores";

const IMAGENES_PRODUCTOS: Record<string, ImageSourcePropType> = {
  "pollo-entero": require("../../../assets/images/products/pollo-entero.png"),
  "medio-pollo": require("../../../assets/images/products/medio-pollo.png"),
  "cuarto-pollo": require("../../../assets/images/products/cuarto-pollo.png"),
  "mostro-cuarto": require("../../../assets/images/products/mostro-cuarto.png"),
  "mostrito-octavo": require("../../../assets/images/products/mostrito-octavo.png"),
  salchipapa: require("../../../assets/images/products/salchipapa.png"),
};

interface Props {
  seleccionadoId?: string;
  onSeleccionar: (producto: Producto) => void;
}

export default function CatalogoProductos({
  seleccionadoId,
  onSeleccionar,
}: Props) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [reintento, setReintento] = useState(0);
  const db = useSQLiteContext();

  useEffect(() => {
    let activo = true;

    async function cargarProductos() {
      setCargando(true);
      setError("");

      try {
        const resultado = await obtenerProductosConCache(db);

        if (activo) {
          setProductos(resultado);
        }
      } catch (err) {
        console.error("Error del catálogo REST:", err);

        if (activo) {
          setError("No se pudo cargar el catálogo.");
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    void cargarProductos();

    return () => {
      activo = false;
    };
  }, [db, reintento]);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Nuestro menú</Text>
      <Text style={styles.subtitulo}>
        Elige tu favorito de Ruta's Chickens.
      </Text>

      {cargando ? (
        <View style={styles.mensaje}>
          <ActivityIndicator size="large" color={COLORES.primario} />
          <Text style={styles.textoAuxiliar}>Cargando productos...</Text>
        </View>
      ) : error ? (
        <View style={styles.mensaje}>
          <Text style={styles.textoAuxiliar}>{error}</Text>

          <Pressable
            style={styles.reintentar}
            onPress={() => setReintento((actual) => actual + 1)}
          >
            <RefreshCw size={16} color={COLORES.primario} />
            <Text style={styles.textoReintentar}>Reintentar</Text>
          </Pressable>
        </View>
      ) : productos.length === 0 ? (
        <View style={styles.mensaje}>
          <Text style={styles.textoAuxiliar}>
            No hay productos disponibles.
          </Text>
        </View>
      ) : (
        <View style={styles.grilla}>
          {productos.map((producto) => {
            const seleccionado = seleccionadoId === producto.id;
            const fuenteImagen =
              IMAGENES_PRODUCTOS[producto.id] ??
              (producto.imagenUrl ? { uri: producto.imagenUrl } : null);

            return (
              <Pressable
                key={producto.id}
                onPress={() => onSeleccionar(producto)}
                style={[
                  styles.tarjeta,
                  seleccionado && styles.tarjetaSeleccionada,
                ]}
              >
                {fuenteImagen ? (
                  <Image
                    source={fuenteImagen}
                    style={styles.imagen}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.sinImagen}>
                    <ShoppingBag size={32} color={COLORES.primario} />
                  </View>
                )}

                <View style={styles.informacion}>
                  <Text style={styles.categoria} numberOfLines={1}>
                    {producto.categoria}
                  </Text>

                  <Text style={styles.nombre} numberOfLines={2}>
                    {producto.nombre}
                  </Text>

                  <Text style={styles.descripcion} numberOfLines={2}>
                    {producto.descripcion}
                  </Text>

                  <Text style={styles.precio}>
                    S/ {producto.precio.toFixed(2)}
                  </Text>

                  <View
                    style={[
                      styles.selector,
                      seleccionado && styles.selectorActivo,
                    ]}
                  >
                    {seleccionado && (
                      <Check size={15} color={COLORES.textoBlanco} />
                    )}
                    <Text
                      style={[
                        styles.textoSelector,
                        seleccionado && styles.textoSelectorActivo,
                      ]}
                    >
                      {seleccionado ? "Elegido" : "Seleccionar"}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 24,
  },
  titulo: {
    fontSize: 29,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 5,
  },
  subtitulo: {
    color: COLORES.textoSecundario,
    fontSize: 13,
    marginBottom: 18,
  },
  grilla: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  tarjeta: {
    width: "48%",
    backgroundColor: COLORES.tarjeta,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORES.borde,
    overflow: "hidden",
  },
  tarjetaSeleccionada: {
    borderColor: COLORES.primario,
    borderWidth: 2,
  },
  imagen: {
    width: "100%",
    height: 115,
  },
  sinImagen: {
    height: 115,
    backgroundColor: COLORES.fondoSuave,
    alignItems: "center",
    justifyContent: "center",
  },
  informacion: {
    padding: 11,
    flex: 1,
  },
  categoria: {
    fontSize: 10,
    color: COLORES.textoSecundario,
    marginBottom: 4,
  },

  nombre: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORES.texto,
    marginBottom: 4,
  },

  descripcion: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORES.textoSecundario,
  },

  precio: {
    color: COLORES.primario,
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 9,
  },

  selector: {
    borderWidth: 1,
    borderColor: COLORES.primario,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 5,
  },
  selectorActivo: {
    backgroundColor: COLORES.primario,
  },
  textoSelector: {
    color: COLORES.primario,
    fontSize: 12,
    fontWeight: "bold",
  },
  textoSelectorActivo: {
    color: COLORES.textoBlanco,
  },
  mensaje: {
    padding: 25,
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORES.tarjeta,
    borderRadius: 18,
  },
  textoAuxiliar: {
    color: COLORES.textoSecundario,
    fontSize: 13,
    textAlign: "center",
  },
  reintentar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
  },
  textoReintentar: {
    color: COLORES.primario,
    fontWeight: "bold",
  },
});
