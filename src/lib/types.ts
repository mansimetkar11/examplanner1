export type Role = "admin" | "faculty" | "student";
export type ExamType = "Insem" | "Endsem" | "Unit Test";
export const EXAM_TYPES: ExamType[] = ["Insem", "Endsem", "Unit Test"];
export const BRANCHES = ["Computer", "IT", "ENTC", "Mechanical", "Civil"] as const;
export const YEARS = ["FE", "SE", "TE", "BE"] as const;
export const SLOTS = ["10:00 - 11:30", "14:00 - 15:30", "10:00 - 13:00", "14:00 - 17:00"] as const;

export interface Student {
  id: string;
  prn: string;
  name: string;
  branch: string;
  year: string;
  email: string;
  active: boolean;
}
export interface Faculty {
  id: string;
  empId: string;
  name: string;
  dept: string;
  designation: string;
  email: string;
}
export interface Staff {
  id: string;
  empId: string;
  name: string;
  role: string;
  email: string;
}
export interface Hall {
  id: string;
  number: string;
  name: string;
  building: string;
  floor: string;
  benches: number;
  available: boolean;
}
export interface Exam {
  id: string;
  subject: string;
  code: string;
  branch: string;
  year: string;
  semester: string;
  academicYear: string;
  type: ExamType;
  date: string; // yyyy-mm-dd
  slot: string;
  status: "Scheduled" | "Completed" | "Cancelled";
  published: boolean;
}
export interface Seat {
  hallId: string;
  bench: number; // 1-based
  pos: 1 | 2;
  studentId: string;
  examId: string;
}
export interface SeatingPlan {
  id: string;
  date: string;
  slot: string;
  type: ExamType;
  status: "Draft" | "Approved" | "Published";
  seats: Seat[];
  unseated: string[];
  createdAt: string;
}
export interface Unavailability {
  id: string;
  personId: string;
  date: string;
  slot: string; // "Full day" or a slot
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}
export interface Duty {
  id: string;
  date: string;
  slot: string;
  hallId: string;
  personId: string;
  personType: "faculty" | "staff";
  status: "Pending" | "Confirmed";
}
export interface AppNotification {
  id: string;
  audience: "all" | Role | string; // string = specific person id
  category: "Timetable" | "Seating" | "Duty" | "Schedule" | "Availability" | "General";
  title: string;
  body: string;
  createdAt: string;
  readBy: string[];
}
export interface Session {
  role: Role;
  userId: string;
  name: string;
}
export interface AppState {
  students: Student[];
  faculty: Faculty[];
  staff: Staff[];
  halls: Hall[];
  exams: Exam[];
  plans: SeatingPlan[];
  unavailability: Unavailability[];
  duties: Duty[];
  notifications: AppNotification[];
  settings: { collegeName: string; academicYear: string; defaultBenches: number };
}
