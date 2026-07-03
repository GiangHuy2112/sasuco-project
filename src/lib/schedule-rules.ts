import type { Course, Enrollment, Room, Session, Student, Teacher } from "@/types/entities";

export type RuleResult = {
  ok: boolean;
  message?: string;
};

export function timeRangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
) {
  return new Date(aStart).getTime() < new Date(bEnd).getTime()
    && new Date(bStart).getTime() < new Date(aEnd).getTime();
}

export function assertActiveProfile(
  profile: Teacher | Student | Room | undefined,
  label: string
): RuleResult {
  if (!profile) return { ok: false, message: `${label} khong ton tai` };
  if (profile.status !== "active") return { ok: false, message: `${label} dang inactive` };
  return { ok: true };
}

export function findTeacherConflict(sessions: Session[], session: Session) {
  return sessions.find(
    (item) =>
      item.id !== session.id
      && item.teacherId === session.teacherId
      && timeRangesOverlap(item.startsAt, item.endsAt, session.startsAt, session.endsAt)
  );
}

export function findRoomConflict(sessions: Session[], session: Session) {
  return sessions.find(
    (item) =>
      item.id !== session.id
      && item.roomId === session.roomId
      && timeRangesOverlap(item.startsAt, item.endsAt, session.startsAt, session.endsAt)
  );
}

export function findStudentScheduleConflict(
  studentId: string,
  courseId: string,
  sessions: Session[],
  enrollments: Enrollment[]
) {
  const activeCourseIds = enrollments
    .filter(
      (item) =>
        item.studentId === studentId
        && item.courseId !== courseId
        && ["pending", "active"].includes(item.status)
    )
    .map((item) => item.courseId);

  const targetSessions = sessions.filter((item) => item.courseId === courseId);
  const studentSessions = sessions.filter((item) => activeCourseIds.includes(item.courseId));

  return targetSessions.find((target) =>
    studentSessions.some((item) =>
      timeRangesOverlap(target.startsAt, target.endsAt, item.startsAt, item.endsAt)
    )
  );
}

export function canEnrollStudent(params: {
  course: Course | undefined;
  student: Student | undefined;
  room: Room | undefined;
  sessions: Session[];
  enrollments: Enrollment[];
}) {
  const { course, student, room, sessions, enrollments } = params;

  if (!course) return { ok: false, message: "Khoa hoc khong ton tai" };
  if (!["enrolling", "scheduled"].includes(course.status)) {
    return { ok: false, message: "Khoa hoc khong o trang thai cho phep dang ky" };
  }

  const studentCheck = assertActiveProfile(student, "Hoc vien");
  if (!studentCheck.ok) return studentCheck;

  const activeCount = enrollments.filter(
    (item) => item.courseId === course.id && ["pending", "active"].includes(item.status)
  ).length;

  const capacity = Math.min(course.maxStudents, room?.capacity ?? course.maxStudents);
  if (activeCount >= capacity) return { ok: false, message: "Khoa hoc da du suc chua" };

  const conflict = findStudentScheduleConflict(student!.id, course.id, sessions, enrollments);
  if (conflict) return { ok: false, message: "Hoc vien bi trung lich hoc" };

  return { ok: true };
}
