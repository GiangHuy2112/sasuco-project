import type { CourseStatus, EnrollmentStatus, EntityStatus } from "@/types/status";

export type EntityId = string;

export type Auditable = {
  id: EntityId;
  createdAt: string;
  updatedAt: string;
};

export type Teacher = Auditable & {
  code: string;
  fullName: string;
  phone: string;
  email?: string;
  specialization?: string;
  status: EntityStatus;
};

export type Student = Auditable & {
  code: string;
  fullName: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  status: EntityStatus;
};

export type Room = Auditable & {
  code: string;
  name: string;
  capacity: number;
  location?: string;
  status: EntityStatus;
};

export type Course = Auditable & {
  code: string;
  name: string;
  teacherId?: EntityId;
  roomId?: EntityId;
  minStudents: number;
  maxStudents: number;
  startDate?: string;
  endDate?: string;
  status: CourseStatus;
  note?: string;
};

export type Session = Auditable & {
  courseId: EntityId;
  teacherId: EntityId;
  roomId: EntityId;
  startsAt: string;
  endsAt: string;
  topic?: string;
};

export type Enrollment = Auditable & {
  courseId: EntityId;
  studentId: EntityId;
  status: EnrollmentStatus;
  enrolledAt: string;
  note?: string;
};
