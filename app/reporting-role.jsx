import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguage } from "../Providers/LanguageContext";
import { useReport } from "../Providers/ReportContext";

const COPY = {
  en: {
    title: "Who is making\nthis report?",
    description:
      "Choose the option that best describes you. This helps us guide the report correctly.",
    next: "Next",
    back: "Back",
    roles: [
      {
        key: "victim",
        label: "I am the victim",
        icon: "account",
      },
      {
        key: "witness",
        label: "I witnessed it",
        icon: "eye-outline",
      },
      {
        key: "family",
        label: "Family / Friend",
        icon: "account-group-outline",
      },
      {
        key: "other",
        label: "Other",
        icon: "dots-horizontal-circle-outline",
      },
    ],
  },
  rw: {
    title: "Ni nde uri gutanga\niyi raporo?",
    description:
      "Hitamo igisubizo kikwerekeye. Bidufasha kuyobora raporo neza.",
    next: "Komeza",
    back: "Subira inyuma",
    roles: [
      {
        key: "victim",
        label: "Ndi uwahohotewe",
        icon: "account",
      },
      {
        key: "witness",
        label: "Narabibonye",
        icon: "eye-outline",
      },
      {
        key: "family",
        label: "Umuryango / Inshuti",
        icon: "account-group-outline",
      },
      {
        key: "other",
        label: "Ibindi",
        icon: "dots-horizontal-circle-outline",
      },
    ],
  },
  fr: {
    title: "Qui fait\nce signalement ?",
    description:
      "Choisissez l’option qui vous décrit le mieux. Cela nous aide à guider correctement le signalement.",
    next: "Suivant",
    back: "Retour",
    roles: [
      {
        key: "victim",
        label: "Je suis la victime",
        icon: "account",
      },
      {
        key: "witness",
        label: "J’en ai été témoin",
        icon: "eye-outline",
      },
      {
        key: "family",
        label: "Famille / Ami",
        icon: "account-group-outline",
      },
      {
        key: "other",
        label: "Autre",
        icon: "dots-horizontal-circle-outline",
      },
    ],
  },
};

const FONT_REGULAR = Platform.select({
  ios: "Avenir Next",
  android: "sans-serif",
  default: "System",
});

const FONT_MEDIUM = Platform.select({
  ios: "Avenir Next",
  android: "sans-serif-medium",
  default: "System",
});

const PURPLE_BG = "#D3CAE7";
const BUTTON_PURPLE = "#6B46D9";
const CARD_BG = "#F4F0FB";
const CARD_BORDER = "#DDD3F3";
const CARD_ACTIVE = "#E8DFFF";
const TEXT_DARK = "#1A1A1A";
const TEXT_MUTED = "#5C5570";

export default function ReportingRoleScreen() {
  const { language } = useLanguage();
  const { report, updateReport } = useReport();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const titleMove = useRef(new Animated.Value(20)).current;
  const contentMove = useRef(new Animated.Value(28)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const text = useMemo(() => COPY[language] || COPY.en, [language]);
  const selectedRole = report?.reporter_role ?? null;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(titleMove, {
        toValue: 0,
        duration: 650,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(contentMove, {
        toValue: 0,
        duration: 720,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, titleMove, contentMove]);

  const handleBack = () => {
    router.back();
  };

  const handleSelectRole = (role) => {
    updateReport({ reporter_role: role });
  };

  const handleNext = () => {
    if (!selectedRole) return;

    Animated.sequence([
      Animated.spring(buttonScale, {
        toValue: 0.96,
        useNativeDriver: true,
      }),
      Animated.spring(buttonScale, {
        toValue: 1,
        friction: 4,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.push("/case-type");
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <Animated.View
            style={[
              styles.topBar,
              {
                transform: [{ translateY: titleMove }],
              },
            ]}
          >
            <Pressable onPress={handleBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={20} color="#2C2245" />
            </Pressable>
          </Animated.View>

          <Animated.View
            style={[
              styles.headerWrap,
              {
                transform: [{ translateY: titleMove }],
              },
            ]}
          >
            <Text style={styles.title}>{text.title}</Text>
            <Text style={styles.description}>{text.description}</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.rolesWrap,
              {
                transform: [{ translateY: contentMove }],
                opacity: fadeAnim,
              },
            ]}
          >
            {text.roles.map((item) => {
              const active = selectedRole === item.key;

              return (
                <Pressable
                  key={item.key}
                  onPress={() => handleSelectRole(item.key)}
                  style={[
                    styles.roleCard,
                    active && styles.roleCardActive,
                  ]}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      active && styles.iconWrapActive,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={item.icon}
                      size={24}
                      color={active ? "#6B46D9" : "#5E4B8B"}
                    />
                  </View>

                  <Text
                    style={[
                      styles.roleLabel,
                      active && styles.roleLabelActive,
                    ]}
                  >
                    {item.label}
                  </Text>

                  <View style={styles.radioOuter}>
                    {active ? <View style={styles.radioInner} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </Animated.View>

          <Animated.View
            style={[
              styles.buttonWrap,
              {
                transform: [{ scale: buttonScale }, { translateY: contentMove }],
              },
            ]}
          >
            <Pressable
              onPress={handleNext}
              disabled={!selectedRole}
              style={[
                styles.nextButton,
                !selectedRole && styles.nextButtonDisabled,
              ]}
            >
              <Text style={styles.nextButtonText}>{text.next}</Text>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PURPLE_BG,
  },
  container: {
    flex: 1,
    backgroundColor: PURPLE_BG,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  topBar: {
    width: "100%",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.65)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  headerWrap: {
    marginBottom: 20,
  },
  title: {
    fontSize: 31,
    lineHeight: 36,
    color: TEXT_DARK,
    textAlign: "left",
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
    marginBottom: 14,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: TEXT_MUTED,
    fontFamily: FONT_REGULAR,
  },
  rolesWrap: {
    gap: 14,
    marginTop: 8,
  },
  roleCard: {
    minHeight: 76,
    borderRadius: 16,
    backgroundColor: CARD_BG,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  roleCardActive: {
    backgroundColor: CARD_ACTIVE,
    borderColor: BUTTON_PURPLE,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#ECE4FA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  iconWrapActive: {
    backgroundColor: "#F7F2FF",
  },
  roleLabel: {
    flex: 1,
    fontSize: 16,
    color: TEXT_DARK,
    fontFamily: FONT_MEDIUM,
    fontWeight: "600",
  },
  roleLabelActive: {
    color: BUTTON_PURPLE,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: BUTTON_PURPLE,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
    backgroundColor: "#FFFFFF",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BUTTON_PURPLE,
  },
  buttonWrap: {
    marginTop: "auto",
    paddingBottom: 24,
    paddingTop: 20,
  },
  nextButton: {
    width: "100%",
    height: 52,
    borderRadius: 14,
    backgroundColor: BUTTON_PURPLE,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  nextButtonDisabled: {
    backgroundColor: "#A693D9",
  },
  nextButtonText: {
    color: "#fff",
    fontSize: 18,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
});