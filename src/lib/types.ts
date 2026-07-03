export type EntityId = string;

export enum EntityStatus {
  Active = "active",
  Inactive = "inactive"
}

export enum CourseStatus {
  Draft = "draft",
  Enrolling = "enrolling",
  Scheduled = "scheduled",
  Ongoing = "ongoing",
  Completed = "completed",
  Cancelled = "cancelled"
}

export enum EnrollmentStatus {
  Pending = "pending",
  Active = "active",
  Completed = "completed",
  Cancelled = "cancelled"
}

export type BaseEntity = {
  id: EntityId;
  createdAt: string;
  updatedAt: string;
};

export type Teacher = BaseEntity & {
  code: string;
  fullName: string;
  phone: string;
  email?: string;
  specialization?: string;
  status: EntityStatus;
};

export type Student = BaseEntity & {
  code: string;
  fullName: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  status: EntityStatus;
};

export type Room = BaseEntity & {
  code: string;
  name: string;
  capacity: number;
  location?: string;
  status: EntityStatus;
};

export type Course = BaseEntity & {
  code: string;
  name: string;
  openingDate: string;
  minStudents: number;
  maxStudents: number;
  teacherId: EntityId;
  roomId: EntityId;
  status: CourseStatus;
  description?: string;
};

export type CourseSession = BaseEntity & {
  courseId: EntityId;
  teacherId: EntityId;
  roomId: EntityId;
  startTime: string;
  endTime: string;
  topic?: string;
};

export type Enrollment = BaseEntity & {
  courseId: EntityId;
  studentId: EntityId;
  status: EnrollmentStatus;
  enrolledAt: string;
  note?: string;
};
