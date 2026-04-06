import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  SafeAreaView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export default function SplashScreen({
  nextRoute = "/(tabs)",
  duration = 2200,
  logoSource, // pass your logo from app/index.jsx
}) {
  const { width, height } = useWindowDimensions();

  // ✅ Responsive sizing (works on small and big phones)
  const logoWrapSize = clamp(width * 0.26, 90, 128);
  const logoSize = clamp(width * 0.16, 56, 84);
  const titleSize = clamp(width * 0.085, 24, 34);
  const subtitleSize = clamp(width * 0.032, 11, 14);
  const subtitleWidth = clamp(width * 0.72, 200, 320);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      router.replace(nextRoute);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, nextRoute, fadeAnim, scaleAnim, slideAnim]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#6C4AD9" }}>
      <StatusBar style="light" />

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 20,
          minHeight: height,
        }}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
            alignItems: "center",
          }}
        >
          {/* White circular logo background */}
          <View
            style={{
              width: logoWrapSize,
              height: logoWrapSize,
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#000",
              shadowOpacity: 0.25,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              elevation: 8,
            }}
          >
            {logoSource ? (
              <Image
                source={logoSource}
                resizeMode="contain"
                style={{ width: logoSize, height: logoSize }}
              />
            ) : (
              <Text
                style={{
                  fontSize: clamp(width * 0.08, 24, 34),
                  fontWeight: "800",
                  color: "#111827",
                }}
              >
                H
              </Text>
            )}
          </View>

          {/* App name */}
          <Text
            style={{
              marginTop: 18,
              fontSize: titleSize,
              fontWeight: "700",
              color: "#FFFFFF",
              lineHeight: titleSize + 4,
            }}
          >
            Hagurukarr
          </Text>

          {/* Subtitle */}
          <Text
            style={{
              marginTop: 4,
              fontSize: subtitleSize,
              color: "rgba(255,255,255,0.92)",
              textAlign: "center",
              width: subtitleWidth,
              lineHeight: subtitleSize + 5,
            }}
          >
            Violence Prevention & Reporting
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}