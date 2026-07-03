"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { EntityStatus } from "@/lib/types";
import type { Room } from "@/lib/types";
import { roomSchema, type RoomFormValues } from "@/validation/room-schema";

type RoomFormProps = {
  room?: Room;
  error?: string;
  onCancel: () => void;
  onSubmit: (values: RoomFormValues) => void;
};

export function RoomForm({ room, error, onCancel, onSubmit }: RoomFormProps) {
  const { register, reset, handleSubmit, formState: { errors } } = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
    defaultValues: getDefaultValues(room)
  });

  useEffect(() => {
    reset(getDefaultValues(room));
  }, [reset, room]);

  return (
    <form className="rounded-md border border-slate-200 bg-white p-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-5 flex items-start justify-between gap-4"><h2 className="text-lg font-semibold text-slate-950">{room ? "Sửa phòng học" : "Thêm phòng học"}</h2><button className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" onClick={onCancel} title="Đóng form" type="button"><X className="h-4 w-4" /></button></div>
      {error ? <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Mã phòng" error={errors.code?.message}><input className="input" {...register("code")} /></Field>
        <Field label="Tên phòng" error={errors.name?.message}><input className="input" {...register("name")} /></Field>
        <Field label="Sức chứa" error={errors.capacity?.message}><input className="input" min={1} type="number" {...register("capacity")} /></Field>
        <Field label="Vị trí" error={errors.location?.message}><input className="input" {...register("location")} /></Field>
        <Field label="Trạng thái" error={errors.status?.message}><select className="input" {...register("status")}><option value={EntityStatus.Active}>Active</option><option value={EntityStatus.Inactive}>Inactive</option></select></Field>
      </div>
      <div className="mt-6 flex justify-end gap-3"><button className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={onCancel} type="button">Hủy</button><button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" type="submit">Lưu</button></div>
    </form>
  );
}

function getDefaultValues(room?: Room): RoomFormValues {
  return { code: room?.code ?? "", name: room?.name ?? "", capacity: room?.capacity ?? 20, location: room?.location ?? "", status: room?.status ?? EntityStatus.Active };
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>{children}{error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}</label>;
}
