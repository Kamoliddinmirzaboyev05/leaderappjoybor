import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Animated,
  Easing,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppHeader } from "@/components/AppHeader";
import { PageWrapper } from "@/components/PageWrapper";
import { ColorSet } from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";

type MessageType = "announcement" | "notification";

function SuccessOverlay({ onReset, colors }: { onReset: () => void; colors: ColorSet }) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 80, friction: 8 }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.successOverlay, { opacity }]}>
      <Animated.View
        style={[
          styles.successCard,
          { backgroundColor: colors.surface, transform: [{ scale }] },
        ]}
      >
        <View style={[styles.successIconWrap, { backgroundColor: colors.successLight }]}>
          <Ionicons name="checkmark-circle" size={56} color={colors.success} />
        </View>
        <Text style={[styles.successTitle, { color: colors.text }]}>Yuborildi!</Text>
        <Text style={[styles.successSubtitle, { color: colors.textSecondary }]}>
          Xabar barcha talabalar qurilmasiga yuborildi
        </Text>
        <TouchableOpacity
          style={[styles.successBtn, { backgroundColor: colors.primary }]}
          onPress={onReset}
          activeOpacity={0.85}
        >
          <Text style={styles.successBtnText}>Yangi xabar</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

export default function CommunicationScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const [type, setType] = useState<MessageType>("announcement");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const handleSend = () => {
    if (!message.trim()) return;
    Keyboard.dismiss();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setSending(true);
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSending(false);
      setSent(true);
    }, 1000);
  };

  const handleReset = () => {
    setMessage("");
    setSent(false);
  };

  if (sent) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader title="Aloqa" />
        <SuccessOverlay onReset={handleReset} colors={colors} />
      </View>
    );
  }

  return (
    <PageWrapper style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Aloqa" />
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.typeSection}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Xabar turi
          </Text>
          <View style={styles.typeCards}>
            <TouchableOpacity
              style={[
                styles.typeCard,
                { backgroundColor: colors.surface },
                type === "announcement" && { borderColor: colors.primary },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setType("announcement");
              }}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.typeIconWrap,
                  {
                    backgroundColor:
                      type === "announcement" ? colors.primaryLight : colors.borderLight,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="bullhorn"
                  size={24}
                  color={type === "announcement" ? colors.primary : colors.textTertiary}
                />
              </View>
              <Text
                style={[
                  styles.typeTitle,
                  { color: type === "announcement" ? colors.primary : colors.text },
                ]}
              >
                E'lon yuborish
              </Text>
              <Text style={[styles.typeDesc, { color: colors.textSecondary }]}>
                Rasmiy xabar
              </Text>
              {type === "announcement" && (
                <View style={styles.typeCheck}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeCard,
                { backgroundColor: colors.surface },
                type === "notification" && { borderColor: "#7C3AED" },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setType("notification");
              }}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.typeIconWrap,
                  {
                    backgroundColor:
                      type === "notification"
                        ? colors.isDark
                          ? "#2D1B69"
                          : "#EDE9FE"
                        : colors.borderLight,
                  },
                ]}
              >
                <Ionicons
                  name="notifications"
                  size={24}
                  color={type === "notification" ? "#7C3AED" : colors.textTertiary}
                />
              </View>
              <Text
                style={[
                  styles.typeTitle,
                  { color: type === "notification" ? "#7C3AED" : colors.text },
                ]}
              >
                Xabar yuborish
              </Text>
              <Text style={[styles.typeDesc, { color: colors.textSecondary }]}>
                Push bildirishnoma
              </Text>
              {type === "notification" && (
                <View style={styles.typeCheck}>
                  <Ionicons name="checkmark-circle" size={18} color="#7C3AED" />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.messageSection}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Xabar matni
          </Text>
          <View
            style={[
              styles.textAreaWrap,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TextInput
              style={[styles.textArea, { color: colors.text }]}
              placeholder={
                type === "announcement"
                  ? "E'lon matnini kiriting..."
                  : "Xabar matnini kiriting..."
              }
              placeholderTextColor={colors.textTertiary}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              value={message}
              onChangeText={setMessage}
            />
            <View style={[styles.charCount, { borderTopColor: colors.borderLight }]}>
              <Text style={[styles.charCountText, { color: colors.textTertiary }]}>
                {message.length} belgi
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.recipientsCard, { backgroundColor: colors.surface }]}>
          <View style={styles.recipientsLeft}>
            <View style={[styles.recipientIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="people" size={18} color={colors.primary} />
            </View>
            <View>
              <Text style={[styles.recipientsTitle, { color: colors.text }]}>
                Qabul qiluvchilar
              </Text>
              <Text style={[styles.recipientsDesc, { color: colors.textSecondary }]}>
                Barcha talabalar • 24 kishi
              </Text>
            </View>
          </View>
          <Text style={[styles.recipientsCount, { color: colors.primary }]}>5 xona</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.sendBtn,
            { backgroundColor: type === "notification" ? "#7C3AED" : colors.primary },
            (!message.trim() || sending) && styles.sendBtnDisabled,
          ]}
          onPress={handleSend}
          activeOpacity={0.85}
          disabled={!message.trim() || sending}
        >
          {sending ? (
            <>
              <MaterialCommunityIcons name="loading" size={20} color="#FFFFFF" />
              <Text style={styles.sendBtnText}>Yuborilmoqda...</Text>
            </>
          ) : (
            <>
              <Ionicons name="send" size={20} color="#FFFFFF" />
              <Text style={styles.sendBtnText}>Yuborish</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, gap: 20 },

  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 10,
  },

  typeSection: {},
  typeCards: { flexDirection: "row", gap: 12 },
  typeCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderWidth: 2,
    borderColor: "transparent",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
    position: "relative",
  },
  typeIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  typeTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  typeDesc: { fontFamily: "Inter_400Regular", fontSize: 12 },
  typeCheck: { position: "absolute", top: 10, right: 10 },

  messageSection: {},
  textAreaWrap: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  textArea: {
    padding: 16,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    minHeight: 140,
  },
  charCount: {
    padding: 10,
    paddingTop: 4,
    alignItems: "flex-end",
    borderTopWidth: 1,
  },
  charCountText: { fontFamily: "Inter_400Regular", fontSize: 12 },

  recipientsCard: {
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  recipientsLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  recipientIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  recipientsTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  recipientsDesc: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 },
  recipientsCount: { fontFamily: "Inter_700Bold", fontSize: 14 },

  sendBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  sendBtnDisabled: { opacity: 0.5, shadowOpacity: 0 },
  sendBtnText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#FFFFFF" },

  successOverlay: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  successCard: {
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    gap: 12,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  successIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  successTitle: { fontFamily: "Inter_700Bold", fontSize: 28, letterSpacing: -0.5 },
  successSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  successBtn: {
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  successBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#FFFFFF" },
});

declare module "@/constants/colors" {
  interface ColorSet {
    isDark?: boolean;
  }
}
