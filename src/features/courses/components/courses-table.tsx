"use client";

import { Edit3, Trash2 } from "lucide-react";
import type { Course, CourseSession, Room, Teacher } from "@/lib/types";

type CoursesTableProps = {
  courses: Course[];
  sessions: CourseSession[];
  teachers: Teacher[];
  rooms: Room[];
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
};

const statusLabels: Record<Course["status"], string> = {
  draft: "Nháp",
  enrolling: "Đang tuyển sinh",
  scheduled: "Đã xếp lịch",
  ongoing: "Đang học",
  completed: "Hoàn tất",
  cancelled: "Đã hủy"
};

export function CoursesTable({
  courses,
  sessions,
  teachers,
  rooms,
  page,
  pageSize,
  totalItems,
  onPageChange,
  onEdit,
  onDelete
}: CoursesTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <Th>Khóa học</Th>
              <Th>Giảng viên</Th>
              <Th>Phòng</Th>
              <Th>Khai giảng</Th>
              <Th>Sĩ số</Th>
              <Th>Buổi</Th>
              <Th>Trạng thái</Th>
              <Th align="right">Thao tác</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {courses.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-slate-500" colSpan={8}>
                  Không tìm thấy khóa học phù hợp.
                </td>
              </tr>
            ) : (
              courses.map((course) => (
                <tr className="hover:bg-slate-50" key={course.id}>
                  <Td>
                    <div className="font-medium text-slate-950">{course.code}</div>
                    <div className="text-slate-500">{course.name}</div>
                  </Td>
                  <Td>{getTeacherLabel(teachers, course.teacherId)}</Td>
                  <Td>{getRoomLabel(rooms, course.roomId)}</Td>
                  <Td>{formatDate(course.openingDate)}</Td>
                  <Td>
                    {course.minStudents} - {course.maxStudents}
                  </Td>
                  <Td>{sessions.filter((session) => session.courseId === course.id).length}</Td>
                  <Td>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                      {statusLabels[course.status]}
                    </span>
                  </Td>
                  <Td align="right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        onClick={() => onEdit(course)}
                        title="Sửa khóa học"
                        type="button"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        onClick={() => onDelete(course)}
                        title="Xóa khóa học"
                        type="button"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Trang {page} / {totalPages} · {totalItems} khóa học
        </p>
        <div className="flex gap-2">
          <button
            className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            type="button"
          >
            Trước
          </button>
          <button
            className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            type="button"
          >
            Sau
          </button>
        </div>
      </div>
    </div>
  );
}

function Th({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500" style={{ textAlign: align }}>
      {children}
    </th>
  );
}

function Td({
  children,
  align = "left"
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <td className="whitespace-nowrap px-4 py-3 text-slate-700" style={{ textAlign: align }}>
      {children}
    </td>
  );
}

function getTeacherLabel(teachers: Teacher[], teacherId: string): string {
  const teacher = teachers.find((item) => item.id === teacherId);
  return teacher ? `${teacher.code} - ${teacher.fullName}` : "Không rõ";
}

function getRoomLabel(rooms: Room[], roomId: string): string {
  const room = rooms.find((item) => item.id === roomId);
  return room ? `${room.code} - ${room.name}` : "Không rõ";
}

function formatDate(value: string): string {
  if (!value) return "";
  return new Intl.DateTimeFormat("vi-VN").format(new Date(value));
}
