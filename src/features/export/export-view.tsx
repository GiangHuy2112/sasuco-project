"use client";

import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { downloadCsv, toCsv } from "@/lib/csv";
import { useSasucoStore } from "@/stores/sasuco.store";

const enrollmentStatusLabels = {
  pending: "Chờ xử lý",
  active: "Đang học",
  completed: "Hoàn tất",
  cancelled: "Đã hủy"
};

export function ExportView() {
  const students = useSasucoStore((state) => state.students);
  const rooms = useSasucoStore((state) => state.rooms);
  const teachers = useSasucoStore((state) => state.teachers);
  const courses = useSasucoStore((state) => state.courses);
  const courseSessions = useSasucoStore((state) => state.courseSessions);
  const enrollments = useSasucoStore((state) => state.enrollments);

  const [courseId, setCourseId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [message, setMessage] = useState<string | undefined>();

  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === courseId),
    [courseId, courses]
  );
  const selectedTeacher = useMemo(
    () => teachers.find((teacher) => teacher.id === teacherId),
    [teacherId, teachers]
  );

  function exportCourseStudents() {
    if (!selectedCourse) {
      setMessage("Vui lòng chọn khóa học cần export danh sách học viên.");
      return;
    }

    const rows = enrollments
      .filter((enrollment) => enrollment.courseId === selectedCourse.id)
      .map((enrollment) => {
        const student = students.find((item) => item.id === enrollment.studentId);
        return [
          student?.fullName ?? "Không rõ",
          student?.phone ?? "",
          student?.email ?? "",
          enrollmentStatusLabels[enrollment.status]
        ];
      });

    const csv = toCsv(["Tên học viên", "SĐT", "Email", "Trạng thái đăng ký"], rows);
    downloadCsv(`danh-sach-hoc-vien-${selectedCourse.code}.csv`, csv);
    setMessage(`Đã export danh sách học viên của khóa ${selectedCourse.code} - ${selectedCourse.name}.`);
  }

  function exportTeacherSchedule() {
    if (!selectedTeacher) {
      setMessage("Vui lòng chọn giảng viên cần export lịch dạy.");
      return;
    }

    const rows = courseSessions
      .filter((session) => session.teacherId === selectedTeacher.id)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .map((session) => {
        const course = courses.find((item) => item.id === session.courseId);
        const room = rooms.find((item) => item.id === session.roomId);
        return [
          course ? `${course.code} - ${course.name}` : "Không rõ",
          room ? `${room.code} - ${room.name}` : "Không rõ",
          formatDateTime(session.startTime),
          formatDateTime(session.endTime)
        ];
      });

    const csv = toCsv(["Tên khóa", "Phòng học", "Ngày giờ bắt đầu", "Ngày giờ kết thúc"], rows);
    downloadCsv(`lich-day-${selectedTeacher.code}.csv`, csv);
    setMessage(`Đã export lịch dạy của giảng viên ${selectedTeacher.code} - ${selectedTeacher.fullName}.`);
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Export CSV"
        description="Xuất CSV có BOM UTF-8 để Excel hiển thị tiếng Việt đúng font."
      />

      {message ? (
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          {message}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <ExportPanel
          buttonLabel="Export học viên"
          description="Xuất danh sách học viên đã đăng ký trong một khóa học."
          onExport={exportCourseStudents}
          title="Danh sách học viên của khóa"
        >
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Khóa học</span>
            <select className="input" onChange={(event) => setCourseId(event.target.value)} value={courseId}>
              <option value="">Chọn khóa học</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} - {course.name}
                </option>
              ))}
            </select>
          </label>
        </ExportPanel>

        <ExportPanel
          buttonLabel="Export lịch dạy"
          description="Xuất lịch dạy của một giảng viên theo các buổi học đã tạo."
          onExport={exportTeacherSchedule}
          title="Lịch dạy của giảng viên"
        >
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Giảng viên</span>
            <select className="input" onChange={(event) => setTeacherId(event.target.value)} value={teacherId}>
              <option value="">Chọn giảng viên</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.code} - {teacher.fullName}
                </option>
              ))}
            </select>
          </label>
        </ExportPanel>
      </div>
    </section>
  );
}

function ExportPanel({
  title,
  description,
  buttonLabel,
  onExport,
  children
}: {
  title: string;
  description: string;
  buttonLabel: string;
  onExport: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-950">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      <div className="mt-5 space-y-4">
        {children}
        <button
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          onClick={onExport}
          type="button"
        >
          <Download className="h-4 w-4" />
          {buttonLabel}
        </button>
      </div>
    </section>
  );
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
