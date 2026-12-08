import type { AppState, Exam, Faculty, Hall, Staff, Student } from "../types";

// Demo data only. Replace with backend queries when a database is connected.
const FIRST = ["Aarav", "Ishita", "Rohan", "Sneha", "Kunal", "Priya", "Aditya", "Neha", "Siddharth", "Ananya", "Varun", "Pooja", "Yash", "Riya"];
const LAST = ["Patil", "Kulkarni", "Deshmukh", "Joshi", "Shinde", "Pawar", "Jadhav", "More", "Gaikwad", "Bhosale", "Chavan", "Naik", "Sawant", "Kale"];
const BR_CODE: Record<string, string> = { Computer: "CS", IT: "IT", ENTC: "EC", Mechanical: "ME", Civil: "CV" };

export function makeSeed(): AppState {
  const students: Student[] = [];
  const branches = ["Computer", "IT", "ENTC", "Mechanical", "Civil"];
  const years = ["SE", "TE"];
  let n = 0;
  branches.forEach((b, bi) =>
    years.forEach((y, yi) => {
      for (let i = 0; i < 14; i++) {
        n++;
        const first = FIRST[(i + bi * 3 + yi) % FIRST.length];
        const last = LAST[(i * 5 + bi + yi * 2) % LAST.length];
        const prn = `72${yi === 0 ? "24" : "23"}${BR_CODE[b]}${String(i + 1).padStart(3, "0")}`;
        students.push({
          id: `s${n}`,
          prn,
          name: `${first} ${last}`,
          branch: b,
          year: y,
          email: `${first.toLowerCase()}.${last.toLowerCase()}${n}@student.examplanner.edu`,
          active: true,
        });
      }
    }),
  );

  const fNames = [
    ["Dr. Meera Kulkarni", "Computer", "Professor"],
    ["Prof. Rajesh Patil", "Computer", "Assistant Professor"],
    ["Prof. Swati Joshi", "Computer", "Assistant Professor"],
    ["Dr. Anil Deshpande", "IT", "Associate Professor"],
    ["Prof. Kavita More", "IT", "Assistant Professor"],
    ["Dr. Sunil Pawar", "ENTC", "Professor"],
    ["Prof. Nikita Shah", "ENTC", "Assistant Professor"],
    ["Dr. Vivek Jadhav", "Mechanical", "Associate Professor"],
    ["Prof. Amol Shinde", "Mechanical", "Assistant Professor"],
    ["Dr. Rekha Naik", "Civil", "Professor"],
    ["Prof. Sagar Chavan", "Civil", "Assistant Professor"],
  ];
  const faculty: Faculty[] = fNames.map(([name, dept, designation], i) => ({
    id: `f${i + 1}`,
    empId: `FAC${String(101 + i)}`,
    name,
    dept,
    designation,
    email:
      i === 0
        ? "faculty@examplanner.edu"
        : `${name.split(" ").slice(-1)[0].toLowerCase()}.${i}@examplanner.edu`,
  }));

  const staff: Staff[] = [
    ["Mr. Ganesh Wagh", "Lab Assistant"],
    ["Ms. Shubhangi Kale", "Office Clerk"],
    ["Mr. Prakash Sonawane", "Exam Section Assistant"],
    ["Mr. Dinesh Gore", "Lab Assistant"],
  ].map(([name, role], i) => ({
    id: `st${i + 1}`,
    empId: `NTS${201 + i}`,
    name,
    role,
    email: `${name.split(" ").slice(-1)[0].toLowerCase()}@examplanner.edu`,
  }));

  const halls: Hall[] = [
    ["101", "Seminar Hall A", "Main Building", "Ground"],
    ["102", "Classroom 102", "Main Building", "Ground"],
    ["201", "Classroom 201", "Main Building", "First"],
    ["202", "Classroom 202", "Main Building", "First"],
    ["301", "Drawing Hall", "Mechanical Block", "Second"],
    ["302", "Classroom 302", "Mechanical Block", "Second"],
    ["401", "Library Annex", "Library Block", "Third"],
  ].map(([number, name, building, floor], i) => ({
    id: `h${i + 1}`,
    number,
    name,
    building,
    floor,
    benches: 30,
    available: i !== 6,
  }));

  const subj: Record<string, Record<string, string[]>> = {
    Computer: { SE: ["Data Structures", "Discrete Mathematics"], TE: ["Database Systems", "Computer Networks"] },
    IT: { SE: ["Object Oriented Programming", "Digital Electronics"], TE: ["Web Technology", "Software Engineering"] },
    ENTC: { SE: ["Signals & Systems", "Network Theory"], TE: ["Digital Communication", "Microcontrollers"] },
    Mechanical: { SE: ["Thermodynamics", "Strength of Materials"], TE: ["Heat Transfer", "Machine Design"] },
    Civil: { SE: ["Surveying", "Fluid Mechanics"], TE: ["Structural Analysis", "Geotechnical Engg."] },
  };
  const exams: Exam[] = [];
  let e = 0;
  const plan: { type: Exam["type"]; dates: string[]; slot: string; published: boolean }[] = [
    { type: "Unit Test", dates: ["2026-10-08", "2026-10-09"], slot: "10:00 - 11:30", published: true },
    { type: "Insem", dates: ["2026-10-19", "2026-10-20"], slot: "10:00 - 11:30", published: true },
    { type: "Endsem", dates: ["2026-11-23", "2026-11-25"], slot: "10:00 - 13:00", published: false },
  ];
  for (const p of plan) {
    branches.forEach((b) =>
      years.forEach((y) => {
        p.dates.forEach((d, di) => {
          e++;
          exams.push({
            id: `e${e}`,
            subject: subj[b][y][di],
            code: `${BR_CODE[b]}${y === "SE" ? 2 : 3}0${di + 1}`,
            branch: b,
            year: y,
            semester: y === "SE" ? "III" : "V",
            academicYear: "2026-27",
            type: p.type,
            date: d,
            slot: p.slot,
            status: "Scheduled",
            published: p.published,
          });
        });
      }),
    );
  }

  return {
    students,
    faculty,
    staff,
    halls,
    exams,
    plans: [],
    duties: [],
    unavailability: [
      { id: "u1", personId: "f2", date: "2026-10-19", slot: "Full day", reason: "Paper setting meeting at university", status: "Pending" },
      { id: "u2", personId: "f5", date: "2026-10-08", slot: "10:00 - 11:30", reason: "Medical appointment", status: "Approved" },
      { id: "u3", personId: "f1", date: "2026-11-23", slot: "Full day", reason: "Conference presentation", status: "Pending" },
    ],
    notifications: [
      { id: "n1", audience: "all", category: "Timetable", title: "Unit Test timetable published", body: "Unit Test I timetable for SE and TE is now available.", createdAt: "2026-10-01T09:00:00Z", readBy: [] },
      { id: "n2", audience: "all", category: "Timetable", title: "Insem timetable published", body: "In-semester exams begin on 19 Oct 2026.", createdAt: "2026-10-01T11:30:00Z", readBy: [] },
      { id: "n3", audience: "admin", category: "Availability", title: "New availability requests", body: "2 faculty members have submitted unavailable dates.", createdAt: "2026-10-02T08:00:00Z", readBy: [] },
    ],
    settings: { collegeName: "Guru Gobind Singh College of Engineering And Research Center", academicYear: "2026-27", defaultBenches: 30 },
  };
}
