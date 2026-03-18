import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ALL_STUDENTS,
  Collection,
  DutyAssignment,
  INITIAL_COLLECTIONS,
  INITIAL_DUTY,
  Room,
  ROOMS,
  Student,
} from "@/constants/mockData";

const STORAGE_KEYS = {
  ROOMS: "joy_bor_rooms",
  DUTY: "joy_bor_duty",
  COLLECTIONS: "joy_bor_collections",
  ATTENDANCE_RECORDS: "joy_bor_attendance_records",
};

export type AttendanceRecord = {
  date: string;
  records: Record<string, boolean>;
};

type AppContextType = {
  rooms: Room[];
  duty: { today: DutyAssignment[]; tomorrow: DutyAssignment[] };
  collections: Collection[];
  attendanceRecords: AttendanceRecord[];
  allStudents: Student[];

  assignDuty: (roomNumber: number, day: "today" | "tomorrow") => void;
  markDutyDone: (roomNumber: number) => void;

  saveAttendance: (records: Record<string, boolean>) => void;

  addCollection: (title: string, amount: number) => void;
  togglePayment: (collectionId: string, studentId: string) => void;

  isLoaded: boolean;
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [rooms, setRooms] = useState<Room[]>(ROOMS);
  const [duty, setDuty] = useState(INITIAL_DUTY);
  const [collections, setCollections] = useState<Collection[]>(INITIAL_COLLECTIONS);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [roomsData, dutyData, collectionsData, attendanceData] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.ROOMS),
          AsyncStorage.getItem(STORAGE_KEYS.DUTY),
          AsyncStorage.getItem(STORAGE_KEYS.COLLECTIONS),
          AsyncStorage.getItem(STORAGE_KEYS.ATTENDANCE_RECORDS),
        ]);
        if (roomsData) setRooms(JSON.parse(roomsData));
        if (dutyData) setDuty(JSON.parse(dutyData));
        if (collectionsData) setCollections(JSON.parse(collectionsData));
        if (attendanceData) setAttendanceRecords(JSON.parse(attendanceData));
      } catch {}
      setIsLoaded(true);
    };
    load();
  }, []);

  const persist = useCallback(async (key: string, value: unknown) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, []);

  const assignDuty = useCallback(
    (roomNumber: number, day: "today" | "tomorrow") => {
      setDuty((prev) => {
        const updated = {
          ...prev,
          [day]: prev[day].map((d) =>
            d.roomNumber === roomNumber
              ? { ...d, isAssigned: true, isDone: false }
              : { ...d, isAssigned: false }
          ),
        };
        persist(STORAGE_KEYS.DUTY, updated);
        return updated;
      });
    },
    [persist]
  );

  const markDutyDone = useCallback(
    (roomNumber: number) => {
      setDuty((prev) => {
        const updated = {
          ...prev,
          today: prev.today.map((d) =>
            d.roomNumber === roomNumber ? { ...d, isDone: true } : d
          ),
        };
        persist(STORAGE_KEYS.DUTY, updated);
        return updated;
      });
    },
    [persist]
  );

  const saveAttendance = useCallback(
    (records: Record<string, boolean>) => {
      const today = new Date().toISOString().split("T")[0];
      setAttendanceRecords((prev) => {
        const existing = prev.findIndex((r) => r.date === today);
        let updated: AttendanceRecord[];
        if (existing >= 0) {
          updated = prev.map((r, i) => (i === existing ? { date: today, records } : r));
        } else {
          updated = [{ date: today, records }, ...prev];
        }
        persist(STORAGE_KEYS.ATTENDANCE_RECORDS, updated);

        setRooms((prevRooms) => {
          const newRooms = prevRooms.map((room) => ({
            ...room,
            students: room.students.map((s) => ({
              ...s,
              is_present: records[s.id] ?? s.is_present,
            })),
          }));
          persist(STORAGE_KEYS.ROOMS, newRooms);
          return newRooms;
        });

        return updated;
      });
    },
    [persist]
  );

  const addCollection = useCallback(
    (title: string, amount: number) => {
      const newCollection: Collection = {
        id: `c_${Date.now()}`,
        title,
        amount,
        payments: Object.fromEntries(ALL_STUDENTS.map((s) => [s.id, false])),
      };
      setCollections((prev) => {
        const updated = [...prev, newCollection];
        persist(STORAGE_KEYS.COLLECTIONS, updated);
        return updated;
      });
    },
    [persist]
  );

  const togglePayment = useCallback(
    (collectionId: string, studentId: string) => {
      setCollections((prev) => {
        const updated = prev.map((c) =>
          c.id === collectionId
            ? {
                ...c,
                payments: { ...c.payments, [studentId]: !c.payments[studentId] },
              }
            : c
        );
        persist(STORAGE_KEYS.COLLECTIONS, updated);
        return updated;
      });
    },
    [persist]
  );

  return (
    <AppContext.Provider
      value={{
        rooms,
        duty,
        collections,
        attendanceRecords,
        allStudents: ALL_STUDENTS,
        assignDuty,
        markDutyDone,
        saveAttendance,
        addCollection,
        togglePayment,
        isLoaded,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
