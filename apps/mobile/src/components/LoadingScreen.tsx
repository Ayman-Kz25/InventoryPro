import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Scissors, Shirt, Tag } from "lucide-react-native";

import { useAppTheme } from "../context/ThemeContext";

type LoadingScreenProps = {
  message?: string;
};

export default function LoadingScreen({
  message = "Preparing your workspace...",
}: LoadingScreenProps) {
  const { colors } = useAppTheme();
  const pulse = useRef(new Animated.Value(0)).current;
  const [isLayoutReady, setIsLayoutReady] = useState(false);

  useEffect(() => {
    if (!isLayoutReady) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1050,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1050,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [isLayoutReady, pulse]);

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.04],
  });

  const opacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.78, 1],
  });

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={styles.artwork} onLayout={() => setIsLayoutReady(true)}>
          <View style={[styles.backSwatch, { backgroundColor: "#DFEFF8" }]} />
          <View style={[styles.frontSwatch, { backgroundColor: "#F7E0E9" }]} />
          <Animated.View
            style={[
              styles.brandMark,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity,
                transform: [{ scale }],
              },
            ]}
          >
            <Shirt size={34} color={colors.primary} strokeWidth={1.8} />
          </Animated.View>
          <View style={[styles.tag, { backgroundColor: "#F8F0C9" }]}>
            <Tag size={14} color="#8A7431" strokeWidth={2} />
          </View>
          <View style={[styles.scissorMark, { backgroundColor: "#EAE2F6" }]}>
            <Scissors size={13} color="#79638F" strokeWidth={2} />
          </View>
        </View>

        <Text style={[styles.brandName, { color: colors.text }]}>
          THREADSTOCK
        </Text>
        <Text style={[styles.brandCaption, { color: colors.textSecondary }]}>
          GARMENT INVENTORY
        </Text>

        <View style={styles.progressArea}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {message}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={[styles.footerRule, { backgroundColor: colors.border }]} />
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          CUT • COUNT • CONTROL
        </Text>
        <View style={[styles.footerRule, { backgroundColor: colors.border }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  content: {
    alignItems: "center",
    width: "100%",
  },
  artwork: {
    width: 116,
    height: 116,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  backSwatch: {
    position: "absolute",
    width: 76,
    height: 88,
    borderRadius: 17,
    right: 5,
    top: 12,
    transform: [{ rotate: "12deg" }],
  },
  frontSwatch: {
    position: "absolute",
    width: 76,
    height: 88,
    borderRadius: 17,
    left: 5,
    bottom: 8,
    transform: [{ rotate: "-11deg" }],
  },
  brandMark: {
    width: 78,
    height: 78,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#342B43",
    shadowOpacity: 0.09,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  tag: {
    position: "absolute",
    right: 0,
    top: 3,
    width: 29,
    height: 29,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  scissorMark: {
    position: "absolute",
    left: 0,
    bottom: 3,
    width: 27,
    height: 27,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 3,
  },
  brandCaption: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    marginTop: 6,
  },
  progressArea: {
    alignItems: "center",
    marginTop: 32,
    gap: 12,
  },
  message: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },
  footer: {
    position: "absolute",
    bottom: 34,
    left: 30,
    right: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  footerRule: {
    flex: 1,
    height: 1,
  },
  footerText: {
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
});
