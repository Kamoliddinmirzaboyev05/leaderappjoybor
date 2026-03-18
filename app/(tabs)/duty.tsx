import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppHeader } from "@/components/AppHeader";
import { PageWrapper } from "@/components/PageWrapper";
import { ColorSet } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";
import { DutyAssignment } from "@/constants/mockData";

type DutyCardProps = {
  assignment: DutyAssignment;
  day: "today" | "tomorrow";
  onAssign: () => void;
  onMarkDone: () => void;
  colors: ColorSet;
};

function DutyCard({ assignment, day, onAssign, onMarkDone, colors }: DutyCardProps) {
  const { isAssigned, isDone, roomNumber } = assignment;

  const borderColor = isDone
    ? colors.success
    : isAssigned
    ? colors.primary
    : "transparent";

  const badgeBg = isDone
    ? colors.successLight
    : isAssigned
    ? colors.primaryLight
    : colors.borderLight;

  const badgeText = isDone
    ? colors.success
    : isAssigned
    ? colors.primary
    : colors.textSecondary;

  return (
    <View
      style={[
        styles.dutyCard,
        { backgroundColor: colors.surface, borderLeftColor: borderColor },
      ]}
    >
      <View style={styles.cardLeft}>
        <View style={[styles.roomBadge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.roomBadgeText, { color: badgeText }]}>
            {roomNumber}-xona
          </Text>
        </View>

        <View style={styles.statusRow}>
          {isDone ? (
            <View style={styles.statusGroup}>
              <Ionicons name="checkmark-circle" size={14} color={colors.success} />
              <Text style={[styles.statusText, { color: colors.success }]}>Bajarildi</Text>
            </View>
          ) : isAssigned ? (
            <View style={styles.statusGroup}>
              <MaterialCommunityIcons name="clock-outline" size={14} color={colors.primary} />
              <Text style={[styles.statusText, { color: colors.primary }]}>Navbatda</Text>
            </View>
          ) : (
            <View style={styles.statusGroup}>
              <MaterialCommunityIcons name="minus-circle-outline" size={14} color={colors.textTertiary} />
              <Text style={[styles.statusText, { color: colors.textTertiary }]}>Kutilmoqda</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.assignBtn, { backgroundColor: colors.primaryLight }]}
          onPress={onAssign}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="calendar-edit" size={14} color={colors.primary} />
          <Text style={[styles.assignBtnText, { color: colors.primary }]}>Belgilash</Text>
        </TouchableOpacity>

        {day === "today" && isAssigned && !isDone && (
          <TouchableOpacity
            style={[styles.doneBtn, { backgroundColor: colors.success }]}
            onPress={onMarkDone}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark" size={14} color="#FFFFFF" />
            <Text style={styles.doneBtnText}>Bajarildi</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function DutyScreen() {
  const insets = useSafeAreaInsets();
  const { duty, assignDuty, markDutyDone } = useApp();
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<"today" | "tomorrow">("today");
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const handleAssign = (roomNumber: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    assignDuty(roomNumber, activeTab);
  };

  const handleMarkDone = (roomNumber: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markDutyDone(roomNumber);
  };

  const assignments = activeTab === "today" ? duty.today : duty.tomorrow;
  const assignedCount = assignments.filter((a) => a.isAssigned).length;
  const doneCount = assignments.filter((a) => a.isDone).length;

  return (
    <PageWrapper style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Navbatchilik" />

      <View style={styles.tabsWrap}>
        <View style={[styles.tabs, { backgroundColor: colors.surface }]}>
          {(["today", "tomorrow"] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && { backgroundColor: colors.primary }]}
              onPress={() => {
                Haptics.selectionAsync();
                setActiveTab(tab);
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === tab ? colors.textInverse : colors.textSecondary },
                ]}
              >
                {tab === "today" ? "Bugun" : "Ertaga"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.summaryBar, { backgroundColor: colors.surface }]}>
        <View style={styles.summaryItem}>
          <View style={[styles.summaryDot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
            Belgilangan:{" "}
            <Text style={[styles.summaryValue, { color: colors.primary }]}>
              {assignedCount}
            </Text>
          </Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <View style={[styles.summaryDot, { backgroundColor: colors.success }]} />
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
            Bajarildi:{" "}
            <Text style={[styles.summaryValue, { color: colors.success }]}>
              {doneCount}
            </Text>
          </Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <View style={[styles.summaryDot, { backgroundColor: colors.textTertiary }]} />
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
            Jami:{" "}
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {assignments.length}
            </Text>
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 90 }]}
        showsVerticalScrollIndicator={false}
      >
        {assignments.map((assignment) => (
          <DutyCard
            key={`${assignment.roomNumber}-${activeTab}`}
            assignment={assignment}
            day={activeTab}
            onAssign={() => handleAssign(assignment.roomNumber)}
            onMarkDone={() => handleMarkDone(assignment.roomNumber)}
            colors={colors}
          />
        ))}
      </ScrollView>
    </PageWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, gap: 12 },

  tabsWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  tabs: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 9,
  },
  tabText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },

  summaryBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  summaryItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
  },
  summaryDot: { width: 8, height: 8, borderRadius: 4 },
  summaryLabel: { fontFamily: "Inter_400Regular", fontSize: 13 },
  summaryValue: { fontFamily: "Inter_700Bold", fontSize: 14 },
  summaryDivider: { width: 1, height: 18 },

  dutyCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
    borderLeftWidth: 4,
  },
  cardLeft: { flex: 1, gap: 8 },
  roomBadge: {
    alignSelf: "flex-start",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  roomBadgeText: { fontFamily: "Inter_700Bold", fontSize: 15 },
  statusRow: { flexDirection: "row", alignItems: "center" },
  statusGroup: { flexDirection: "row", alignItems: "center", gap: 5 },
  statusText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  cardActions: { gap: 8, alignItems: "flex-end" },
  assignBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  assignBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  doneBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 7,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  doneBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: "#FFFFFF" },
});
