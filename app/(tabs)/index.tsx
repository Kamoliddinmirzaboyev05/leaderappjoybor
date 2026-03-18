import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppHeader } from "@/components/AppHeader";
import { PageWrapper } from "@/components/PageWrapper";
import { ColorSet } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
  bgColor,
  colors,
  index = 0,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  color: string;
  bgColor: string;
  colors: ColorSet;
  index?: number;
}) {
  return (
    <Animated.View 
      entering={FadeInDown.delay(index * 100).springify()}
      style={[styles.statCard, { flex: 1, backgroundColor: colors.surface }]}
    >
      <View style={[styles.statIcon, { backgroundColor: bgColor }]}>{icon}</View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
      {sub ? <Text style={[styles.statSub, { color }]}>{sub}</Text> : null}
    </Animated.View>
  );
}

function RoomStatusRow({
  room,
  colors,
}: {
  room: { number: number; students: { is_present: boolean }[] };
  colors: ColorSet;
}) {
  const present = room.students.filter((s) => s.is_present).length;
  const total = room.students.length;
  const pct = total > 0 ? (present / total) * 100 : 0;

  return (
    <View style={styles.roomRow}>
      <View style={[styles.roomBadge, { backgroundColor: colors.primaryLight }]}>
        <Text style={[styles.roomBadgeText, { color: colors.primary }]}>
          {room.number}-xona
        </Text>
      </View>
      <View style={styles.progressWrap}>
        <View style={[styles.progressBg, { backgroundColor: colors.borderLight }]}>
          <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: colors.primary }]} />
        </View>
      </View>
      <Text style={[styles.roomCount, { color: colors.text }]}>
        {present}/{total}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { rooms, collections, duty } = useApp();
  const { colors, isDark } = useTheme();
  const isWeb = Platform.OS === "web";

  const stats = useMemo(() => {
    const totalStudents = rooms.reduce((acc, r) => acc + r.students.length, 0);
    const presentToday = rooms.reduce(
      (acc, r) => acc + r.students.filter((s) => s.is_present).length,
      0
    );
    const attendancePct =
      totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0;

    let totalExpected = 0;
    let totalCollected = 0;
    collections.forEach((c) => {
      const keys = Object.keys(c.payments);
      totalExpected += keys.length * c.amount;
      totalCollected += Object.values(c.payments).filter(Boolean).length * c.amount;
    });
    const collectionPct =
      totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;

    const todayDutyDone = duty.today.filter((d) => d.isDone).length;

    return {
      totalStudents,
      presentToday,
      attendancePct,
      collectionPct,
      totalCollected,
      totalExpected,
      todayDutyDone,
    };
  }, [rooms, collections, duty]);

  const bottomPad = isWeb ? 34 : insets.bottom;
  const today = new Date().toLocaleDateString("uz-UZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <PageWrapper style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader subtitle={today} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 90 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Umumiy ko'rsatkichlar
          </Text>
          <View style={styles.statsRow}>
            <StatCard
              colors={colors}
              icon={<Ionicons name="people" size={22} color={colors.primary} />}
              label="Jami talabalar"
              value={`${stats.totalStudents}`}
              sub="Barcha xonalar"
              color={colors.primary}
              bgColor={colors.primaryLight}
              index={0}
            />
            <StatCard
              colors={colors}
              icon={<Ionicons name="checkmark-circle" size={22} color={colors.success} />}
              label="Davomat"
              value={`${stats.attendancePct}%`}
              sub={`${stats.presentToday} bor`}
              color={colors.success}
              bgColor={colors.successLight}
              index={1}
            />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              colors={colors}
              icon={<FontAwesome5 name="money-bill-wave" size={18} color={colors.secondary} />}
              label="Yig'im"
              value={`${stats.collectionPct}%`}
              sub={`${(stats.totalCollected / 1000).toFixed(0)}K / ${(stats.totalExpected / 1000).toFixed(0)}K`}
              color={colors.secondary}
              bgColor={colors.warningLight}
              index={2}
            />
            <StatCard
              colors={colors}
              icon={<MaterialCommunityIcons name="calendar-check" size={22} color="#8B5CF6" />}
              label="Navbat bajarildi"
              value={`${stats.todayDutyDone}/${rooms.length}`}
              sub="Bugun"
              color="#8B5CF6"
              bgColor={isDark ? "#2D1B69" : "#EDE9FE"}
              index={3}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Xonalar holati
          </Text>
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            {rooms.map((room, i) => (
              <View key={room.number}>
                <RoomStatusRow room={room} colors={colors} />
                {i < rooms.length - 1 && (
                  <View style={[styles.rowDivider, { backgroundColor: colors.borderLight }]} />
                )}
              </View>
            ))}
          </View>
        </View>

        {collections.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              Yig'imlar holati
            </Text>
            {collections.map((c) => {
              const paid = Object.values(c.payments).filter(Boolean).length;
              const total = Object.keys(c.payments).length;
              const pct = total > 0 ? (paid / total) * 100 : 0;
              return (
                <View key={c.id} style={[styles.card, { backgroundColor: colors.surface }]}>
                  <View style={styles.collectionHeader}>
                    <Text style={[styles.collectionTitle, { color: colors.text }]}>
                      {c.title}
                    </Text>
                    <Text style={[styles.collectionAmount, { color: colors.textSecondary }]}>
                      {c.amount.toLocaleString()} so'm
                    </Text>
                  </View>
                  <View style={styles.collectionProgress}>
                    <View style={[styles.progressBg, { backgroundColor: colors.borderLight }]}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${pct}%`, backgroundColor: colors.secondary },
                        ]}
                      />
                    </View>
                    <Text style={[styles.collectionSub, { color: colors.textSecondary }]}>
                      {paid}/{total} talaba to'ladi • {Math.round(pct)}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </PageWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 4 },

  section: { marginBottom: 16 },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    letterSpacing: 0.3,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 12 },

  statCard: {
    borderRadius: 16,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  statSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 4,
  },

  card: {
    borderRadius: 16,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 10,
  },

  roomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 6,
  },
  roomBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    minWidth: 72,
    alignItems: "center",
  },
  roomBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  progressWrap: { flex: 1 },
  progressBg: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  roomCount: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    minWidth: 30,
    textAlign: "right",
  },
  rowDivider: { height: 1, marginVertical: 2 },

  collectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  collectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  collectionAmount: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  collectionProgress: { gap: 6 },
  collectionSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
});

