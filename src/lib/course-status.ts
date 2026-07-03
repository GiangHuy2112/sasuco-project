import { CourseStatus, EnrollmentStatus } from "@/lib/types";
import type { Course, Enrollment } from "@/lib/types";

export type CourseStatusChange = {
  courseId: string;
  from: CourseStatus;
  to: CourseStatus;
  reason: string;
};

export type CourseStatusUpdateResult = {
  courses: Course[];
  enrollments: Enrollment[];
  changes: CourseStatusChange[];
};

const autoManagedCourseStatuses = new Set<CourseStatus>([
  CourseStatus.Enrolling,
  CourseStatus.Scheduled,
  CourseStatus.Ongoing
]);

const cancellableEnrollmentStatuses = new Set<EnrollmentStatus>([
  EnrollmentStatus.Pending,
  EnrollmentStatus.Active
]);

export function applyAutomaticCourseStatusUpdates(params: {
  courses: Course[];
  enrollments: Enrollment[];
  now?: Date;
}): CourseStatusUpdateResult {
  const now = params.now ?? new Date();
  const changes: CourseStatusChange[] = [];
  let enrollments = params.enrollments;

  const courses = params.courses.map((course) => {
    const nextStatus = getAutomaticCourseStatus({
      course,
      activeEnrollmentCount: countActiveEnrollments(enrollments, course.id),
      now
    });

    if (nextStatus === course.status) return course;

    changes.push({
      courseId: course.id,
      from: course.status,
      to: nextStatus,
      reason: getStatusChangeReason(course, nextStatus)
    });

    if (nextStatus === CourseStatus.Cancelled) {
      enrollments = cancelCourseEnrollments(enrollments, course.id, now);
    }

    return {
      ...course,
      status: nextStatus,
      updatedAt: now.toISOString()
    };
  });

  return { courses, enrollments, changes };
}

export function getAutomaticCourseStatus(params: {
  course: Course;
  activeEnrollmentCount: number;
  now?: Date;
}): CourseStatus {
  const { course, activeEnrollmentCount } = params;
  const now = params.now ?? new Date();

  if (!autoManagedCourseStatuses.has(course.status)) {
    return course.status;
  }

  if (isOpeningDateReached(course.openingDate, now)) {
    if (activeEnrollmentCount < course.minStudents) {
      return CourseStatus.Cancelled;
    }

    return CourseStatus.Ongoing;
  }

  if (activeEnrollmentCount >= course.minStudents) {
    return CourseStatus.Scheduled;
  }

  return CourseStatus.Enrolling;
}

export function countActiveEnrollments(enrollments: Enrollment[], courseId: string): number {
  return enrollments.filter(
    (enrollment) =>
      enrollment.courseId === courseId && enrollment.status === EnrollmentStatus.Active
  ).length;
}

function cancelCourseEnrollments(
  enrollments: Enrollment[],
  courseId: string,
  now: Date
): Enrollment[] {
  const updatedAt = now.toISOString();

  return enrollments.map((enrollment) =>
    enrollment.courseId === courseId && cancellableEnrollmentStatuses.has(enrollment.status)
      ? { ...enrollment, status: EnrollmentStatus.Cancelled, updatedAt }
      : enrollment
  );
}

function isOpeningDateReached(openingDate: string, now: Date): boolean {
  return startOfDay(new Date(openingDate)).getTime() <= startOfDay(now).getTime();
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getStatusChangeReason(course: Course, nextStatus: CourseStatus): string {
  if (nextStatus === CourseStatus.Cancelled) {
    return `Khóa ${course.code} - ${course.name} đã đến ngày khai giảng nhưng chưa đủ ${course.minStudents} học viên active.`;
  }

  if (nextStatus === CourseStatus.Ongoing) {
    return `Khóa ${course.code} - ${course.name} đã đến ngày khai giảng và đủ học viên tối thiểu.`;
  }

  if (nextStatus === CourseStatus.Scheduled) {
    return `Khóa ${course.code} - ${course.name} đã đủ ${course.minStudents} học viên active và đang chờ khai giảng.`;
  }

  return `Khóa ${course.code} - ${course.name} được tự động cập nhật trạng thái.`;
}
