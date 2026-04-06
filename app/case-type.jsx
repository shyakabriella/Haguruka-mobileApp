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

const CASE_TYPES = [
  { key: "physical", icon: "hand-back-right-outline" },
  { key: "sexual", icon: "shield-alert-outline" },
  { key: "emotional", icon: "heart-broken-outline" },
  { key: "economic", icon: "cash-remove" },
  { key: "child", icon: "human-child" },
  { key: "other", icon: "dots-horizontal-circle-outline" },
];

const COPY = {
  en: {
    title: "Select Case Type",
    subtitle: "Choose the category that best matches this case.",
    previous: "Previous",
    next: "Next",
    physical: "Physical violence",
    sexual: "Sexual violence",
    emotional: "Emotional abuse",
    economic: "Economic abuse",
    child: "Child abuse",
    other: "Other",
  },
  rw: {
    title: "Hitamo Ubwoko bw’Ikibazo",
    subtitle: "Hitamo icyiciro gihuye neza n’iki kibazo.",
    previous: "Inyuma",
    next: "Komeza",
    physical: "Ihohoterwa rishingiye ku mubiri",
    sexual: "Ihohoterwa rishingiye ku gitsina",
    emotional: "Ihohoterwa ryo mu mutima",
    economic: "Ihohoterwa rishingiye ku bukungu",
    child: "Ihohoterwa rikorerwa umwana",
    other: "Ibindi",
  },
  fr: {
    title: "Sélectionnez le type de cas",
    subtitle: "Choisissez la catégorie qui correspond le mieux à ce cas.",
    previous: "Retour",
    next: "Suivant",
    physical: "Violence physique",
    sexual: "Violence sexuelle",
    emotional: "Violence émotionnelle",
    economic: "Abus économique",
    child: "Maltraitance d’enfant",
    other: "Autre",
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

export default function CaseTypeScreen() {
  const { language } = useLanguage();
  const { report, updateReport } = useReport();

  const text = useMemo(() => COPY[language] || COPY.en, [language]);
  const selectedType = report?.case_type ?? null;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const titleMove = useRef(new Animated.Value(20)).current;
  const contentMove = useRef(new Animated.Value(28)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (language) {
      updateReport({ language });
    }
  }, [language, updateReport]);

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

  const handleSelectType = (type) => {
    updateReport({ case_type: type });
  };

  const handleNext = () => {
    if (!selectedType) return;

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
      router.push("/case-details");
    });
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/urgency-danger");
    }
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
            <Text style={styles.subtitle}>{text.subtitle}</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.optionsWrap,
              {
                transform: [{ translateY: contentMove }],
                opacity: fadeAnim,
              },
            ]}
          >
            {CASE_TYPES.map((item) => {
              const active = selectedType === item.key;

              return (
                <Pressable
                  key={item.key}
                  onPress={() => handleSelectType(item.key)}
                  style={[styles.optionCard, active && styles.optionCardActive]}
                >
                  <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
                    <MaterialCommunityIcons
                      name={item.icon}
                      size={24}
                      color={active ? "#6B46D9" : "#5E4B8B"}
                    />
                  </View>

                  <Text
                    style={[styles.optionText, active && styles.optionTextActive]}
                    numberOfLines={2}
                  >
                    {text[item.key]}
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
              styles.bottomButtons,
              {
                transform: [{ scale: buttonScale }, { translateY: contentMove }],
              },
            ]}
          >
            <Pressable onPress={handleBack} style={styles.prevBtn}>
              <Text style={styles.prevBtnText}>{text.previous}</Text>
            </Pressable>

            <Pressable
              onPress={handleNext}
              disabled={!selectedType}
              style={[styles.nextBtn, !selectedType && styles.nextBtnDisabled]}
            >
              <Text style={styles.nextBtnText}>{text.next}</Text>
            </Pressable>
          </Animated.View>
        </Animated.View>

        <View style={styles.bottomNav}>
          <Ionicons name="home" size={20} color="#000" />
          <MaterialCommunityIcons name="square" size={18} color="#000" />
        </View>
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
    justifyContent: "space-between",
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
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: TEXT_MUTED,
    fontFamily: FONT_REGULAR,
  },
  optionsWrap: {
    gap: 14,
    marginTop: 8,
  },
  optionCard: {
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
  optionCardActive: {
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
  optionText: {
    flex: 1,
    fontSize: 16,
    color: TEXT_DARK,
    fontFamily: FONT_MEDIUM,
    fontWeight: "600",
  },
  optionTextActive: {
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
  bottomButtons: {
    marginTop: "auto",
    paddingTop: 20,
    paddingBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  prevBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#8E79D8",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  prevBtnText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  nextBtn: {
    flex: 1,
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
  nextBtnDisabled: {
    backgroundColor: "#A693D9",
  },
  nextBtnText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  bottomNav: {
    height: 54,
    paddingHorizontal: 18,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});