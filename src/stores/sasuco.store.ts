"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { APP_STORAGE_KEY } from "@/lib/constants";
import { applyAutomaticCourseStatusUpdates } from "@/lib/course-status";
import { CourseStatus, EnrollmentStatus } from "@/lib/types";
import { createId, nowIso } from "@/lib/storage";
import type {
  CreateCourseInput,
  CreateCourseSessionInput,
  CreateEnrollmentInput,
  CreateRoomInput,
  CreateStudentInput,
  CreateTeacherInput,
  SasucoActions,
  SasucoState,
  StoreResult,
  UpdateCourseInput,
  UpdateCourseSessionInput,
  UpdateEnrollmentInput,
  UpdateRoomInput,
  UpdateStudentInput,
  UpdateTeacherInput
} from "@/types/store";
import type { CourseStatusChange } from "@/lib/course-status";
import type { Course, CourseSession, Enrollment, Room, Student, Teacher } from "@/lib/types";

const initialState: SasucoState = {
  teachers: [],
  students: [],
  rooms: [],
  courses: [],
  courseSessions: [],
  enrollments: []
};

const completedCourseStatuses = new Set<CourseStatus>([
  CourseStatus.Completed,
  CourseStatus.Cancelled
]);

const activeEnrollmentStatuses = new Set<EnrollmentStatus>([
  EnrollmentStatus.Active,
  EnrollmentStatus.Pending
]);

function success(): StoreResult {
  return { ok: true };
}

function notFound(label: string): StoreResult {
  return { ok: false, error: `${label} không tồn tại.` };
}

