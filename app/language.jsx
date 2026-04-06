import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguage } from "../Providers/LanguageContext";
import { useReport } from "../Providers/ReportContext";

const LANGUAGES = [
  { key: "rw", label: "Kinyarwanda" },
  { key: "en", label: "English" },
  { key: "fr", label: "Français" },
];

const FONT_REGULAR = Platform.select({
  ios: "Avenir Next",
  android: "sans-serif",
  default: "System",
});

const FONT_BOLD = Platform.select({
  ios: "Avenir Next",
  android: "sans-serif-medium",
  default: "System",
});

export default function LanguageScreen() {
  const { language, setLanguage } = useLanguage();
  const { updateReport } = useReport();
  const [isRouting, setIsRouting] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const moveAnim = useRef(new Animated.Value(18)).current;
  const scaleAnim = useRef(new Animated.Value(0.96)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 550,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(moveAnim, {
        toValue: 0,
        duration: 550,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, moveAnim, scaleAnim]);

  useEffect(() => {
    if (language) {
      updateReport({ language });
    }
  }, [language, updateReport]);

  const handleLanguageSelect = (lang) => {
    if (isRouting) return;

    setLanguage(lang);
    updateReport({ language: lang });
    setIsRouting(true);

    setTimeout(() => {
      router.replace("/safe-report");
    }, 180);
  };

  const goNext = () => {
    if (isRouting) return;

    updateReport({ language });
    setIsRouting(true);

    setTimeout(() => {
      router.replace("/safe-report");
    }, 180);
  };

  const titleMap = {
    rw: "Hitamo ururimi",
    en: "Select language",
    fr: "Choisir la langue",
  };

  const nextMap = {
    rw: "Komeza",
    en: "Next",
    fr: "Suivant",
  };

  const previousMap = {
    rw: "Inyuma",
    en: "Previous",
    fr: "Précédent",
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <Animated.View
        style={[
          styles.container,
          {
            opacity: fadeAnim,
            transform: [{ translateY: moveAnim }, { scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.logoWrap}>
          <Image
            source={require("../assets/images/icon.png")}
            resizeMode="contain"
            style={styles.logo}
          />
        </View>

        <Text style={styles.title}>{titleMap[language] || "Select language"}</Text>

        <Text style={styles.subtitle}>
          {language === "rw"
            ? "Hitamo ururimi ushaka gukoresha muri porogaramu."
            : language === "fr"
            ? "Choisissez la langue à utiliser dans l’application."
            : "Choose the language you want to use in the app."}
        </Text>

        <View style={styles.optionsWrap}>
          {LANGUAGES.map((item) => {
            const isSelected = language === item.key;

            return (
              <Pressable
                key={item.key}
                onPress={() => handleLanguageSelect(item.key)}
                style={[
                  styles.optionCard,
                  isSelected && styles.optionCardActive,
                ]}
              >
                <View
                  style={[
                    styles.radioOuter,
                    isSelected && styles.radioOuterActive,
                  ]}
                >
                  {isSelected && <View style={styles.radioInner} />}
                </View>

                <Text
                  style={[
                    styles.optionText,
                    isSelected && styles.optionTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            style={[styles.navBtn, styles.prevBtn, { opacity: 0.75 }]}
            onPress={() => router.back()}
          >
            <Text style={styles.prevBtnText}>
              {previousMap[language] || "Previous"}
            </Text>
          </Pressable>

          <Pressable onPress={goNext} style={[styles.navBtn, styles.nextBtn]}>
            <Text style={styles.nextBtnText}>{nextMap[language] || "Next"}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ECEBF0",
  },
  container: {
    flex: 1,
    backgroundColor: "#ECEBF0",
    paddingHorizontal: 26,
    paddingTop: 28,
    alignItems: "center",
  },
  logoWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#F7F4F4",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 7,
    marginTop: 8,
  },
  logo: {
    width: 60,
    height: 60,
  },
  title: {
    marginTop: 32,
    fontSize: 28,
    lineHeight: 34,
    fontFamily: FONT_BOLD,
    fontWeight: "700",
    color: "#1F1F1F",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: "#4B4B4B",
    textAlign: "center",
    paddingHorizontal: 8,
    fontFamily: FONT_REGULAR,
  },
  optionsWrap: {
    width: "100%",
    marginTop: 34,
    gap: 14,
  },
  optionCard: {
    minHeight: 62,
    borderRadius: 14,
    backgroundColor: "#F6F5F2",
    borderWidth: 2,
    borderColor: "#CFCBCB",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  optionCardActive: {
    borderColor: "#6A3DD9",
    backgroundColor: "#F2EEFF",
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    borderColor: "#1E1E1E",
    backgroundColor: "#F6F5F2",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterActive: {
    borderColor: "#6A3DD9",
    backgroundColor: "#FFFFFF",
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: "#6A3DD9",
  },
  optionText: {
    flex: 1,
    textAlign: "center",
    marginRight: 18,
    fontSize: 18,
    color: "#1F1F1F",
    fontFamily: FONT_BOLD,
    fontWeight: "600",
  },
  optionTextActive: {
    color: "#4D2BB7",
  },
  buttonRow: {
    width: "100%",
    marginTop: 34,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  navBtn: {
    minWidth: 122,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  prevBtn: {
    backgroundColor: "#6A3DD9",
  },
  nextBtn: {
    backgroundColor: "#B63A00",
  },
  prevBtnText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: FONT_BOLD,
    fontWeight: "700",
  },
  nextBtnText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: FONT_BOLD,
    fontWeight: "700",
  },
});