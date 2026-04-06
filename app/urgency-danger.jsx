import { FontAwesome5, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguage } from "../Providers/LanguageContext";

const COPY = {
  en: {
    title: "Indicate Urgency\nImmediate Danger",
    question: "Is the person in immediate danger right now?",
    urgent: "Yes – urgent / life threatening",
    support: "No – but needs support",
    center: "Isange\nOne Stop\nCentre",
    call: "Call 112",
    back: "Back",
  },
  rw: {
    title: "Garagaza ubukana\nAkaga ako kanya",
    question: "Ese umuntu ari mu kaga gakomeye nonaha?",
    urgent: "Yego – byihutirwa / hari ibyago",
    support: "Oya – ariko akeneye ubufasha",
    center: "Isange\nOne Stop\nCentre",
    call: "Hamagara 112",
    back: "Inyuma",
  },
  fr: {
    title: "Indiquez l’urgence\nDanger immédiat",
    question: "La personne est-elle en danger immédiat maintenant ?",
    urgent: "Oui – urgent / danger de mort",
    support: "Non – mais a besoin d’aide",
    center: "Centre\nIsange\nOne Stop",
    call: "Appeler 112",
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

export default function UrgencyDangerScreen() {
  const { language } = useLanguage();
  const text = useMemo(() => COPY[language] || COPY.en, [language]);
  const [selected, setSelected] = useState("urgent");

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 620,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    const floating = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -5,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    floating.start();
    return () => floating.stop();
  }, [fadeAnim, slideAnim, floatAnim]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/reporting-role");
    }
  };

  const openCall = async () => {
    try {
      await Linking.openURL("tel:112");
    } catch (error) {
      console.log("Call failed", error);
    }
  };

  const onSelect = (value) => {
    Animated.sequence([
      Animated.spring(pressScale, {
        toValue: 0.98,
        useNativeDriver: true,
      }),
      Animated.spring(pressScale, {
        toValue: 1,
        friction: 4,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();

    setSelected(value);
  };

  const goToCenter = () => {
    console.log("Go to Isange One Stop Centre");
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
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.topBar}>
            <Pressable onPress={handleBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={20} color="#2C2245" />
            </Pressable>
          </View>

          <Text style={styles.title}>{text.title}</Text>

          <Animated.View
            style={[
              styles.iconWrap,
              {
                transform: [{ translateY: floatAnim }],
              },
            ]}
          >
            <View style={styles.alertCircle}>
              <Ionicons name="alert" size={28} color="#8B3C12" />
            </View>

            <View style={styles.ringOne} />
            <View style={styles.ringTwo} />
            <View style={styles.smallBlueArc} />
          </Animated.View>

          <View style={styles.questionCard}>
            <Text style={styles.questionText}>{text.question}</Text>
          </View>

          <Animated.View
            style={[
              styles.choiceWrap,
              {
                transform: [{ scale: pressScale }],
              },
            ]}
          >
            <Pressable
              onPress={() => onSelect("urgent")}
              style={[
                styles.choiceButton,
                styles.urgentButton,
                selected === "urgent" && styles.choiceSelected,
              ]}
            >
              <Text style={styles.choiceText}>{text.urgent}</Text>
            </Pressable>

            <Pressable
              onPress={() => onSelect("support")}
              style={[
                styles.choiceButton,
                styles.supportButton,
                selected === "support" && styles.choiceSelected,
              ]}
            >
              <Text style={styles.choiceText}>{text.support}</Text>
            </Pressable>
          </Animated.View>

          <View style={styles.actionRow}>
            <Pressable onPress={goToCenter} style={styles.centerCard}>
              <FontAwesome5 name="hospital-alt" size={22} color="#FFFFFF" />
              <Text style={styles.centerCardText}>{text.center}</Text>
            </Pressable>

            <Pressable onPress={openCall} style={styles.callCard}>
              <Ionicons name="call" size={24} color="#FF1E1E" />
              <Text style={styles.callCardText}>{text.call}</Text>
            </Pressable>
          </View>
        </Animated.View>

        <View style={styles.bottomNav}>
          <Ionicons name="home" size={20} color="#000" />
          <MaterialCommunityIcons name="square" size={18} color="#000" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const BG = "#D3CAE7";
const CARD_BG = "#D9D6DD";
const PURPLE = "#6B46D9";
const ORANGE = "#C76300";
const ORANGE_DARK = "#A74600";
const RED_BOX = "#B93A05";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  topBar: {
    width: "100%",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.72)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: {
    fontSize: 18,
    lineHeight: 19,
    color: "#111",
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  iconWrap: {
    height: 78,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  alertCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FFF4E8",
    borderWidth: 2,
    borderColor: "#314A79",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 3,
  },
  ringOne: {
    position: "absolute",
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: "#314A79",
  },
  ringTwo: {
    position: "absolute",
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2,
    borderColor: "#314A79",
    opacity: 0.7,
  },
  smallBlueArc: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: "#5675A8",
    borderTopColor: "transparent",
    borderLeftColor: "transparent",
    right: 110,
    top: 9,
    transform: [{ rotate: "25deg" }],
  },
  questionCard: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    minHeight: 72,
    paddingHorizontal: 18,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  questionText: {
    textAlign: "center",
    color: "#1A1A1A",
    fontSize: 15,
    lineHeight: 20,
    fontFamily: FONT_REGULAR,
  },
  choiceWrap: {
    marginBottom: 18,
  },
  choiceButton: {
    minHeight: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  urgentButton: {
    backgroundColor: ORANGE,
    borderColor: ORANGE_DARK,
  },
  supportButton: {
    backgroundColor: "#C77A00",
    borderColor: "#8E5200",
  },
  choiceSelected: {
    transform: [{ scale: 1.01 }],
  },
  choiceText: {
    color: "#000000",
    fontSize: 14,
    lineHeight: 18,
    textAlign: "center",
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  actionRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 6,
  },
  centerCard: {
    width: 100,
    height: 84,
    borderRadius: 12,
    backgroundColor: PURPLE,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    paddingHorizontal: 8,
  },
  centerCardText: {
    marginTop: 6,
    color: "#FFFFFF",
    fontSize: 13,
    lineHeight: 14,
    textAlign: "center",
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  callCard: {
    width: 100,
    height: 84,
    borderRadius: 12,
    backgroundColor: RED_BOX,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    paddingHorizontal: 8,
  },
  callCardText: {
    marginTop: 8,
    color: "#000000",
    fontSize: 16,
    lineHeight: 18,
    textAlign: "center",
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