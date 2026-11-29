import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { useCallback, useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

type Props = {
  children: ReactNode;
};

const ROJO = "#942B2B";

export default function IntroAnimada({ children }: Props) {
  const { width } = useWindowDimensions();

  const desplazamiento = useRef(new Animated.Value(-width)).current;

  const opacidad = useRef(new Animated.Value(1)).current;

  const iniciada = useRef(false);
  const [mostrarIntro, setMostrarIntro] = useState(true);

  const iniciarAnimacion = useCallback(() => {
    if (iniciada.current) return;

    iniciada.current = true;

    // Ocultamos el splash nativo cuando la
    // pantalla animada ya está preparada.
    SplashScreen.hideAsync()
      .catch((error) => {
        console.warn("Error al ocultar splash:", error);
      })
      .finally(() => {
        Animated.sequence([
          // El gallo entra conduciendo desde la izquierda.
          Animated.timing(desplazamiento, {
            toValue: 16,
            duration: 850,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),

          // Se acomoda suavemente en el centro.
          Animated.timing(desplazamiento, {
            toValue: 0,
            duration: 160,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),

          // Permanece un instante en pantalla.
          Animated.delay(300),

          // Desaparece y revela Login o Home.
          Animated.timing(opacidad, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(({ finished }) => {
          if (finished) {
            setMostrarIntro(false);
          }
        });
      });
  }, [desplazamiento, opacidad]);

  return (
    <View style={styles.contenedor}>
      {children}

      <StatusBar style={mostrarIntro ? "light" : "dark"} />

      {mostrarIntro && (
        <Animated.View
          pointerEvents="auto"
          onLayout={iniciarAnimacion}
          style={[styles.pantallaIntro, { opacity: opacidad }]}
        >
          <Animated.Image
            source={require("../../../assets/images/branding/pollo-rutas.png")}
            resizeMode="contain"
            style={[
              styles.gallo,
              {
                transform: [{ translateX: desplazamiento }],
              },
            ]}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
  },

  pantallaIntro: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: ROJO,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    elevation: 100,
  },

  gallo: {
    width: 220,
    height: 220,
  },
});
