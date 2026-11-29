import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { SQLiteProvider } from "expo-sqlite";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { inicializarBaseDatos } from "../infrastructure/database/db";
import IntroAnimada from "../presentation/components/IntroAnimada";
import { PedidosProvider } from "../presentation/context/PedidosContext";
import {
  UsuariosProvider,
  useUsuarios,
} from "../presentation/context/UsuariosContext";

// Mantiene el splash nativo visible hasta que
// nuestra pantalla animada esté preparada.
SplashScreen.preventAutoHideAsync().catch((error) => {
  console.warn("No se pudo mantener el splash:", error);
});

// Se protege el grupo completo de pestañas; Login/Registro no muestran la barra.
function NavegacionProtegida() {
  const { usuarioActual, cargandoSesion } = useUsuarios();

  if (cargandoSesion) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color="#942B2B" />
        <Text style={styles.textoCargando}>Cargando sesión...</Text>
      </View>
    );
  }

  const autenticado = !!usuarioActual;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "none",
        contentStyle: { backgroundColor: "#FFF9F0" },
      }}
    >
      <Stack.Protected guard={!autenticado} redirectTo="/home">
        <Stack.Screen name="index" />
        <Stack.Screen name="registro" />
      </Stack.Protected>

      <Stack.Protected guard={autenticado} redirectTo="/">
        <Stack.Screen name="(tabs)" />
        {/* El detalle y la edición se abren encima de las pestañas. */}
        <Stack.Screen name="detalle-pedido" />
        <Stack.Screen name="editar-pedido" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SQLiteProvider
      databaseName="rutas_chickens.db"
      onInit={inicializarBaseDatos}
    >
      <UsuariosProvider>
        <PedidosProvider>
          <IntroAnimada>
            <NavegacionProtegida />
          </IntroAnimada>
        </PedidosProvider>
      </UsuariosProvider>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  cargando: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF9F0",
    gap: 14,
  },
  textoCargando: {
    fontSize: 14,
    color: "#942B2B",
  },
});
