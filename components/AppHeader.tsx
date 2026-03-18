import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";

type Props = {
  title?: string;
  subtitle?: string;
};

export function AppHeader({ title = "Qavat Sardori", subtitle }: Props) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const handleAvatarPress = () => {
    Haptics.selectionAsync();
    router.push("/settings");
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
          paddingTop: topPad + 12,
        },
      ]}
    >
      <View style={styles.left}>
        <View style={[styles.logoCircle, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="school" size={18} color={colors.primary} />
        </View>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.avatar, { backgroundColor: colors.primaryLight }]}
        onPress={handleAvatarPress}
        activeOpacity={0.8}
      >
        <Text style={[styles.avatarText, { color: colors.primary }]}>KM</Text>
        <View style={[styles.chevron, { backgroundColor: colors.surface }]}>
          <Ionicons name="chevron-down" size={12} color={colors.textSecondary} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    shadowColor: "rgba(0,0,0,0.06)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 1,
  },
  avatar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 20,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 6,
  },
  avatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  chevron: {
    borderRadius: 10,
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
