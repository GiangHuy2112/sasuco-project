import { EnrollmentStatus } from "@/lib/types";
import type { Course, CourseSession, Enrollment, Room, Student, Teacher } from "@/lib/types";

export type ConflictResult = {
  ok: boolean;
  message?: string;
  conflictSession?: CourseSession;
};

type TeacherConflictParams = {
  session: CourseSession;
  sessions: CourseSession[];
  teachers: Teacher[];
  courses: Course[];
};

type RoomConflictParams = {
  session: CourseSession;
  sessions: CourseSession[];
  rooms: Room[];
  courses: Course[];
};

type StudentConflictParams = {
  studentId: string;
  courseId: string;
  sessions: CourseSession[];
  enrollments: Enrollment[];
  students: Student[];
  courses: Course[];
};

const activeEnrollmentStatuses = new Set<EnrollmentStatus>([
  EnrollmentStatus.Active,
  EnrollmentStatus.Pending
]);

export function hasTimeOverlap(
  firstStartTime: string,
  firstEndTime: string,
  secondStartTime: string,
  secondEndTime: string
): boolean {
  return new Date(firstStartTime).getTime() < new Date(secondEndTime).getTime()
    && new Date(secondStartTime).getTime() < new Date(firstEndTime).getTime();
}

export function checkTeacherConflict({
  session,
  sessions,
  teachers,
  courses
}: TeacherConflictParams): ConflictResult {
  const conflictSession = sessions.find(
    (item) =>
      item.id !== session.id
      && item.teacherId === session.teacherId
      && hasTimeOverlap(item.startTime, item.endTime, session.startTime, session.endTime)
  );

  if (!conflictSession) return { ok: true };

  const teacherName = getTeacherName(teachers, session.teacherId);
  const currentCourseName = getCourseName(courses, session.courseId);
  const conflictCourseName = getCourseName(courses, conflictSession.courseId);

  return {
    ok: false,
    conflictSession,
    message: `Giảng viên ${teacherName} bị trùng lịch giữa khóa "${currentCourseName}" và khóa "${conflictCourseName}" vào ${formatOverlap(session, conflictSession)}.`
  };
}

export function checkRoomConflict({
  session,
  sessions,
  rooms,
  courses
}: RoomConflictParams): ConflictResult {
  const conflictSession = sessions.find(
    (item) =>
      item.id !== session.id
      && item.roomId === session.roomId
      && hasTimeOverlap(item.startTime, item.endTime, session.startTime, session.endTime)
  );

  if (!conflictSession) return { ok: true };

  const roomName = getRoomName(rooms, session.roomId);
  const currentCourseName = getCourseName(courses, session.courseId);
  const conflictCourseName = getCourseName(courses, conflictSession.courseId);

  return {
    ok: false,
    conflictSession,
    message: `Phòng ${roomName} bị trùng lịch giữa khóa "${currentCourseName}" và khóa "${conflictCourseName}" vào ${formatOverlap(session, conflictSession)}.`
  };
}

export function checkStudentConflict({
  studentId,
  courseId,
  sessions,
  enrollments,
  students,
  courses
}: StudentConflictParams): ConflictResult {
  const targetSessions = sessions.filter((session) => session.courseId === courseId);
  const enrolledCourseIds = enrollments
    .filter(
      (enrollment) =>
        enrollment.studentId === studentId
        && enrollment.courseId !== courseId
        && activeEnrollmentStatuses.has(enrollment.status)
    )
    .map((enrollment) => enrollment.courseId);

  const enrolledSessions = sessions.filter((session) => enrolledCourseIds.includes(session.courseId));

  for (const targetSession of targetSessions) {
    const conflictSession = enrolledSessions.find((enrolledSession) =>
      hasTimeOverlap(
        targetSession.startTime,
        targetSession.endTime,
        enrolledSession.startTime,
        enrolledSession.endTime
      )
    );

    if (conflictSession) {
      const studentName = getStudentName(students, studentId);
      const currentCourseName = getCourseName(courses, targetSession.courseId);
      const conflictCourseName = getCourseName(courses, conflictSession.courseId);

      return {
        ok: false,
        conflictSession,
        message: `Học viên ${studentName} bị trùng lịch giữa khóa "${currentCourseName}" và khóa "${conflictCourseName}" vào ${formatOverlap(targetSession, conflictSession)}.`
      };
    }
  }

  return { ok: true };
}

function formatOverlap(firstSession: CourseSession, secondSession: CourseSession): string {
  const overlapStart = new Date(
    Math.max(
      new Date(firstSession.startTime).getTime(),
      new Date(secondSession.startTime).getTime()
    )
  );
  const overlapEnd = new Date(
    Math.min(new Date(firstSession.endTime).getTime(), new Date(secondSession.endTime).getTime())
  );

  return `${formatDateTime(overlapStart)} - ${formatDateTime(overlapEnd)}`;
}

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(date);
}

function getCourseName(courses: Course[], courseId: string): string {
  const course = courses.find((item) => item.id === courseId);
  return course ? `${course.code} - ${course.name}` : `không rõ (${courseId})`;
}

function getTeacherName(teachers: Teacher[], teacherId: string): string {
  const teacher = teachers.find((item) => item.id === teacherId);
  return teacher ? `${teacher.code} - ${teacher.fullName}` : `không rõ (${teacherId})`;
}

function getStudentName(students: Student[], studentId: string): string {
  const student = students.find((item) => item.id === studentId);
  return student ? `${student.code} - ${student.fullName}` : `không rõ (${studentId})`;
}

function getRoomName(rooms: Room[], roomId: string): string {
  const room = rooms.find((item) => item.id === roomId);
  return room ? `${room.code} - ${room.name}` : `không rõ (${roomId})`;
}
