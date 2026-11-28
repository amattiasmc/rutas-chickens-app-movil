import { Image, ImageStyle, StyleProp } from "react-native";

type BrandLogoProps = {
  variant?: "full" | "mascot";
  width?: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
};

export default function BrandLogo({
  variant = "full",
  width = 140,
  height = 100,
  style,
}: BrandLogoProps) {
  const source =
    variant === "full"
      ? require("../../../assets/images/branding/logo-rutas.png")
      : require("../../../assets/images/branding/pollo-rutas.png");

  return (
    <Image
      source={source}
      style={[{ width, height, resizeMode: "contain" }, style]}
    />
  );
}
