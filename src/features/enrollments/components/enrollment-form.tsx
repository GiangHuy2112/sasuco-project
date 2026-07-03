"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { EnrollmentStatus } from "@/lib/types";
import type { Course, Student } from "@/lib/types";
import { enrollmentSchema, type EnrollmentFormValues } from "@/validation/enrollment-schema";

type EnrollmentFormProps = {
  students: Student[];
  courses: Course[];
  error?: string;
  onCancel: () => void;
  onSubmit: (values: EnrollmentFormValues) => void;
};

export function EnrollmentForm({
  students,
  courses,
  error,
  onCancel,
  onSubmit
}: EnrollmentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<EnrollmentFormValues>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: {
      studentId: "",
      courseId: "",
      status: EnrollmentStatus.Active,
      note: ""
    }
  });

  return (
    <form className="rounded-md border border-slate-200 bg-white p-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Đăng ký học viên</h2>
          <p className="mt-1 text-sm text-slate-500">
            Chọn học viên và khóa học, hệ thống sẽ kiểm tra trạng thái, sức chứa và lịch học.
          </p>
        </div>
        <button
          className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          onClick={onCancel}
          title="Đóng form"
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {error ? (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Học viên" error={errors.studentId?.message}>
          <select className="input" {...register("studentId")}>
            <option value="">Chọn học viên</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.code} - {student.fullName} ({student.status})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Khóa học" error={errors.courseId?.message}>
          <select className="input" {...register("courseId")}>
            <option value="">Chọn khóa học</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.name} ({course.status})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Trạng thái đăng ký" error={errors.status?.message}>
          <select className="input" {...register("status")}>
            <option value={EnrollmentStatus.Active}>Active</option>
            <option value={EnrollmentStatus.Pending}>Pending</option>
          </select>
        </Field>
        <Field label="Ghi chú" error={errors.note?.message}>
          <input className="input" {...register("note")} />
        </Field>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          onClick={onCancel}
          type="button"
        >
          Hủy
        </button>
        <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" type="submit">
          Lưu đăng ký
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}
    </label>
  );
}
