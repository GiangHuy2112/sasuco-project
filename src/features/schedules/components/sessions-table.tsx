"use client";

import { Edit3, Trash2 } from "lucide-react";
import type { Course, CourseSession, Room, Teacher } from "@/lib/types";

type SessionsTableProps = {
  sessions: CourseSession[];
  courses: Course[];
  teachers: Teacher[];
  rooms: Room[];
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onEdit: (session: CourseSession) => void;
  onDelete: (session: CourseSession) => void;
};

export function SessionsTable({ sessions, courses, teachers, rooms, page, pageSize, totalItems, onPageChange, onEdit, onDelete }: SessionsTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50"><tr><Th>Khóa</Th><Th>Giảng viên</Th><Th>Phòng</Th><Th>Bắt đầu</Th><Th>Kết thúc</Th><Th>Chủ đề</Th><Th align="right">Thao tác</Th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {sessions.length === 0 ? <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={7}>Không có buổi học phù hợp.</td></tr> : sessions.map((session) => (
              <tr className="hover:bg-slate-50" key={session.id}><Td>{courseLabel(courses, session.courseId)}</Td><Td>{teacherLabel(teachers, session.teacherId)}</Td><Td>{roomLabel(rooms, session.roomId)}</Td><Td>{formatDateTime(session.startTime)}</Td><Td>{formatDateTime(session.endTime)}</Td><Td>{session.topic ?? ""}</Td><Td align="right"><div className="flex justify-end gap-2"><button className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" onClick={() => onEdit(session)} title="Sửa" type="button"><Edit3 className="h-4 w-4" /></button><button className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50" onClick={() => onDelete(session)} title="Xóa" type="button"><Trash2 className="h-4 w-4" /></button></div></Td></tr>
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
function courseLabel(courses: Course[], id: string) { const course = courses.find((item) => item.id === id); return course ? `${course.code} - ${course.name}` : "Không rõ"; }
function teacherLabel(teachers: Teacher[], id: string) { const teacher = teachers.find((item) => item.id === id); return teacher ? `${teacher.code} - ${teacher.fullName}` : "Không rõ"; }
function roomLabel(rooms: Room[], id: string) { const room = rooms.find((item) => item.id === id); return room ? `${room.code} - ${room.name}` : "Không rõ"; }
function formatDateTime(value: string) { return new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value)); }
