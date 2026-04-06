import { Text, TextStyle } from "react-native";

type IconSymbolName =
  | "house.fill"
  | "paperplane.fill"
  | "chevron.left.forwardslash.chevron.right"
  | "chevron.right";

const FALLBACK_ICONS: Record<IconSymbolName, string> = {
  "house.fill": "🏠",
  "paperplane.fill": "📨",
  "chevron.left.forwardslash.chevron.right": "💻",
  "chevron.right": "›",
};

export function IconSymbol({
  name,
  size = 24,
  color = "#000",
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color?: string;
  style?: TextStyle;
}) {
  return (
    <Text
      style={[
        {
          fontSize: size,
          color,
          textAlign: "center",
          includeFontPadding: false,
        },
        style,
      ]}
    >
      {FALLBACK_ICONS[name] ?? "•"}
    </Text>
  );
}