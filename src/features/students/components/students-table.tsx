"use client";

import { Edit3, Trash2 } from "lucide-react";
import type { Student } from "@/lib/types";

type StudentsTableProps = {
  students: Student[];
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
};

export function StudentsTable({ students, page, pageSize, totalItems, onPageChange, onEdit, onDelete }: StudentsTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50"><tr><Th>Học viên</Th><Th>SĐT</Th><Th>Email</Th><Th>Ngày sinh</Th><Th>Trạng thái</Th><Th align="right">Thao tác</Th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 ? <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={6}>Không có học viên phù hợp.</td></tr> : students.map((student) => (
              <tr className="hover:bg-slate-50" key={student.id}>
                <Td><div className="font-medium text-slate-950">{student.code}</div><div className="text-slate-500">{student.fullName}</div></Td>
                <Td>{student.phone}</Td><Td>{student.email ?? ""}</Td><Td>{formatDate(student.dateOfBirth)}</Td><Td><Status value={student.status} /></Td>
                <Td align="right"><Actions onEdit={() => onEdit(student)} onDelete={() => onDelete(student)} /></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-500">Trang {page} / {totalPages} · {totalItems} dòng</p><div className="flex gap-2"><button className="rounded-md border border-slate-200 px-3 py-2 text-sm disabled:opacity-50" disabled={page <= 1} onClick={() => onPageChange(page - 1)} type="button">Trước</button><button className="rounded-md border border-slate-200 px-3 py-2 text-sm disabled:opacity-50" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} type="button">Sau</button></div></div>
    </div>
  );
}

function Th({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) { return <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500" style={{ textAlign: align }}>{children}</th>; }
function Td({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) { return <td className="whitespace-nowrap px-4 py-3 text-slate-700" style={{ textAlign: align }}>{children}</td>; }
function Status({ value }: { value: string }) { return <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{value}</span>; }
function Actions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) { return <div className="flex justify-end gap-2"><button className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" onClick={onEdit} title="Sửa" type="button"><Edit3 className="h-4 w-4" /></button><button className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50" onClick={onDelete} title="Xóa" type="button"><Trash2 className="h-4 w-4" /></button></div>; }
function formatDate(value?: string) { return value ? new Intl.DateTimeFormat("vi-VN").format(new Date(value)) : ""; }