function withAudit<T extends object>(prefix: string, input: T) {
  const timestamp = nowIso();

  return {
    ...input,
    id: createId(prefix),
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

function getAutoStatusPatch(state: SasucoState, now?: Date) {
  const result = applyAutomaticCourseStatusUpdates({
    courses: state.courses,
    enrollments: state.enrollments,
    now
  });

  return {
    courses: result.courses,
    enrollments: result.enrollments,
    changes: result.changes
  };
}

export const useSasucoStore = create<SasucoState & SasucoActions>()(
  persist(
    (set, get) => ({
      ...initialState,
      addTeacher: (input: CreateTeacherInput) => {
        const teacher: Teacher = withAudit("teacher", input);
        set((state) => ({ teachers: [...state.teachers, teacher] }));
        return teacher;
      },
      updateTeacher: (id: string, input: UpdateTeacherInput) => {
        if (!get().teachers.some((teacher) => teacher.id === id)) {
          return notFound("Giảng viên");
        }

        set((state) => ({
          teachers: state.teachers.map((teacher) =>
            teacher.id === id ? { ...teacher, ...input, updatedAt: nowIso() } : teacher
          )
        }));

        return success();
      },
      deleteTeacher: (id: string) => {
        if (!get().teachers.some((teacher) => teacher.id === id)) {
          return notFound("Giảng viên");
        }

        const hasActiveCourse = get().courses.some(
          (course) => course.teacherId === id && !completedCourseStatuses.has(course.status)
        );

        if (hasActiveCourse) {
          return {
            ok: false,
            error: "Không thể xóa giảng viên vì đang có khóa học chưa hoàn tất hoặc chưa hủy."
          };
        }

        set((state) => ({ teachers: state.teachers.filter((teacher) => teacher.id !== id) }));
        return success();
      },
      addStudent: (input: CreateStudentInput) => {
        const student: Student = withAudit("student", input);
        set((state) => ({ students: [...state.students, student] }));
        return student;
      },
      updateStudent: (id: string, input: UpdateStudentInput) => {
        if (!get().students.some((student) => student.id === id)) {
          return notFound("Học viên");
        }

        set((state) => ({
          students: state.students.map((student) =>
            student.id === id ? { ...student, ...input, updatedAt: nowIso() } : student
          )
        }));

        return success();
      },
      deleteStudent: (id: string) => {
        if (!get().students.some((student) => student.id === id)) {
          return notFound("Học viên");
        }

        const hasActiveEnrollment = get().enrollments.some(
          (enrollment) =>
            enrollment.studentId === id && activeEnrollmentStatuses.has(enrollment.status)
        );

        if (hasActiveEnrollment) {
          return {
            ok: false,
            error: "Không thể xóa học viên vì đang có đăng ký học active hoặc pending."
          };
        }

        set((state) => ({ students: state.students.filter((student) => student.id !== id) }));
        return success();
      },
      addRoom: (input: CreateRoomInput) => {
        const room: Room = withAudit("room", input);
        set((state) => ({ rooms: [...state.rooms, room] }));
        return room;
      },
      updateRoom: (id: string, input: UpdateRoomInput) => {
        if (!get().rooms.some((room) => room.id === id)) {
          return notFound("Phòng học");
        }

        set((state) => ({
          rooms: state.rooms.map((room) =>
            room.id === id ? { ...room, ...input, updatedAt: nowIso() } : room
          )
        }));

        return success();
      },
      deleteRoom: (id: string) => {
        if (!get().rooms.some((room) => room.id === id)) {
          return notFound("Phòng học");
        }

        const hasActiveCourse = get().courses.some(
          (course) => course.roomId === id && !completedCourseStatuses.has(course.status)
        );

        if (hasActiveCourse) {
          return {
            ok: false,
            error: "Không thể xóa phòng học vì đang có khóa học chưa hoàn tất hoặc chưa hủy."
          };
        }

        set((state) => ({ rooms: state.rooms.filter((room) => room.id !== id) }));
        return success();
      },
      addCourse: (input: CreateCourseInput) => {
        const course: Course = withAudit("course", input);
        set((state) => {
          const nextState = { ...state, courses: [...state.courses, course] };
          const patch = getAutoStatusPatch(nextState);
          return { ...nextState, courses: patch.courses, enrollments: patch.enrollments };
        });
        return course;
      },
      updateCourse: (id: string, input: UpdateCourseInput) => {
        if (!get().courses.some((course) => course.id === id)) {
          return notFound("Khóa học");
        }

        const timestamp = nowIso();
        set((state) => {
          const nextState = {
            ...state,
            courses: state.courses.map((course) =>
              course.id === id ? { ...course, ...input, updatedAt: timestamp } : course
            ),
            enrollments:
            input.status === CourseStatus.Cancelled
              ? state.enrollments.map((enrollment) =>
                  enrollment.courseId === id && enrollment.status !== EnrollmentStatus.Cancelled
                    ? { ...enrollment, status: EnrollmentStatus.Cancelled, updatedAt: timestamp }
                    : enrollment
                )
              : state.enrollments
          };
          const patch = getAutoStatusPatch(nextState);
          return { ...nextState, courses: patch.courses, enrollments: patch.enrollments };
        });

        return success();
      },
      deleteCourse: (id: string) => {
        if (!get().courses.some((course) => course.id === id)) {
          return notFound("Khóa học");
        }

        set((state) => ({
          courses: state.courses.filter((course) => course.id !== id),
          courseSessions: state.courseSessions.filter((session) => session.courseId !== id),
          enrollments: state.enrollments.map((enrollment) =>
            enrollment.courseId === id && enrollment.status !== EnrollmentStatus.Cancelled
              ? { ...enrollment, status: EnrollmentStatus.Cancelled, updatedAt: nowIso() }
              : enrollment
          )
        }));

        return success();
      },
      addCourseSession: (input: CreateCourseSessionInput) => {
        const courseSession: CourseSession = withAudit("course_session", input);
        set((state) => ({ courseSessions: [...state.courseSessions, courseSession] }));
        return courseSession;
      },
      updateCourseSession: (id: string, input: UpdateCourseSessionInput) => {
        if (!get().courseSessions.some((session) => session.id === id)) {
          return notFound("Buổi học");
        }

        set((state) => ({
          courseSessions: state.courseSessions.map((session) =>
            session.id === id ? { ...session, ...input, updatedAt: nowIso() } : session
          )
        }));

        return success();
      },
      deleteCourseSession: (id: string) => {
        if (!get().courseSessions.some((session) => session.id === id)) {
          return notFound("Buổi học");
        }

        set((state) => ({
          courseSessions: state.courseSessions.filter((session) => session.id !== id)
        }));

        return success();
      },
      replaceCourseSessions: (courseId: string, inputs: CreateCourseSessionInput[]) => {
        const courseSessions = inputs.map((input) =>
          withAudit("course_session", { ...input, courseId })
        );

        set((state) => ({
          courseSessions: [
            ...state.courseSessions.filter((session) => session.courseId !== courseId),
            ...courseSessions
          ]
        }));

        return courseSessions;
      },
      addEnrollment: (input: CreateEnrollmentInput) => {
        const enrollment: Enrollment = withAudit("enrollment", input);
        set((state) => {
          const nextState = { ...state, enrollments: [...state.enrollments, enrollment] };
          const patch = getAutoStatusPatch(nextState);
          return { ...nextState, courses: patch.courses, enrollments: patch.enrollments };
        });
        return enrollment;
      },
      updateEnrollment: (id: string, input: UpdateEnrollmentInput) => {
        if (!get().enrollments.some((enrollment) => enrollment.id === id)) {
          return notFound("Đăng ký học");
        }

        set((state) => {
          const nextState = {
            ...state,
            enrollments: state.enrollments.map((enrollment) =>
              enrollment.id === id ? { ...enrollment, ...input, updatedAt: nowIso() } : enrollment
            )
          };
          const patch = getAutoStatusPatch(nextState);
          return { ...nextState, courses: patch.courses, enrollments: patch.enrollments };
        });

        return success();
      },
      deleteEnrollment: (id: string) => {
        if (!get().enrollments.some((enrollment) => enrollment.id === id)) {
          return notFound("Đăng ký học");
        }

        set((state) => {
          const nextState = {
            ...state,
            enrollments: state.enrollments.filter((enrollment) => enrollment.id !== id)
          };
          const patch = getAutoStatusPatch(nextState);
          return { ...nextState, courses: patch.courses, enrollments: patch.enrollments };
        });

        return success();
      },
      refreshCourseStatuses: (now?: Date) => {
        let changes: CourseStatusChange[] = [];

        set((state) => {
          const patch = getAutoStatusPatch(state, now);
          changes = patch.changes;
          return { courses: patch.courses, enrollments: patch.enrollments };
        });

        return changes;
      },
      reset: () => set(initialState)
    }),
    {
      name: APP_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage)
    }
  )
);
