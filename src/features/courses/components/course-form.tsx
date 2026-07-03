"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { CourseStatus } from "@/lib/types";
import type { Course, CourseSession, Room, Teacher } from "@/lib/types";
import { courseSchema, type CourseFormValues } from "@/validation/course-schema";

type CourseFormProps = {
  course?: Course;
  sessions: CourseSession[];
  teachers: Teacher[];
  rooms: Room[];
  error?: string;
  onCancel: () => void;
  onSubmit: (values: CourseFormValues) => void;
};

const statusOptions = [
  { value: CourseStatus.Draft, label: "Nháp" },
  { value: CourseStatus.Enrolling, label: "Đang tuyển sinh" },
  { value: CourseStatus.Scheduled, label: "Đã xếp lịch" },
  { value: CourseStatus.Ongoing, label: "Đang học" },
  { value: CourseStatus.Completed, label: "Hoàn tất" },
  { value: CourseStatus.Cancelled, label: "Đã hủy" }
];

export function CourseForm({
  course,
  sessions,
  teachers,
  rooms,
  error,
  onCancel,
  onSubmit
}: CourseFormProps) {
  const {
    control,
    register,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: getDefaultValues(course, sessions)
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "sessions"
  });

  useEffect(() => {
    reset(getDefaultValues(course, sessions));
  }, [course, reset, sessions]);

  return (
    <form className="rounded-md border border-slate-200 bg-white p-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">
            {course ? "Sửa khóa học" : "Thêm khóa học"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Nhập thông tin khóa và các buổi học trước khi lưu.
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
        <Field label="Mã khóa" error={errors.code?.message}>
          <input className="input" {...register("code")} />
        </Field>
        <Field label="Tên khóa" error={errors.name?.message}>
          <input className="input" {...register("name")} />
        </Field>
        <Field label="Giảng viên" error={errors.teacherId?.message}>
          <select className="input" {...register("teacherId")}>
            <option value="">Chọn giảng viên</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.code} - {teacher.fullName} ({teacher.status})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Phòng học" error={errors.roomId?.message}>
          <select className="input" {...register("roomId")}>
            <option value="">Chọn phòng</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.code} - {room.name} ({room.capacity} chỗ, {room.status})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Ngày khai giảng" error={errors.openingDate?.message}>
          <input className="input" type="date" {...register("openingDate")} />
        </Field>
        <Field label="Trạng thái" error={errors.status?.message}>
          <select className="input" {...register("status")}>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Số học viên tối thiểu" error={errors.minStudents?.message}>
          <input className="input" min={1} type="number" {...register("minStudents")} />
        </Field>
        <Field label="Số học viên tối đa" error={errors.maxStudents?.message}>
          <input className="input" min={1} type="number" {...register("maxStudents")} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Mô tả" error={errors.description?.message}>
            <textarea className="input min-h-24 resize-y" {...register("description")} />
          </Field>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-950">Buổi học</h3>
            {errors.sessions?.message ? (
              <p className="mt-1 text-sm text-red-600">{errors.sessions.message}</p>
            ) : null}
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            onClick={() => append({ startTime: "", endTime: "", topic: "" })}
            type="button"
          >
            <Plus className="h-4 w-4" />
            Thêm buổi
          </button>
        </div>
        <div className="space-y-3">
          {fields.map((field, index) => (
            <div className="grid gap-3 rounded-md border border-slate-200 p-3 md:grid-cols-[1fr_1fr_1fr_auto]" key={field.id}>
              <Field label="Bắt đầu">
                <input className="input" type="datetime-local" {...register(`sessions.${index}.startTime`)} />
                {errors.sessions?.[index]?.startTime?.message ? (
                  <span className="mt-1 block text-sm text-red-600">
                    {errors.sessions[index]?.startTime?.message}
                  </span>
                ) : null}
              </Field>
              <Field label="Kết thúc">
                <input className="input" type="datetime-local" {...register(`sessions.${index}.endTime`)} />
                {errors.sessions?.[index]?.endTime?.message ? (
                  <span className="mt-1 block text-sm text-red-600">
                    {errors.sessions[index]?.endTime?.message}
                  </span>
                ) : null}
              </Field>
              <Field label="Chủ đề">
                <input className="input" {...register(`sessions.${index}.topic`)} />
              </Field>
              <button
                className="mt-6 inline-flex h-10 items-center justify-center rounded-md border border-red-200 px-3 text-red-600 hover:bg-red-50"
                onClick={() => remove(index)}
                title="Xóa buổi học"
                type="button"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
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
          Lưu khóa học
        </button>
      </div>
    </form>
  );
}

function getDefaultValues(course?: Course, sessions: CourseSession[] = []): CourseFormValues {
  return {
    code: course?.code ?? "",
    name: course?.name ?? "",
    teacherId: course?.teacherId ?? "",
    roomId: course?.roomId ?? "",
    openingDate: course?.openingDate ?? "",
    minStudents: course?.minStudents ?? 1,
    maxStudents: course?.maxStudents ?? 10,
    status: course?.status ?? CourseStatus.Draft,
    description: course?.description ?? "",
    sessions:
      sessions.length > 0
        ? sessions.map((session) => ({
            id: session.id,
            startTime: toDateTimeLocalValue(session.startTime),
            endTime: toDateTimeLocalValue(session.endTime),
            topic: session.topic ?? ""
          }))
        : [{ startTime: "", endTime: "", topic: "" }]
  };
}

function toDateTimeLocalValue(value: string): string {
  if (!value) return "";
  return value.slice(0, 16);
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
