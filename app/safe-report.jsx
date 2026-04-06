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
    title: "Safe, Anonymous\nReport",
    description:
      "Haguruka helps you report violence quickly and safely.\nYou can stay anonymous and choose how we contact you.",
    next: "Next",
    back: "Back",
  },
  rw: {
    title: "Raporo itekanye,\nikorwa utazwi",
    description:
      "Haguruka igufasha gutanga raporo y’ihohoterwa vuba kandi mu mutekano.\nUshobora kuguma utazwi kandi ugahitamo uko twakuvugisha.",
    next: "Komeza",
    back: "Subira inyuma",
  },
  fr: {
    title: "Signalement sûr,\nanonyme",
    description:
      "Haguruka vous aide à signaler la violence rapidement et en toute sécurité.\nVous pouvez rester anonyme et choisir comment nous vous contacter.",
    next: "Suivant",
    back: "Retour",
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

export default function SafeReportScreen() {
  const { language } = useLanguage();
  const { updateReport } = useReport();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const titleMove = useRef(new Animated.Value(20)).current;
  const contentMove = useRef(new Animated.Value(26)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  const text = useMemo(() => COPY[language] || COPY.en, [language]);

  useEffect(() => {
    if (language) {
      updateReport({ language });
    }
  }, [language, updateReport]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 650,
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

    const floating = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    floating.start();

    return () => floating.stop();
  }, [fadeAnim, titleMove, contentMove, floatAnim]);

  const handleNext = () => {
    updateReport({ language });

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
      router.push("/reporting-role");
    });
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
            },
          ]}
        >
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
            style={{
              width: "100%",
              transform: [{ translateY: titleMove }],
            }}
          >
            <Text style={styles.title}>{text.title}</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.illustrationWrap,
              {
                transform: [{ translateY: contentMove }, { translateY: floatAnim }],
              },
            ]}
          >
            <View style={styles.ovalBg} />
            <View style={styles.hairBack} />
            <View style={styles.face} />
            <View style={styles.ear} />
            <View style={styles.hairFront} />
            <View style={styles.neck} />
            <View style={styles.body} />
            <View style={styles.leftArm} />
            <View style={styles.rightArm} />
            <View style={styles.hand} />

            <View style={styles.phone}>
              <View style={styles.phoneScreen}>
                <MaterialCommunityIcons
                  name="shield-check"
                  size={28}
                  color="#7C5CE6"
                />
              </View>
            </View>

            <View style={styles.eye} />
            <View style={styles.smile} />
          </Animated.View>

          <Animated.Text
            style={[
              styles.description,
              {
                opacity: fadeAnim,
                transform: [{ translateY: contentMove }],
              },
            ]}
          >
            {text.description}
          </Animated.Text>

          <Animated.View
            style={{
              width: "100%",
              transform: [{ scale: buttonScale }, { translateY: contentMove }],
            }}
          >
            <Pressable onPress={handleNext} style={styles.nextButton}>
              <Text style={styles.nextButtonText}>{text.next}</Text>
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

const PURPLE_BG = "#D3CAE7";
const BUTTON_PURPLE = "#6B46D9";
const ILLUSTRATION_BG = "#ECE6F8";
const SKIN = "#E9A4A9";
const HAIR = "#61539D";
const PHONE_BORDER = "#5C4B8A";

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
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  topBar: {
    width: "100%",
    alignItems: "flex-start",
    marginBottom: 8,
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
  title: {
    width: "100%",
    fontSize: 31,
    lineHeight: 36,
    color: "#171717",
    textAlign: "left",
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  illustrationWrap: {
    width: 270,
    height: 245,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    marginBottom: 12,
  },
  ovalBg: {
    position: "absolute",
    width: 225,
    height: 172,
    borderRadius: 120,
    backgroundColor: ILLUSTRATION_BG,
    top: 30,
    left: 20,
  },
  hairBack: {
    position: "absolute",
    width: 94,
    height: 114,
    borderRadius: 48,
    backgroundColor: HAIR,
    left: 52,
    top: 52,
    transform: [{ rotate: "8deg" }],
  },
  face: {
    position: "absolute",
    width: 66,
    height: 82,
    borderRadius: 36,
    backgroundColor: SKIN,
    left: 92,
    top: 64,
  },
  ear: {
    position: "absolute",
    width: 10,
    height: 15,
    borderRadius: 8,
    backgroundColor: SKIN,
    left: 147,
    top: 100,
  },
  hairFront: {
    position: "absolute",
    width: 38,
    height: 32,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 18,
    backgroundColor: HAIR,
    left: 95,
    top: 64,
    transform: [{ rotate: "-10deg" }],
  },
  neck: {
    position: "absolute",
    width: 18,
    height: 20,
    backgroundColor: SKIN,
    left: 115,
    top: 130,
    borderRadius: 8,
  },
  body: {
    position: "absolute",
    width: 126,
    height: 100,
    backgroundColor: "#E7A2A8",
    left: 62,
    top: 140,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  leftArm: {
    position: "absolute",
    width: 34,
    height: 96,
    backgroundColor: SKIN,
    left: 60,
    top: 142,
    borderRadius: 18,
    transform: [{ rotate: "8deg" }],
  },
  rightArm: {
    position: "absolute",
    width: 28,
    height: 94,
    backgroundColor: SKIN,
    left: 166,
    top: 126,
    borderRadius: 18,
    transform: [{ rotate: "-25deg" }],
  },
  hand: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: SKIN,
    left: 190,
    top: 144,
  },
  phone: {
    position: "absolute",
    width: 48,
    height: 88,
    backgroundColor: "#fff",
    borderWidth: 3,
    borderColor: PHONE_BORDER,
    borderRadius: 10,
    left: 178,
    top: 72,
    transform: [{ rotate: "4deg" }],
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  phoneScreen: {
    width: 34,
    height: 66,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAF9FF",
  },
  eye: {
    position: "absolute",
    width: 7,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#6B4864",
    left: 120,
    top: 98,
  },
  smile: {
    position: "absolute",
    width: 18,
    height: 9,
    borderBottomWidth: 2,
    borderColor: "#8B4C61",
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    left: 118,
    top: 113,
  },
  description: {
    width: "100%",
    maxWidth: 320,
    fontSize: 15,
    lineHeight: 23,
    color: "#191919",
    textAlign: "left",
    marginTop: 2,
    marginBottom: 26,
    paddingHorizontal: 4,
    fontFamily: FONT_REGULAR,
  },
  nextButton: {
    width: "100%",
    height: 50,
    borderRadius: 12,
    backgroundColor: BUTTON_PURPLE,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  nextButtonText: {
    color: "#fff",
    fontSize: 18,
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