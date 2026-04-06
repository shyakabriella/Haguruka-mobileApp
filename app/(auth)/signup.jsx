import { AntDesign, Feather, FontAwesome, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

export default function SignUpScreen() {
  const { width, height } = useWindowDimensions();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPhone, setShowPhone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const sizes = useMemo(() => {
    const small = height < 700;

    return {
      contentMaxWidth: 420,
      logoWrap: clamp(width * 0.22, small ? 68 : 76, 96),
      logo: clamp(width * 0.13, small ? 38 : 44, 58),
      title: clamp(width * 0.085, 24, 34),
      subtitle: clamp(width * 0.03, 11, 14),
      inputHeight: clamp(width * 0.12, 42, 52),
      buttonHeight: clamp(width * 0.125, 44, 54),
      socialHeight: clamp(width * 0.115, 40, 50),
      inputText: clamp(width * 0.034, 13, 15),
      socialText: clamp(width * 0.029, 11, 13),
      topSpace: small ? 10 : 18,
      blockGap: small ? 10 : 14,
    };
  }, [width, height]);

  const onRegister = async () => {
    setErrorMessage("");

    if (!name.trim() || !phone.trim() || !email.trim() || !password.trim()) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    if (!API_BASE) {
      setErrorMessage("API URL is missing. Please check your .env file.");
      return;
    }

    try {
      setLoading(true);

      console.log("API_BASE:", API_BASE);
      console.log("REGISTER URL:", `${API_BASE}/api/register`);

      const response = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          password: password,
          password_confirmation: password,
        }),
      });

      const rawText = await response.text();
      let result = null;

      try {
        result = JSON.parse(rawText);
      } catch {
        result = null;
      }

      if (!response.ok) {
        let apiError =
          result?.message ||
          result?.error ||
          "Registration failed. Please try again.";

        // Laravel validation errors support
        if (result?.errors) {
          const firstKey = Object.keys(result.errors)[0];
          if (firstKey && Array.isArray(result.errors[firstKey])) {
            apiError = result.errors[firstKey][0];
          }
        }

        setErrorMessage(apiError);
        return;
      }

      const successMessage =
        result?.message || "Account created successfully.";

      Alert.alert("Success", successMessage, [
        {
          text: "OK",
          onPress: () => router.replace("/(auth)/signin"),
        },
      ]);

      setName("");
      setPhone("");
      setEmail("");
      setPassword("");
    } catch (error) {
      setErrorMessage("Could not connect to server. Please check your API URL.");
      console.log("REGISTER ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right", "bottom"]}>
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
              minHeight: height,
              paddingHorizontal: 20,
              paddingTop: keyboardVisible ? 10 : 18,
              paddingBottom: keyboardVisible ? 24 : 30,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.screenInner,
              keyboardVisible && styles.screenInnerKeyboard,
            ]}
          >
            <View style={[styles.content, { maxWidth: sizes.contentMaxWidth }]}>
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
                  source={require("../../assets/images/icon.png")}
                  resizeMode="contain"
                  style={{ width: sizes.logo, height: sizes.logo }}
                />
              </View>

              <Text style={[styles.title, { fontSize: sizes.title, marginTop: sizes.topSpace }]}>
                Register Here
              </Text>

              <Text
                style={[
                  styles.subtitle,
                  {
                    fontSize: sizes.subtitle,
                    lineHeight: sizes.subtitle + 5,
                    marginTop: 6,
                  },
                ]}
              >
                It was populated in the 2023 with the realities of{"\n"}
                Late rest sheet trending and popular
              </Text>

              <View style={[styles.socialRow, { marginTop: sizes.blockGap + 2 }]}>
                <Pressable
                  style={[
                    styles.socialBtn,
                    { height: sizes.socialHeight, marginRight: 6 },
                  ]}
                >
                  <FontAwesome name="facebook-square" size={17} color="#1877F2" />
                  <Text style={[styles.socialText, { fontSize: sizes.socialText }]}>
                    Facebook
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.socialBtn,
                    { height: sizes.socialHeight, marginLeft: 6 },
                  ]}
                >
                  <AntDesign name="google" size={17} color="#EA4335" />
                  <Text style={[styles.socialText, { fontSize: sizes.socialText }]}>
                    Google
                  </Text>
                </Pressable>
              </View>

              <View style={[styles.dividerRow, { marginTop: sizes.blockGap }]}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              {!!errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

              <View style={[styles.formWrap, { marginTop: sizes.blockGap + 2 }]}>
                <View
                  style={[
                    styles.inputWrap,
                    { height: sizes.inputHeight, marginBottom: sizes.blockGap - 2 },
                  ]}
                >
                  <MaterialIcons name="person" size={18} color="#5A5A5A" />
                  <TextInput
                    value={name}
                    onChangeText={(text) => {
                      setName(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Enter Name"
                    placeholderTextColor="#9B9B9B"
                    editable={!loading}
                    style={[styles.input, { fontSize: sizes.inputText }]}
                  />
                </View>

                <View
                  style={[
                    styles.inputWrap,
                    { height: sizes.inputHeight, marginBottom: sizes.blockGap - 2 },
                  ]}
                >
                  <Feather name="smartphone" size={18} color="#5A5A5A" />
                  <TextInput
                    value={phone}
                    onChangeText={(text) => {
                      setPhone(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Phone-Number"
                    placeholderTextColor="#9B9B9B"
                    keyboardType="phone-pad"
                    secureTextEntry={!showPhone}
                    editable={!loading}
                    style={[styles.input, { fontSize: sizes.inputText }]}
                  />
                  <Pressable onPress={() => setShowPhone((v) => !v)} disabled={loading}>
                    <Feather
                      name={showPhone ? "eye" : "eye-off"}
                      size={17}
                      color="#222"
                    />
                  </Pressable>
                </View>

                <View
                  style={[
                    styles.inputWrap,
                    { height: sizes.inputHeight, marginBottom: sizes.blockGap - 2 },
                  ]}
                >
                  <MaterialIcons name="email" size={18} color="#5A5A5A" />
                  <TextInput
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Email"
                    placeholderTextColor="#9B9B9B"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!loading}
                    style={[styles.input, { fontSize: sizes.inputText }]}
                  />
                </View>

                <View
                  style={[
                    styles.inputWrap,
                    { height: sizes.inputHeight, marginBottom: sizes.blockGap + 2 },
                  ]}
                >
                  <MaterialIcons name="lock" size={18} color="#5A5A5A" />
                  <TextInput
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Password"
                    placeholderTextColor="#9B9B9B"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    editable={!loading}
                    style={[styles.input, { fontSize: sizes.inputText }]}
                  />
                  <Pressable onPress={() => setShowPassword((v) => !v)} disabled={loading}>
                    <Feather
                      name={showPassword ? "eye" : "eye-off"}
                      size={17}
                      color="#222"
                    />
                  </Pressable>
                </View>

                <Pressable
                  onPress={onRegister}
                  disabled={loading}
                  style={[
                    styles.registerBtn,
                    { height: sizes.buttonHeight },
                    loading && styles.registerBtnDisabled,
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.registerBtnText}>Register</Text>
                  )}
                </Pressable>

                <View style={styles.footerRow}>
                  <Text style={styles.footerQuestion}>Already have an account? </Text>
                  <Pressable onPress={() => router.push("/(auth)/signin")} disabled={loading}>
                    <Text style={styles.footerAction}>Sign In</Text>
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
    backgroundColor: "#6C49D8",
  },
  scrollContent: {
    flexGrow: 1,
  },
  screenInner: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  screenInnerKeyboard: {
    justifyContent: "flex-start",
  },
  content: {
    width: "100%",
    alignItems: "center",
    alignSelf: "center",
  },
  logoWrap: {
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 7,
  },
  title: {
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: "rgba(255,255,255,0.92)",
    paddingHorizontal: 6,
  },
  socialRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
  },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#F2EEE9",
  },
  socialText: {
    marginLeft: 8,
    fontWeight: "600",
    color: "#6B7280",
  },
  dividerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.28)",
  },
  dividerText: {
    marginHorizontal: 10,
    fontSize: 12,
    color: "rgba(255,255,255,0.78)",
  },
  errorText: {
    width: "100%",
    marginBottom: 10,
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
    width: "100%",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: "#E9DFD7",
  },
  input: {
    flex: 1,
    marginLeft: 10,
    color: "#1F2937",
  },
  registerBtn: {
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#171717",
  },
  registerBtnDisabled: {
    opacity: 0.75,
  },
  registerBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  footerRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerQuestion: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  footerAction: {
    color: "#111A8F",
    fontSize: 14,
    fontWeight: "700",
  },
});