import Feather from "@expo/vector-icons/Feather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL;

export default function SignInScreen() {
  const { width, height } = useWindowDimensions();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, () =>
      setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(hideEvent, () =>
      setKeyboardVisible(false)
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const sizes = useMemo(() => {
    return {
      cardMaxWidth: 420,
      logoWrap: clamp(width * 0.28, 82, 110),
      logo: clamp(width * 0.19, 55, 78),
      title: clamp(width * 0.11, 30, 38),
      subtitle: clamp(width * 0.036, 12, 15),
      inputHeight: clamp(width * 0.15, 48, 56),
      buttonHeight: clamp(width * 0.15, 50, 56),
      inputText: clamp(width * 0.038, 13, 15),
    };
  }, [width]);

  const onLogin = async () => {
    setErrorMessage("");

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Please enter your email and password.");
      return;
    }

    if (!API_BASE) {
      setErrorMessage("API URL is missing. Please check your .env file.");
      return;
    }

    try {
      setLoading(true);

      console.log("API_BASE:", API_BASE);
      console.log("LOGIN URL:", `${API_BASE}/api/login`);

      const response = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const rawText = await response.text();
      let result = null;

      try {
        result = JSON.parse(rawText);
      } catch (e) {
        result = null;
      }

      if (!response.ok) {
        const apiError =
          (result && (result.message || result.error)) ||
          "Login failed. Please check your credentials.";
        setErrorMessage(apiError);
        return;
      }

      if (
        !result ||
        !result.success ||
        !result.data ||
        !result.data.token ||
        !result.data.user
      ) {
        setErrorMessage(
          (result && result.message) || "Invalid login response from server."
        );
        return;
      }

      const token = result.data.token;
      const user = result.data.user;

      await AsyncStorage.multiSet([
        ["auth_token", token],
        ["auth_user", JSON.stringify(user)],
      ]);

      router.replace("/(tabs)");
    } catch (error) {
      setErrorMessage("Could not connect to server. Please check your API URL.");
      console.log("LOGIN ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "left", "right", "bottom"]}
    >
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              minHeight: height - 20,
              paddingBottom: keyboardVisible ? 90 : 24,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.container,
              keyboardVisible && styles.containerWhenKeyboardOpen,
            ]}
          >
            <View style={[styles.card, { maxWidth: sizes.cardMaxWidth }]}>
              <View
                style={[
                  styles.logoWrap,
                  {
                    width: sizes.logoWrap,
                    height: sizes.logoWrap,
                    borderRadius: sizes.logoWrap / 2,
                  },
                ]}
              >
                <Image
                  source={require("../../assets/images/log.png")}
                  resizeMode="contain"
                  style={{ width: sizes.logo, height: sizes.logo }}
                />
              </View>

              <Text
                style={[
                  styles.title,
                  { fontSize: sizes.title, lineHeight: sizes.title + 2 },
                ]}
              >
                Sign In
              </Text>

              <Text
                style={[
                  styles.subtitle,
                  {
                    fontSize: sizes.subtitle,
                    lineHeight: sizes.subtitle + 5,
                  },
                ]}
              >
                Welcome back. Log in to continue to your account.
              </Text>

              {!!errorMessage && (
                <Text style={styles.errorText}>{errorMessage}</Text>
              )}

              <View style={styles.formWrap}>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      height: sizes.inputHeight,
                      marginBottom: 12,
                    },
                  ]}
                >
                  <MaterialIcons name="person" size={20} color="#444" />
                  <TextInput
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Email"
                    placeholderTextColor="#8C8C8C"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    returnKeyType="next"
                    editable={!loading}
                    style={[styles.input, { fontSize: sizes.inputText }]}
                  />
                </View>

                <View
                  style={[
                    styles.inputWrap,
                    {
                      height: sizes.inputHeight,
                    },
                  ]}
                >
                  <MaterialIcons name="lock" size={20} color="#444" />
                  <TextInput
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Password"
                    placeholderTextColor="#8C8C8C"
                    secureTextEntry={!showPassword}
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={onLogin}
                    editable={!loading}
                    style={[styles.input, { fontSize: sizes.inputText }]}
                  />
                  <Pressable
                    onPress={() => setShowPassword((v) => !v)}
                    hitSlop={8}
                    disabled={loading}
                  >
                    <Feather
                      name={showPassword ? "eye" : "eye-off"}
                      size={18}
                      color="#333"
                    />
                  </Pressable>
                </View>

                <Pressable style={styles.forgotBtn} disabled={loading}>
                  <Text style={styles.forgotText}>Forgot Password</Text>
                </Pressable>

                <Pressable
                  onPress={onLogin}
                  disabled={loading}
                  style={[
                    styles.loginBtn,
                    { height: sizes.buttonHeight },
                    loading && styles.loginBtnDisabled,
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.loginBtnText}>Log in</Text>
                  )}
                </Pressable>

                <View style={styles.footerRow}>
                  <Text style={styles.footerQuestion}>
                    Don’t have an account?{" "}
                  </Text>
                  <Pressable onPress={() => router.push("/(auth)/signup")}>
                    <Text style={styles.footerAction}>Sign Up</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#6C4AD9",
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  containerWhenKeyboardOpen: {
    justifyContent: "flex-start",
    paddingTop: 18,
  },
  card: {
    width: "100%",
    alignItems: "center",
  },
  logoWrap: {
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  title: {
    marginTop: 16,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 8,
    paddingHorizontal: 8,
    textAlign: "center",
    color: "rgba(255,255,255,0.88)",
  },
  errorText: {
    width: "100%",
    marginTop: 18,
    color: "#FFD6D6",
    backgroundColor: "rgba(180, 20, 20, 0.25)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  formWrap: {
    marginTop: 18,
    width: "100%",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: "#EDE3DA",
  },
  input: {
    flex: 1,
    marginLeft: 10,
    color: "#1F2937",
  },
  forgotBtn: {
    marginTop: 10,
    alignSelf: "flex-end",
  },
  forgotText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0F1C8B",
  },
  loginBtn: {
    marginTop: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#171717",
  },
  loginBtnDisabled: {
    opacity: 0.75,
  },
  loginBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  footerRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerQuestion: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  footerAction: {
    color: "#0F1C8B",
    fontSize: 14,
    fontWeight: "700",
  },
});