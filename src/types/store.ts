import type { Course, CourseSession, Enrollment, Room, Student, Teacher } from "@/lib/types";
import type { CourseStatusChange } from "@/lib/course-status";

export type StoreResult = {
  ok: boolean;
  error?: string;
};

export type CreateTeacherInput = Omit<Teacher, "id" | "createdAt" | "updatedAt">;
export type CreateStudentInput = Omit<Student, "id" | "createdAt" | "updatedAt">;
export type CreateRoomInput = Omit<Room, "id" | "createdAt" | "updatedAt">;
export type CreateCourseInput = Omit<Course, "id" | "createdAt" | "updatedAt">;
export type CreateCourseSessionInput = Omit<CourseSession, "id" | "createdAt" | "updatedAt">;
export type CreateEnrollmentInput = Omit<Enrollment, "id" | "createdAt" | "updatedAt">;

export type UpdateTeacherInput = Partial<Omit<Teacher, "id" | "createdAt" | "updatedAt">>;
export type UpdateStudentInput = Partial<Omit<Student, "id" | "createdAt" | "updatedAt">>;
export type UpdateRoomInput = Partial<Omit<Room, "id" | "createdAt" | "updatedAt">>;
export type UpdateCourseInput = Partial<Omit<Course, "id" | "createdAt" | "updatedAt">>;
export type UpdateCourseSessionInput = Partial<Omit<CourseSession, "id" | "createdAt" | "updatedAt">>;
export type UpdateEnrollmentInput = Partial<Omit<Enrollment, "id" | "createdAt" | "updatedAt">>;

export type SasucoState = {
  teachers: Teacher[];
  students: Student[];
  rooms: Room[];
  courses: Course[];
  courseSessions: CourseSession[];
  enrollments: Enrollment[];
};

export type SasucoActions = {
  addTeacher: (input: CreateTeacherInput) => Teacher;
  updateTeacher: (id: string, input: UpdateTeacherInput) => StoreResult;
  deleteTeacher: (id: string) => StoreResult;
  addStudent: (input: CreateStudentInput) => Student;
  updateStudent: (id: string, input: UpdateStudentInput) => StoreResult;
  deleteStudent: (id: string) => StoreResult;
  addRoom: (input: CreateRoomInput) => Room;
  updateRoom: (id: string, input: UpdateRoomInput) => StoreResult;
  deleteRoom: (id: string) => StoreResult;
  addCourse: (input: CreateCourseInput) => Course;
  updateCourse: (id: string, input: UpdateCourseInput) => StoreResult;
  deleteCourse: (id: string) => StoreResult;
  addCourseSession: (input: CreateCourseSessionInput) => CourseSession;
  updateCourseSession: (id: string, input: UpdateCourseSessionInput) => StoreResult;
  deleteCourseSession: (id: string) => StoreResult;
  replaceCourseSessions: (courseId: string, inputs: CreateCourseSessionInput[]) => CourseSession[];
  addEnrollment: (input: CreateEnrollmentInput) => Enrollment;
  updateEnrollment: (id: string, input: UpdateEnrollmentInput) => StoreResult;
  deleteEnrollment: (id: string) => StoreResult;
  refreshCourseStatuses: (now?: Date) => CourseStatusChange[];
  reset: () => void;
};
