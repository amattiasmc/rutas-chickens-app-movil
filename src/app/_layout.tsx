import { Stack } from "expo-router";

import { PedidosProvider } from "../context/PedidosContext";
import { UsuariosProvider } from "../context/UsuariosContext";

export default function RootLayout() {
  return (
    <UsuariosProvider>
      <PedidosProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        />
      </PedidosProvider>
    </UsuariosProvider>
  );
}
