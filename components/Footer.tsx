import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

type FooterProps = {
  questionText?: string;
  actionText?: string;
  actionRoute?: string;
  topSpacing?: number;
};

export default function Footer({
  questionText = "Don’t have an account?",
  actionText = "Sign Up",
  actionRoute = "/(auth)/signup",
  topSpacing = 16,
}: FooterProps) {
  return (
    <View style={[styles.container, { marginTop: topSpacing }]}>
      <Text style={styles.question}>{questionText} </Text>

      <Pressable onPress={() => router.push(actionRoute as any)}>
        <Text style={styles.action}>{actionText}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  question: {
    fontSize: 14,
    color: "#FFFFFF",
  },
  action: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F1C8B",
  },
});