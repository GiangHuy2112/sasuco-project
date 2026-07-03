"use client";

import { Ban, Trash2 } from "lucide-react";
import type { Course, Enrollment, Room, Student } from "@/lib/types";

type EnrollmentsTableProps = {
  enrollments: Enrollment[];
  students: Student[];
  courses: Course[];
  rooms: Room[];
  onCancel: (enrollment: Enrollment) => void;
  onDelete: (enrollment: Enrollment) => void;
};

const statusLabels: Record<Enrollment["status"], string> = {
  pending: "Pending",
  active: "Active",
  completed: "Hoàn tất",
  cancelled: "Đã hủy"
};

export function EnrollmentsTable({
  enrollments,
  students,
  courses,
  rooms,
  onCancel,
  onDelete
}: EnrollmentsTableProps) {
  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <Th>Học viên</Th>
              <Th>Khóa học</Th>
              <Th>Phòng</Th>
              <Th>Ngày đăng ký</Th>
              <Th>Trạng thái</Th>
              <Th align="right">Thao tác</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {enrollments.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-slate-500" colSpan={6}>
                  Chưa có đăng ký học viên.
                </td>
              </tr>
            ) : (
              enrollments.map((enrollment) => {
                const course = courses.find((item) => item.id === enrollment.courseId);
                return (
                  <tr className="hover:bg-slate-50" key={enrollment.id}>
                    <Td>{getStudentLabel(students, enrollment.studentId)}</Td>
                    <Td>{course ? `${course.code} - ${course.name}` : "Không rõ"}</Td>
                    <Td>{course ? getRoomLabel(rooms, course.roomId) : "Không rõ"}</Td>
                    <Td>{formatDateTime(enrollment.enrolledAt)}</Td>
                    <Td>
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        {statusLabels[enrollment.status]}
                      </span>
                    </Td>
                    <Td align="right">
                      <div className="flex justify-end gap-2">
                        <button
                          className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={enrollment.status === "cancelled"}
                          onClick={() => onCancel(enrollment)}
                          title="Hủy đăng ký"
                          type="button"
                        >
                          <Ban className="h-4 w-4" />
                        </button>
                        <button
                          className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          onClick={() => onDelete(enrollment)}
                          title="Xóa đăng ký"
                          type="button"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </Td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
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

function getStudentLabel(students: Student[], studentId: string): string {
  const student = students.find((item) => item.id === studentId);
  return student ? `${student.code} - ${student.fullName}` : "Không rõ";
}

function getRoomLabel(rooms: Room[], roomId: string): string {
  const room = rooms.find((item) => item.id === roomId);
  return room ? `${room.code} - ${room.name}` : "Không rõ";
}

function formatDateTime(value: string): string {
  if (!value) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}
