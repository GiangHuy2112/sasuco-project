"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import type { Course, CourseSession, Room, Teacher } from "@/lib/types";
import { sessionSchema, type SessionFormValues } from "@/validation/session-schema";

type SessionFormProps = {
  session?: CourseSession;
  courses: Course[];
  teachers: Teacher[];
  rooms: Room[];
  error?: string;
  onCancel: () => void;
  onSubmit: (values: SessionFormValues) => void;
};

export function SessionForm({ session, courses, teachers, rooms, error, onCancel, onSubmit }: SessionFormProps) {
  const { register, reset, handleSubmit, formState: { errors } } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: getDefaultValues(session)
  });

  useEffect(() => {
    reset(getDefaultValues(session));
  }, [reset, session]);

  return (
    <form className="rounded-md border border-slate-200 bg-white p-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-5 flex items-start justify-between gap-4"><h2 className="text-lg font-semibold text-slate-950">{session ? "Sửa buổi học" : "Thêm buổi học"}</h2><button className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" onClick={onCancel} title="Đóng form" type="button"><X className="h-4 w-4" /></button></div>
      {error ? <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Khóa học" error={errors.courseId?.message}><select className="input" {...register("courseId")}><option value="">Chọn khóa</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} - {course.name}</option>)}</select></Field>
        <Field label="Giảng viên" error={errors.teacherId?.message}><select className="input" {...register("teacherId")}><option value="">Chọn giảng viên</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.code} - {teacher.fullName} ({teacher.status})</option>)}</select></Field>
        <Field label="Phòng học" error={errors.roomId?.message}><select className="input" {...register("roomId")}><option value="">Chọn phòng</option>{rooms.map((room) => <option key={room.id} value={room.id}>{room.code} - {room.name} ({room.status})</option>)}</select></Field>
        <Field label="Chủ đề" error={errors.topic?.message}><input className="input" {...register("topic")} /></Field>
        <Field label="Bắt đầu" error={errors.startTime?.message}><input className="input" type="datetime-local" {...register("startTime")} /></Field>
        <Field label="Kết thúc" error={errors.endTime?.message}><input className="input" type="datetime-local" {...register("endTime")} /></Field>
      </div>
      <div className="mt-6 flex justify-end gap-3"><button className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={onCancel} type="button">Hủy</button><button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" type="submit">Lưu</button></div>
    </form>
  );
}

function getDefaultValues(session?: CourseSession): SessionFormValues {
  return { courseId: session?.courseId ?? "", teacherId: session?.teacherId ?? "", roomId: session?.roomId ?? "", startTime: session?.startTime.slice(0, 16) ?? "", endTime: session?.endTime.slice(0, 16) ?? "", topic: session?.topic ?? "" };
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>{children}{error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}</label>;
}
