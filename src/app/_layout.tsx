import { Stack } from "expo-router";

import { PedidosProvider } from "../presentation/context/PedidosContext";
import { UsuariosProvider } from "../presentation/context/UsuariosContext";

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
