import { Tabs } from "expo-router";
import {
  ClipboardList,
  House,
  ShoppingBag,
  UserRound,
} from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORES } from "../../presentation/constants/colores";

type TabIconProps = {
  focused: boolean;
  label: string;
  icon: React.ComponentType<{
    size?: number;
    color?: string;
    strokeWidth?: number;
  }>;
};

function TabIcon({ focused, label, icon: Icon }: TabIconProps) {
  return (
    <View style={styles.tabItem}>
      <View style={[styles.iconBox, focused && styles.iconBoxActive]}>
        <Icon
          size={24}
          color={focused ? COLORES.textoBlanco : "#8F8A86"}
          strokeWidth={2.2}
        />
      </View>

      <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        // Quita el círculo gris (ripple) al pulsar una pestaña en Android.

        tabBarButton: (props) => (
          <Pressable
            onPress={(event) => props.onPress?.(event)}
            onLongPress={(event) => props.onLongPress?.(event)}
            accessibilityRole="button"
            accessibilityState={props.accessibilityState}
            accessibilityLabel={props.accessibilityLabel}
            testID={props.testID}
            disabled={props.disabled}
            style={props.style}
            android_ripple={{ color: "transparent" }}
          >
            {props.children}
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Inicio",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Inicio" icon={House} />
          ),
        }}
      />

      <Tabs.Screen
        name="pedido"
        options={{
          title: "Pedir",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Pedir" icon={ShoppingBag} />
          ),
        }}
      />

      <Tabs.Screen
        name="mis-pedidos"
        options={{
          title: "Mis pedidos",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Mis pedidos"
              icon={ClipboardList}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Perfil" icon={UserRound} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 88,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E7DDD1",
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    width: 78,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  iconBoxActive: {
    backgroundColor: COLORES.primario,
  },
  label: {
    fontSize: 12,
    color: "#8F8A86",
    textAlign: "center",
  },
  labelActive: {
    color: COLORES.primario,
    fontWeight: "700",
  },
});
