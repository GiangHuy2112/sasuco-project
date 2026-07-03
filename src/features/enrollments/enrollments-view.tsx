"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { EnrollmentForm } from "@/features/enrollments/components/enrollment-form";
import { EnrollmentsTable } from "@/features/enrollments/components/enrollments-table";
import { checkStudentConflict } from "@/lib/conflict";
import { CourseStatus, EnrollmentStatus, EntityStatus } from "@/lib/types";
import type { Enrollment } from "@/lib/types";
import { nowIso } from "@/lib/storage";
import { useSasucoStore } from "@/stores/sasuco.store";
import type { EnrollmentFormValues } from "@/validation/enrollment-schema";

const enrollableCourseStatuses = new Set<CourseStatus>([
  CourseStatus.Enrolling,
  CourseStatus.Scheduled
]);

const activeEnrollmentStatuses = new Set<EnrollmentStatus>([
  EnrollmentStatus.Active,
  EnrollmentStatus.Pending
]);

export function EnrollmentsView() {
  const students = useSasucoStore((state) => state.students);
  const rooms = useSasucoStore((state) => state.rooms);
  const courses = useSasucoStore((state) => state.courses);
  const courseSessions = useSasucoStore((state) => state.courseSessions);
  const enrollments = useSasucoStore((state) => state.enrollments);
  const addEnrollment = useSasucoStore((state) => state.addEnrollment);
  const updateEnrollment = useSasucoStore((state) => state.updateEnrollment);
  const deleteEnrollment = useSasucoStore((state) => state.deleteEnrollment);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState<string | undefined>();

  const enrollableCourses = useMemo(
    () => courses.filter((course) => enrollableCourseStatuses.has(course.status)),
    [courses]
  );

  function openForm() {
    setMessage(undefined);
    setIsFormOpen(true);
  }

  function closeForm() {
    setMessage(undefined);
    setIsFormOpen(false);
  }

  function closeFormAfterSave(successMessage: string) {
    setIsFormOpen(false);
    setMessage(successMessage);
  }

  function handleSubmit(values: EnrollmentFormValues) {
    const validationMessage = validateEnrollment(values);
    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    const student = students.find((item) => item.id === values.studentId);
    const course = courses.find((item) => item.id === values.courseId);

    addEnrollment({
      courseId: values.courseId,
      studentId: values.studentId,
      status: values.status,
      enrolledAt: nowIso(),
      note: values.note
    });

    closeFormAfterSave(
      `Đã đăng ký học viên "${student?.code} - ${student?.fullName}" vào khóa "${course?.code} - ${course?.name}".`
    );
  }

  function handleCancel(enrollment: Enrollment) {
    const result = updateEnrollment(enrollment.id, { status: EnrollmentStatus.Cancelled });
    setMessage(result.ok ? "Đã hủy đăng ký học viên." : result.error);
  }

  function handleDelete(enrollment: Enrollment) {
    const result = deleteEnrollment(enrollment.id);
    setMessage(result.ok ? "Đã xóa đăng ký học viên." : result.error);
  }

  function validateEnrollment(values: EnrollmentFormValues): string | undefined {
    const student = students.find((item) => item.id === values.studentId);
    if (!student) return "Học viên được chọn không tồn tại.";
    if (student.status !== EntityStatus.Active) {
      return `Học viên ${student.code} - ${student.fullName} đang inactive, không thể đăng ký khóa học.`;
    }

    const course = courses.find((item) => item.id === values.courseId);
    if (!course) return "Khóa học được chọn không tồn tại.";
    if (!enrollableCourseStatuses.has(course.status)) {
      return `Khóa ${course.code} - ${course.name} đang ở trạng thái ${course.status}, chỉ cho đăng ký khi enrolling hoặc scheduled.`;
    }

    const room = rooms.find((item) => item.id === course.roomId);
    if (!room) return `Khóa ${course.code} - ${course.name} chưa có phòng học hợp lệ.`;

    const activeEnrollmentCount = enrollments.filter(
      (enrollment) =>
        enrollment.courseId === course.id && activeEnrollmentStatuses.has(enrollment.status)
    ).length;

    if (activeEnrollmentCount >= course.maxStudents) {
      return `Khóa ${course.code} - ${course.name} đã đạt tối đa ${course.maxStudents} học viên.`;
    }

    if (activeEnrollmentCount >= room.capacity) {
      return `Phòng ${room.code} - ${room.name} chỉ có sức chứa ${room.capacity} học viên, khóa đã đủ sức chứa phòng.`;
    }

    const existingEnrollment = enrollments.find(
      (enrollment) =>
        enrollment.studentId === student.id
        && enrollment.courseId === course.id
        && activeEnrollmentStatuses.has(enrollment.status)
    );

    if (existingEnrollment) {
      return `Học viên ${student.code} - ${student.fullName} đã có đăng ký active hoặc pending trong khóa ${course.code} - ${course.name}.`;
    }

    const conflict = checkStudentConflict({
      studentId: student.id,
      courseId: course.id,
      sessions: courseSessions,
      enrollments,
      students,
      courses
    });

    if (!conflict.ok) return conflict.message;

    return undefined;
  }

  return (
    <section className="space-y-5">
      <PageHeader
        action={
          <button
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            onClick={openForm}
            type="button"
          >
            <Plus className="h-4 w-4" />
            Thêm đăng ký
          </button>
        }
        description="Quản lý đăng ký học viên, sức chứa lớp và xung đột lịch học."
        title="Đăng ký học viên"
      />

      {message && !isFormOpen ? (
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          {message}
        </div>
      ) : null}

      {isFormOpen ? (
        <EnrollmentForm
          courses={enrollableCourses}
          error={message}
          onCancel={closeForm}
          onSubmit={handleSubmit}
          students={students}
        />
      ) : null}

      <EnrollmentsTable
        courses={courses}
        enrollments={enrollments}
        onCancel={handleCancel}
        onDelete={handleDelete}
        rooms={rooms}
        students={students}
      />
    </section>
  );
}
