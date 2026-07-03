"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { EntityStatus } from "@/lib/types";
import type { Student } from "@/lib/types";
import { studentSchema, type StudentFormValues } from "@/validation/student-schema";

type StudentFormProps = {
  student?: Student;
  error?: string;
  onCancel: () => void;
  onSubmit: (values: StudentFormValues) => void;
};

export function StudentForm({ student, error, onCancel, onSubmit }: StudentFormProps) {
  const { register, reset, handleSubmit, formState: { errors } } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: getDefaultValues(student)
  });

  useEffect(() => {
    reset(getDefaultValues(student));
  }, [reset, student]);

  return (
    <form className="rounded-md border border-slate-200 bg-white p-5" onSubmit={handleSubmit(onSubmit)}>
      <Header title={student ? "Sửa học viên" : "Thêm học viên"} onCancel={onCancel} />
      {error ? <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Mã học viên" error={errors.code?.message}><input className="input" {...register("code")} /></Field>
        <Field label="Họ tên" error={errors.fullName?.message}><input className="input" {...register("fullName")} /></Field>
        <Field label="SĐT" error={errors.phone?.message}><input className="input" {...register("phone")} /></Field>
        <Field label="Email" error={errors.email?.message}><input className="input" {...register("email")} /></Field>
        <Field label="Ngày sinh" error={errors.dateOfBirth?.message}><input className="input" type="date" {...register("dateOfBirth")} /></Field>
        <Field label="Trạng thái" error={errors.status?.message}>
          <select className="input" {...register("status")}><option value={EntityStatus.Active}>Active</option><option value={EntityStatus.Inactive}>Inactive</option></select>
        </Field>
      </div>
      <Actions onCancel={onCancel} />
    </form>
  );
}

function getDefaultValues(student?: Student): StudentFormValues {
  return {
    code: student?.code ?? "",
    fullName: student?.fullName ?? "",
    phone: student?.phone ?? "",
    email: student?.email ?? "",
    dateOfBirth: student?.dateOfBirth ?? "",
    status: student?.status ?? EntityStatus.Active
  };
}

function Header({ title, onCancel }: { title: string; onCancel: () => void }) {
  return <div className="mb-5 flex items-start justify-between gap-4"><h2 className="text-lg font-semibold text-slate-950">{title}</h2><button className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" onClick={onCancel} title="Đóng form" type="button"><X className="h-4 w-4" /></button></div>;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>{children}{error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}</label>;
}

function Actions({ onCancel }: { onCancel: () => void }) {
  return <div className="mt-6 flex justify-end gap-3"><button className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={onCancel} type="button">Hủy</button><button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" type="submit">Lưu</button></div>;
}
