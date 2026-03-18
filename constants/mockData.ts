export type Student = {
  id: string;
  name: string;
  room_number: number;
  is_present: boolean;
};

export type Room = {
  number: number;
  students: Student[];
};

export type DutyAssignment = {
  roomNumber: number;
  isAssigned: boolean;
  isDone: boolean;
};

export type Collection = {
  id: string;
  title: string;
  amount: number;
  payments: Record<string, boolean>;
};

export const ROOMS: Room[] = [
  {
    number: 101,
    students: [
      { id: "s1", name: "Jasur Toshmatov", room_number: 101, is_present: true },
      { id: "s2", name: "Bobur Karimov", room_number: 101, is_present: true },
      { id: "s3", name: "Dilshod Yusupov", room_number: 101, is_present: false },
      { id: "s4", name: "Sardor Mirzayev", room_number: 101, is_present: true },
    ],
  },
  {
    number: 102,
    students: [
      { id: "s5", name: "Ulugbek Nazarov", room_number: 102, is_present: true },
      { id: "s6", name: "Nodir Rahimov", room_number: 102, is_present: true },
      { id: "s7", name: "Firdavs Xolmatov", room_number: 102, is_present: true },
      { id: "s8", name: "Sherzod Abdullayev", room_number: 102, is_present: false },
      { id: "s9", name: "Kamol Ergashev", room_number: 102, is_present: true },
    ],
  },
  {
    number: 103,
    students: [
      { id: "s10", name: "Otabek Ismoilov", room_number: 103, is_present: false },
      { id: "s11", name: "Zafar Qodirov", room_number: 103, is_present: true },
      { id: "s12", name: "Murod Xasanov", room_number: 103, is_present: true },
      { id: "s13", name: "Behruz Sobirov", room_number: 103, is_present: true },
      { id: "s14", name: "Ibrohim Nishonov", room_number: 103, is_present: true },
      { id: "s15", name: "Doniyor Hamidov", room_number: 103, is_present: false },
    ],
  },
  {
    number: 104,
    students: [
      { id: "s16", name: "Sanjar Tursunov", room_number: 104, is_present: true },
      { id: "s17", name: "Anvar Xoliqov", room_number: 104, is_present: true },
      { id: "s18", name: "Davron Muxtorov", room_number: 104, is_present: false },
      { id: "s19", name: "Lochinbek Rajabov", room_number: 104, is_present: true },
    ],
  },
  {
    number: 105,
    students: [
      { id: "s20", name: "Farruх Haydarov", room_number: 105, is_present: true },
      { id: "s21", name: "Akbar Mamatov", room_number: 105, is_present: true },
      { id: "s22", name: "Temur Ortiqov", room_number: 105, is_present: true },
      { id: "s23", name: "Jaloliddin Usmonov", room_number: 105, is_present: false },
      { id: "s24", name: "Mansur Baxtiyorov", room_number: 105, is_present: true },
    ],
  },
];

export const ALL_STUDENTS: Student[] = ROOMS.flatMap((r) => r.students);

export const INITIAL_DUTY: { today: DutyAssignment[]; tomorrow: DutyAssignment[] } = {
  today: ROOMS.map((r) => ({
    roomNumber: r.number,
    isAssigned: r.number === 101,
    isDone: r.number === 101,
  })),
  tomorrow: ROOMS.map((r) => ({
    roomNumber: r.number,
    isAssigned: false,
    isDone: false,
  })),
};

export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: "c1",
    title: "Xona fondi",
    amount: 50000,
    payments: Object.fromEntries(
      ALL_STUDENTS.map((s, i) => [s.id, i % 3 !== 2])
    ),
  },
];
