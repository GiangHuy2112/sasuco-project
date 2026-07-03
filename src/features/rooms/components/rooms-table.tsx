"use client";

import { Edit3, Trash2 } from "lucide-react";
import type { Room } from "@/lib/types";

type RoomsTableProps = {
  rooms: Room[];
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onEdit: (room: Room) => void;
  onDelete: (room: Room) => void;
};

export function RoomsTable({ rooms, page, pageSize, totalItems, onPageChange, onEdit, onDelete }: RoomsTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50"><tr><Th>Phòng</Th><Th>Sức chứa</Th><Th>Vị trí</Th><Th>Trạng thái</Th><Th align="right">Thao tác</Th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rooms.length === 0 ? <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={5}>Không có phòng học phù hợp.</td></tr> : rooms.map((room) => (
              <tr className="hover:bg-slate-50" key={room.id}><Td><div className="font-medium text-slate-950">{room.code}</div><div className="text-slate-500">{room.name}</div></Td><Td>{room.capacity}</Td><Td>{room.location ?? ""}</Td><Td><span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{room.status}</span></Td><Td align="right"><div className="flex justify-end gap-2"><button className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" onClick={() => onEdit(room)} title="Sửa" type="button"><Edit3 className="h-4 w-4" /></button><button className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50" onClick={() => onDelete(room)} title="Xóa" type="button"><Trash2 className="h-4 w-4" /></button></div></Td></tr>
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
