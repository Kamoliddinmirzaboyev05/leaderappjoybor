import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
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
import { Student } from "@/constants/mockData";

function HistoryCard({
  date,
  records,
  colors,
}: {
  date: string;
  records: Record<string, boolean>;
  colors: ColorSet;
}) {
  const { allStudents } = useApp();
  const present = Object.values(records).filter(Boolean).length;
  const total = allStudents.length;
  const pct = total > 0 ? Math.round((present / total) * 100) : 0;

  const formattedDate = new Date(date).toLocaleDateString("uz-UZ", {
    day: "numeric",
    month: "long",
  });

  return (
    <View style={[styles.historyCard, { backgroundColor: colors.surface }]}>
      <View style={styles.historyLeft}>
        <View style={styles.historyDateBadge}>
          <Ionicons name="calendar-outline" size={14} color={colors.primary} />
          <Text style={[styles.historyDate, { color: colors.text }]}>{formattedDate}</Text>
        </View>
        <Text style={[styles.historyStats, { color: colors.textSecondary }]}>
          {present} bor • {total - present} yo'q
        </Text>
      </View>
      <Text
        style={[
          styles.historyPct,
          {
            color:
              pct >= 80 ? colors.success : pct >= 60 ? colors.secondary : colors.danger,
          },
        ]}
      >
        {pct}%
      </Text>
    </View>
  );
}

