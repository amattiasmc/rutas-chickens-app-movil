import { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextStyle,
} from "react-native";

import { Eye, EyeOff } from "lucide-react-native";
import { COLORES } from "../constants/colores";

interface Props {
  etiqueta?: string;
  placeholder?: string;
  value: string;
  onChangeText: (texto: string) => void;
  error?: string;
}

// Estilo exclusivo de React Native Web.
// Evita el contorno rectangular del navegador.
const estiloInputWeb = {
  outlineStyle: "none",
} as unknown as TextStyle;

export default function CampoContrasena({
  etiqueta = "Contraseña",
  placeholder = "Ingresa tu contraseña",
  value,
  onChangeText,
  error,
}: Props) {
  const [visible, setVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>

      <View
        style={[
          styles.campo,
          enfocado && styles.campoEnfocado,
          !!error && styles.campoError,
        ]}
      >
        <TextInput
          style={[
            styles.input,
            Platform.OS === "web" ? estiloInputWeb : undefined,
          ]}
          placeholder={placeholder}
          placeholderTextColor="#A99C91"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
        />

        <Pressable
          style={styles.botonOjo}
          onPress={() => setVisible((valor) => !valor)}
          accessibilityRole="button"
          accessibilityLabel={
            visible ? "Ocultar contraseña" : "Mostrar contraseña"
          }
        >
          {visible ? (
            <EyeOff size={20} color={COLORES.textoSecundario} />
          ) : (
            <Eye size={20} color={COLORES.textoSecundario} />
          )}
        </Pressable>
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 18,
  },

  etiqueta: {
    color: COLORES.texto,
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 9,
  },

  campo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 17,
    minHeight: 52,
    overflow: "hidden",
  },

  campoEnfocado: {
    borderColor: COLORES.texto,
    borderWidth: 2,
  },

  campoError: {
    borderColor: COLORES.error,
    borderWidth: 1,
  },

  input: {
    flex: 1,
    minWidth: 0,
    height: 52,
    borderWidth: 0,
    outlineWidth: 0,
    backgroundColor: "transparent",
    color: COLORES.texto,
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 0,
  },

  botonOjo: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },

  error: {
    color: COLORES.error,
    fontSize: 12,
    marginTop: 6,
  },
});
