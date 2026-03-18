import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

type SettingRowProps = {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
};

function SettingRow({ icon, label, sublabel, right, onPress, isFirst, isLast }: SettingRowProps) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.settingRow,
        {
          backgroundColor: colors.surface,
          borderTopLeftRadius: isFirst ? 14 : 0,
          borderTopRightRadius: isFirst ? 14 : 0,
          borderBottomLeftRadius: isLast ? 14 : 0,
          borderBottomRightRadius: isLast ? 14 : 0,
          borderBottomWidth: isLast ? 0 : 1,
          borderBottomColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.settingIconWrap, { backgroundColor: colors.background }]}>
          {icon}
        </View>
        <View>
          <Text style={[styles.settingLabel, { color: colors.text }]}>{label}</Text>
          {sublabel ? (
            <Text style={[styles.settingSublabel, { color: colors.textSecondary }]}>
              {sublabel}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.settingRight}>
        {right ?? (onPress ? (
          <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
        ) : null)}
      </View>
    </TouchableOpacity>
  );
}

function SectionLabel({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{title}</Text>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [language, setLanguage] = useState<"uz" | "en">("uz");
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const handleLogout = () => {
    Alert.alert(
      "Chiqish",
      "Tizimdan chiqmoqchimisiz?",
      [
        { text: "Bekor qilish", style: "cancel" },
        {
          text: "Chiqish",
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await logout();
            router.replace("/login");
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
            paddingTop: topPad + 8,
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Sozlamalar</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomPad + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
          <View style={[styles.avatarLarge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.avatarLargeText, { color: colors.primary }]}>KM</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>
              Kamoliddin Mirzaboyev
            </Text>
            <View style={styles.profileBadge}>
              <MaterialCommunityIcons name="shield-star" size={13} color={colors.primary} />
              <Text style={[styles.profileRole, { color: colors.primary }]}>
                Qavat Sardori
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.editBtn, { backgroundColor: colors.primaryLight }]}
            onPress={() => {}}
          >
            <Feather name="edit-2" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <SectionLabel title="HISOB MA'LUMOTLARI" />
        <View style={[styles.sectionCard, { shadowColor: colors.cardShadow }]}>
          <SettingRow
            isFirst
            icon={<Ionicons name="person-outline" size={18} color={colors.primary} />}
            label="To'liq ism"
            sublabel="Kamoliddin Mirzaboyev"
          />
          <SettingRow
            icon={<Ionicons name="layers-outline" size={18} color="#8B5CF6" />}
            label="Qavat"
            sublabel="3-qavat"
          />
          <SettingRow
            icon={<MaterialCommunityIcons name="school-outline" size={18} color={colors.success} />}
            label="Universitet"
            sublabel="Toshkent Axborot Texnologiyalari Universiteti"
          />
          <SettingRow
            isLast
            icon={<MaterialCommunityIcons name="identifier" size={18} color={colors.textSecondary} />}
            label="Foydalanuvchi ID"
            sublabel="USR-2024-0031"
          />
        </View>

        <SectionLabel title="KO'RINISH" />
        <View style={[styles.sectionCard, { shadowColor: colors.cardShadow }]}>
          <SettingRow
            isFirst
            isLast
            icon={
              isDark ? (
                <Ionicons name="moon" size={18} color="#A78BFA" />
              ) : (
                <Ionicons name="sunny" size={18} color={colors.secondary} />
              )
            }
            label={isDark ? "Tungi rejim" : "Kunduzi rejimi"}
            sublabel={isDark ? "Dark mode yoqilgan" : "Light mode yoqilgan"}
            right={
              <Switch
                value={isDark}
                onValueChange={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleTheme();
                }}
                trackColor={{ false: colors.border, true: "#6D28D9" }}
                thumbColor={colors.surface}
                ios_backgroundColor={colors.border}
              />
            }
          />
        </View>

        <SectionLabel title="ILOVA SOZLAMALARI" />
        <View style={[styles.sectionCard, { shadowColor: colors.cardShadow }]}>
          <SettingRow
            isFirst
            icon={<Ionicons name="language" size={18} color={colors.secondary} />}
            label="Til"
            sublabel={language === "uz" ? "O'zbekcha" : "English"}
            right={
              <View style={styles.langToggle}>
                <TouchableOpacity
                  style={[
                    styles.langBtn,
                    language === "uz" && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setLanguage("uz");
                  }}
                >
                  <Text
                    style={[
                      styles.langBtnText,
                      { color: language === "uz" ? "#fff" : colors.textSecondary },
                    ]}
                  >
                    UZ
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.langBtn,
                    language === "en" && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setLanguage("en");
                  }}
                >
                  <Text
                    style={[
                      styles.langBtnText,
                      { color: language === "en" ? "#fff" : colors.textSecondary },
                    ]}
                  >
                    EN
                  </Text>
                </TouchableOpacity>
              </View>
            }
          />
          <SettingRow
            isLast
            icon={<Ionicons name="notifications-outline" size={18} color={colors.danger} />}
            label="Push bildirishnomalar"
            sublabel={notificationsEnabled ? "Yoqilgan" : "O'chirilgan"}
            right={
              <Switch
                value={notificationsEnabled}
                onValueChange={(v) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setNotificationsEnabled(v);
                }}
                trackColor={{ false: colors.border, true: colors.success }}
                thumbColor={colors.surface}
                ios_backgroundColor={colors.border}
              />
            }
          />
        </View>

        <SectionLabel title="ILOVA HAQIDA" />
        <View style={[styles.sectionCard, { shadowColor: colors.cardShadow }]}>
          <SettingRow
            isFirst
            icon={<Ionicons name="information-circle-outline" size={18} color={colors.textSecondary} />}
            label="Versiya"
            sublabel="v1.0.0 (MVP)"
          />
          <SettingRow
            isLast
            icon={<MaterialCommunityIcons name="shield-lock-outline" size={18} color={colors.textSecondary} />}
            label="Maxfiylik siyosati"
            onPress={() => {}}
          />
        </View>

        <TouchableOpacity
          style={[styles.logoutBtn, { borderColor: colors.danger, backgroundColor: colors.dangerLight }]}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={[styles.logoutText, { color: colors.danger }]}>Chiqish</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    shadowColor: "rgba(0,0,0,0.06)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    letterSpacing: -0.3,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: { padding: 16, gap: 8 },

  profileCard: {
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 8,
    shadowColor: "rgba(0,0,0,0.08)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarLarge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLargeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  profileInfo: { flex: 1, gap: 6 },
  profileName: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    letterSpacing: -0.3,
  },
  profileBadge: { flexDirection: "row", alignItems: "center", gap: 5 },
  profileRole: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  editBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 0.8,
    marginTop: 8,
    marginBottom: 4,
    marginLeft: 4,
  },
  sectionCard: {
    borderRadius: 14,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
    minHeight: 58,
  },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  settingIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
  settingSublabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  settingRight: { flexShrink: 0 },

  langToggle: {
    flexDirection: "row",
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  langBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
    borderWidth: 1.5,
    marginTop: 12,
  },
  logoutText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
});
