import { Ionicons, FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppHeader } from "@/components/AppHeader";
import { PageWrapper } from "@/components/PageWrapper";
import { ColorSet } from "@/constants/colors";
import { Collection } from "@/constants/mockData";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";

function NewCollectionModal({
  visible,
  onClose,
  colors,
}: {
  visible: boolean;
  onClose: () => void;
  colors: ColorSet;
}) {
  const { addCollection } = useApp();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const insets = useSafeAreaInsets();

  const handleCreate = () => {
    const num = parseInt(amount.replace(/\D/g, ""), 10);
    if (!title.trim() || isNaN(num) || num <= 0) {
      Alert.alert("Xato", "Nomi va summani to'g'ri kiriting");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addCollection(title.trim(), num);
    setTitle("");
    setAmount("");
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <View
          style={[
            styles.modalSheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: insets.bottom + 16,
            },
          ]}
        >
          <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
          <Text style={[styles.modalTitle, { color: colors.text }]}>Yangi yig'im</Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Yig'im nomi
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Masalan: Xona fondi"
              placeholderTextColor={colors.textTertiary}
              value={title}
              onChangeText={setTitle}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Summa (so'm)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="50000"
              placeholderTextColor={colors.textTertiary}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
          </View>

          <TouchableOpacity
            style={[styles.createBtn, { backgroundColor: colors.primary }]}
            onPress={handleCreate}
            activeOpacity={0.85}
          >
            <Ionicons name="add-circle" size={20} color="#FFFFFF" />
            <Text style={styles.createBtnText}>Yaratish</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

function CollectionDetail({
  collection,
  onClose,
  colors,
}: {
  collection: Collection;
  onClose: () => void;
  colors: ColorSet;
}) {
  const { rooms, togglePayment } = useApp();
  const insets = useSafeAreaInsets();

  const paid = Object.values(collection.payments).filter(Boolean).length;
  const total = Object.keys(collection.payments).length;
  const totalAmount = paid * collection.amount;
  const expectedAmount = total * collection.amount;
  const pct = total > 0 ? Math.round((paid / total) * 100) : 0;

  return (
    <Modal visible={true} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.detailContainer, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.detailHeader,
            {
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <TouchableOpacity
            onPress={onClose}
            style={[styles.backBtn, { backgroundColor: colors.background }]}
          >
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.detailTitle, { color: colors.text }]} numberOfLines={1}>
            {collection.title}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItemCenter}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Yig'ilgan
              </Text>
              <Text style={[styles.summaryAmount, { color: colors.success }]}>
                {totalAmount.toLocaleString()} so'm
              </Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItemCenter}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Kutilayotgan
              </Text>
              <Text style={[styles.summaryAmount, { color: colors.text }]}>
                {expectedAmount.toLocaleString()} so'm
              </Text>
            </View>
          </View>
          <View style={styles.progressBarWrap}>
            <View style={[styles.progressBg, { backgroundColor: colors.borderLight }]}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${pct}%`, backgroundColor: colors.primary },
                ]}
              />
            </View>
            <Text style={[styles.pctText, { color: colors.textSecondary }]}>
              {pct}% • {paid}/{total} talaba
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
        >
          {rooms.map((room) => (
            <View key={room.number} style={styles.roomSection}>
              <View style={[styles.roomBadge, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.roomBadgeText, { color: colors.primary }]}>
                  {room.number}-xona
                </Text>
              </View>
              <View style={[styles.card, { backgroundColor: colors.surface }]}>
                {room.students.map((student, i) => {
                  const hasPaid = collection.payments[student.id] ?? false;
                  return (
                    <View key={student.id}>
                      <View style={styles.paymentRow}>
                        <View style={styles.paymentLeft}>
                          <View
                            style={[
                              styles.studentAvatar,
                              { backgroundColor: colors.primaryLight },
                            ]}
                          >
                            <Text style={[styles.studentInitial, { color: colors.primary }]}>
                              {student.name.charAt(0)}
                            </Text>
                          </View>
                          <View>
                            <Text style={[styles.paymentName, { color: colors.text }]}>
                              {student.name}
                            </Text>
                            <Text
                              style={[
                                styles.paymentStatus,
                                { color: hasPaid ? colors.success : colors.danger },
                              ]}
                            >
                              {hasPaid ? "To'ladi" : "To'lamadi"}
                            </Text>
                          </View>
                        </View>
                        <Switch
                          value={hasPaid}
                          onValueChange={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            togglePayment(collection.id, student.id);
                          }}
                          trackColor={{ false: colors.borderLight, true: colors.success }}
                          thumbColor={colors.surface}
                          ios_backgroundColor={colors.borderLight}
                        />
                      </View>
                      {i < room.students.length - 1 && (
                        <View style={[styles.rowDivider, { backgroundColor: colors.borderLight }]} />
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

function CollectionCard({
  collection,
  onPress,
  colors,
}: {
  collection: Collection;
  onPress: () => void;
  colors: ColorSet;
}) {
  const paid = Object.values(collection.payments).filter(Boolean).length;
  const total = Object.keys(collection.payments).length;
  const pct = total > 0 ? Math.round((paid / total) * 100) : 0;

  const barColor =
    pct >= 80 ? colors.success : pct >= 50 ? colors.secondary : colors.danger;

  return (
    <TouchableOpacity
      style={[styles.collectionCard, { backgroundColor: colors.surface }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.collectionCardTop}>
        <View style={[styles.collectionIconWrap, { backgroundColor: colors.warningLight }]}>
          <FontAwesome5 name="money-bill-wave" size={18} color={colors.secondary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.collectionName, { color: colors.text }]}>
            {collection.title}
          </Text>
          <Text style={[styles.collectionAmountText, { color: colors.textSecondary }]}>
            {collection.amount.toLocaleString()} so'm / kishi
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
      </View>
      <View style={styles.collectionProgressWrap}>
        <View style={[styles.progressBg, { backgroundColor: colors.borderLight }]}>
          <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: barColor }]} />
        </View>
        <View style={styles.collectionMeta}>
          <Text style={[styles.collectionMetaText, { color: colors.textSecondary }]}>
            {paid}/{total} to'ladi
          </Text>
          <Text style={[styles.collectionPct, { color: barColor }]}>{pct}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function CollectionsScreen() {
  const insets = useSafeAreaInsets();
  const { collections } = useApp();
  const { colors } = useTheme();
  const [showNew, setShowNew] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  return (
    <PageWrapper style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Yig'imlar" />

      {collections.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.borderLight }]}>
            <MaterialCommunityIcons name="cash-multiple" size={48} color={colors.textTertiary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Yig'imlar yo'q</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Yangi yig'im yaratib talabalarning to'lovlarini kuzating
          </Text>
          <TouchableOpacity
            style={[styles.newBtn, { backgroundColor: colors.primary }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setShowNew(true);
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="add-circle" size={20} color="#FFFFFF" />
            <Text style={styles.newBtnText}>Yangi yig'im</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 90 }]}
          showsVerticalScrollIndicator={false}
        >
          {collections.map((c) => (
            <CollectionCard
              key={c.id}
              collection={c}
              onPress={() => setSelectedCollection(c)}
              colors={colors}
            />
          ))}
        </ScrollView>
      )}

      {collections.length > 0 && (
        <View style={[styles.fabContainer, { bottom: bottomPad + 90 }]}>
          <TouchableOpacity
            style={[styles.fab, { backgroundColor: colors.primary }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setShowNew(true);
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={26} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}

      <NewCollectionModal
        visible={showNew}
        onClose={() => setShowNew(false)}
        colors={colors}
      />

      {selectedCollection && (
        <CollectionDetail
          collection={
            collections.find((c) => c.id === selectedCollection.id) ?? selectedCollection
          }
          onClose={() => setSelectedCollection(null)}
          colors={colors}
        />
      )}
    </PageWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, gap: 12 },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  emptySubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  newBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#FFFFFF" },

  collectionCard: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  collectionCardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  collectionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  collectionName: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  collectionAmountText: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  collectionProgressWrap: { gap: 6 },
  progressBg: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 4 },
  collectionMeta: { flexDirection: "row", justifyContent: "space-between" },
  collectionMetaText: { fontFamily: "Inter_400Regular", fontSize: 12 },
  collectionPct: { fontFamily: "Inter_700Bold", fontSize: 13 },

  fabContainer: { position: "absolute", right: 20 },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 16,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 4,
  },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  inputGroup: { gap: 6 },
  inputLabel: { fontFamily: "Inter_500Medium", fontSize: 13 },
  input: {
    borderRadius: 12,
    padding: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    borderWidth: 1,
  },
  createBtn: {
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
  createBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#FFFFFF" },

  detailContainer: { flex: 1 },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingTop: Platform.OS === "ios" ? 60 : 24,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  detailTitle: {
    flex: 1,
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    textAlign: "center",
    marginHorizontal: 8,
  },

  summaryCard: {
    margin: 16,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-around" },
  summaryItemCenter: { alignItems: "center", gap: 4 },
  summaryLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },
  summaryAmount: { fontFamily: "Inter_700Bold", fontSize: 16 },
  summaryDivider: { width: 1, height: "100%" },
  progressBarWrap: { gap: 6 },
  pctText: { fontFamily: "Inter_500Medium", fontSize: 12, textAlign: "center" },

  listContent: { paddingHorizontal: 16, paddingTop: 4, gap: 12 },
  roomSection: { gap: 8 },
  roomBadge: {
    alignSelf: "flex-start",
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
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  paymentLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  studentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  studentInitial: { fontFamily: "Inter_700Bold", fontSize: 15 },
  paymentName: { fontFamily: "Inter_500Medium", fontSize: 14 },
  paymentStatus: { fontFamily: "Inter_500Medium", fontSize: 12, marginTop: 2 },
  rowDivider: { height: 1, marginHorizontal: 8 },
});
