"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { EntityStatus } from "@/lib/types";
import type { Teacher } from "@/lib/types";
import { teacherSchema, type TeacherFormValues } from "@/validation/teacher-schema";

type TeacherFormProps = {
  teacher?: Teacher;
  error?: string;
  onCancel: () => void;
  onSubmit: (values: TeacherFormValues) => void;
};

export function TeacherForm({ teacher, error, onCancel, onSubmit }: TeacherFormProps) {
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherSchema),
    defaultValues: getDefaultValues(teacher)
  });

  useEffect(() => {
    reset(getDefaultValues(teacher));
  }, [reset, teacher]);

  return (
    <form className="rounded-md border border-slate-200 bg-white p-5" onSubmit={handleSubmit(onSubmit)}>
      <FormHeader onCancel={onCancel} title={teacher ? "Sửa giảng viên" : "Thêm giảng viên"} />
      {error ? <ErrorBox message={error} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field error={errors.code?.message} label="Mã giảng viên">
          <input className="input" {...register("code")} />
        </Field>
        <Field error={errors.fullName?.message} label="Họ tên">
          <input className="input" {...register("fullName")} />
        </Field>
        <Field error={errors.phone?.message} label="SĐT">
          <input className="input" {...register("phone")} />
        </Field>
        <Field error={errors.email?.message} label="Email">
          <input className="input" {...register("email")} />
        </Field>
        <Field error={errors.specialization?.message} label="Chuyên môn">
          <input className="input" {...register("specialization")} />
        </Field>
        <Field error={errors.status?.message} label="Trạng thái">
          <select className="input" {...register("status")}>
            <option value={EntityStatus.Active}>Active</option>
            <option value={EntityStatus.Inactive}>Inactive</option>
          </select>
        </Field>
      </div>
      <Actions onCancel={onCancel} />
    </form>
  );
}

function getDefaultValues(teacher?: Teacher): TeacherFormValues {
  return {
    code: teacher?.code ?? "",
    fullName: teacher?.fullName ?? "",
    phone: teacher?.phone ?? "",
    email: teacher?.email ?? "",
    specialization: teacher?.specialization ?? "",
    status: teacher?.status ?? EntityStatus.Active
  };
}

function FormHeader({ title, onCancel }: { title: string; onCancel: () => void }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      <button className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" onClick={onCancel} title="Đóng form" type="button">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</div>;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}
    </label>
  );
}

function Actions({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="mt-6 flex justify-end gap-3">
      <button className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={onCancel} type="button">
        Hủy
      </button>
      <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" type="submit">
        Lưu
      </button>
    </div>
  );
}