function StudentToggle({
  student,
  isPresent,
  onToggle,
  colors,
}: {
  student: Student;
  isPresent: boolean;
  onToggle: () => void;
  colors: ColorSet;
}) {
  return (
    <View style={styles.studentRow}>
      <View style={[styles.studentAvatar, { backgroundColor: colors.primaryLight }]}>
        <Text style={[styles.studentInitial, { color: colors.primary }]}>
          {student.name.charAt(0)}
        </Text>
      </View>
      <Text style={[styles.studentName, { color: colors.text }]}>{student.name}</Text>
      <View
        style={[styles.toggleGroup, { borderColor: colors.border }]}
      >
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            { backgroundColor: isPresent ? colors.success : colors.borderLight },
          ]}
          onPress={() => {
            if (!isPresent) {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onToggle();
            }
          }}
          activeOpacity={0.8}
        >
          <Ionicons
            name="checkmark"
            size={14}
            color={isPresent ? "#FFFFFF" : colors.textTertiary}
          />
          <Text style={[styles.toggleBtnText, { color: isPresent ? "#FFFFFF" : colors.textTertiary }]}>
            Bor
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            { backgroundColor: !isPresent ? colors.danger : colors.borderLight },
          ]}
          onPress={() => {
            if (isPresent) {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onToggle();
            }
          }}
          activeOpacity={0.8}
        >
          <Ionicons
            name="close"
            size={14}
            color={!isPresent ? "#FFFFFF" : colors.textTertiary}
          />
          <Text style={[styles.toggleBtnText, { color: !isPresent ? "#FFFFFF" : colors.textTertiary }]}>
            Yo'q
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function AttendanceScreen() {
  const insets = useSafeAreaInsets();
  const { rooms, attendanceRecords, saveAttendance, allStudents } = useApp();
  const { colors } = useTheme();
  const [isActive, setIsActive] = useState(false);
  const [currentRecords, setCurrentRecords] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const startAttendance = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const initial = Object.fromEntries(allStudents.map((s) => [s.id, s.is_present]));
    setCurrentRecords(initial);
    setIsActive(true);
    setSaved(false);
  };

  const toggleStudent = (studentId: string) => {
    setCurrentRecords((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveAttendance(currentRecords);
    setSaved(true);
    setTimeout(() => {
      setIsActive(false);
      setSaved(false);
    }, 1200);
  };

  const presentCount = useMemo(
    () => Object.values(currentRecords).filter(Boolean).length,
    [currentRecords]
  );
  const totalCount = allStudents.length;

  return (
    <PageWrapper style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Davomat" />
      {!isActive ? (
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 90 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.historyHeader, { backgroundColor: colors.surface }]}>
            <View style={[styles.historyIcon, { backgroundColor: colors.primaryLight }]}>
              <MaterialCommunityIcons name="clipboard-list" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.historyTitle, { color: colors.text }]}>Davomat Tarixi</Text>
            <Text style={[styles.historySubtitle, { color: colors.textSecondary }]}>
              Bugungi davomat olish uchun tugmani bosing
            </Text>
            <TouchableOpacity
              style={[styles.startBtn, { backgroundColor: colors.primary }]}
              onPress={startAttendance}
              activeOpacity={0.85}
            >
              <Ionicons name="add-circle" size={20} color="#FFFFFF" />
              <Text style={styles.startBtnText}>Davomat Olish</Text>
            </TouchableOpacity>
          </View>

          {attendanceRecords.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="calendar-blank" size={48} color={colors.textTertiary} />
              <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                Hali davomat olinmagan
              </Text>
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                O'tgan davomatlar
              </Text>
              {attendanceRecords.map((rec) => (
                <HistoryCard key={rec.date} date={rec.date} records={rec.records} colors={colors} />
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          <View style={[styles.attendanceSummaryBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
            <Text style={[styles.summaryText, { color: colors.text }]}>
              Bor:{" "}
              <Text style={{ color: colors.success, fontFamily: "Inter_700Bold" }}>
                {presentCount}
              </Text>{" "}
              / {totalCount}
            </Text>
            <Text style={[styles.summaryText, { color: colors.text }]}>
              Yo'q:{" "}
              <Text style={{ color: colors.danger, fontFamily: "Inter_700Bold" }}>
                {totalCount - presentCount}
              </Text>
            </Text>
          </View>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 120 }]}
            showsVerticalScrollIndicator={false}
          >
            {rooms.map((room) => (
              <View key={room.number} style={styles.roomSection}>
                <View style={styles.roomHeaderRow}>
                  <View style={[styles.roomBadge, { backgroundColor: colors.primaryLight }]}>
                    <Text style={[styles.roomBadgeText, { color: colors.primary }]}>
                      {room.number}-xona
                    </Text>
                  </View>
                </View>
                <View style={[styles.card, { backgroundColor: colors.surface }]}>
                  {room.students.map((student, i) => (
                    <View key={student.id}>
                      <StudentToggle
                        student={student}
                        isPresent={currentRecords[student.id] ?? student.is_present}
                        onToggle={() => toggleStudent(student.id)}
                        colors={colors}
                      />
                      {i < room.students.length - 1 && (
                        <View style={[styles.divider, { backgroundColor: colors.borderLight }]} />
                      )}
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>

          <View
            style={[
              styles.saveContainer,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                paddingBottom: bottomPad + 90,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.saveBtn,
                { backgroundColor: saved ? colors.success : colors.primary },
              ]}
              onPress={handleSave}
              activeOpacity={0.85}
              disabled={saved}
            >
              <Ionicons name={saved ? "checkmark-circle" : "save"} size={20} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>{saved ? "Saqlandi!" : "Saqlash"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setIsActive(false)}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>
                Bekor qilish
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </PageWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 12 },

  historyHeader: {
    margin: 16,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 10,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  historyIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  historyTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  historySubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#FFFFFF" },

  emptyState: { alignItems: "center", gap: 12, paddingTop: 32 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 15 },

  section: { gap: 10 },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    letterSpacing: 0.3,
    textTransform: "uppercase",
    marginBottom: 2,
  },

  historyCard: {
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  historyLeft: { gap: 4 },
  historyDateBadge: { flexDirection: "row", alignItems: "center", gap: 6 },
  historyDate: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  historyStats: { fontFamily: "Inter_400Regular", fontSize: 13 },
  historyPct: { fontFamily: "Inter_700Bold", fontSize: 22 },

  attendanceSummaryBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 14,
    borderBottomWidth: 1,
  },
  summaryText: { fontFamily: "Inter_500Medium", fontSize: 15 },

  roomSection: { gap: 8 },
  roomHeaderRow: { flexDirection: "row", alignItems: "center" },
  roomBadge: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  roomBadgeText: { fontFamily: "Inter_700Bold", fontSize: 13 },

  card: {
    borderRadius: 16,
    padding: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },

  studentRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    gap: 12,
  },
  studentAvatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  studentInitial: { fontFamily: "Inter_700Bold", fontSize: 15 },
  studentName: { fontFamily: "Inter_500Medium", fontSize: 14, flex: 1 },
  toggleGroup: {
    flexDirection: "row",
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
  },
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  toggleBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },

  divider: { height: 1, marginHorizontal: 8 },

  saveContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    gap: 10,
    borderTopWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 10,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingVertical: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#FFFFFF" },
  cancelBtn: { alignItems: "center", paddingVertical: 10 },
  cancelBtnText: { fontFamily: "Inter_500Medium", fontSize: 14 },
});
