"use client";

import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { SessionForm } from "@/features/schedules/components/session-form";
import { SessionsTable } from "@/features/schedules/components/sessions-table";
import { checkRoomConflict, checkStudentConflict, checkTeacherConflict } from "@/lib/conflict";
import { EnrollmentStatus, EntityStatus } from "@/lib/types";
import type { CourseSession } from "@/lib/types";
import { useSasucoStore } from "@/stores/sasuco.store";
import type { SessionFormValues } from "@/validation/session-schema";

const pageSize = 8;

export function SchedulesView() {
  const courses = useSasucoStore((state) => state.courses);
  const teachers = useSasucoStore((state) => state.teachers);
  const rooms = useSasucoStore((state) => state.rooms);
  const students = useSasucoStore((state) => state.students);
  const enrollments = useSasucoStore((state) => state.enrollments);
  const courseSessions = useSasucoStore((state) => state.courseSessions);
  const addCourseSession = useSasucoStore((state) => state.addCourseSession);
  const updateCourseSession = useSasucoStore((state) => state.updateCourseSession);
  const deleteCourseSession = useSasucoStore((state) => state.deleteCourseSession);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editingSession, setEditingSession] = useState<CourseSession | undefined>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState<string | undefined>();
  const filteredSessions = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return courseSessions;
    return courseSessions.filter((session) => {
      const course = courses.find((item) => item.id === session.courseId);
      const teacher = teachers.find((item) => item.id === session.teacherId);
      const room = rooms.find((item) => item.id === session.roomId);
      return [course?.code, course?.name, teacher?.fullName, room?.name, session.topic].filter(Boolean).join(" ").toLowerCase().includes(keyword);
    });
  }, [courseSessions, courses, query, rooms, teachers]);
  const totalPages = Math.max(1, Math.ceil(filteredSessions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedSessions = filteredSessions.slice((safePage - 1) * pageSize, safePage * pageSize);
  function closeForm() { setEditingSession(undefined); setMessage(undefined); setIsFormOpen(false); }
  function handleSubmit(values: SessionFormValues) {
    const validationMessage = validateSession(values, editingSession);
    if (validationMessage) { setMessage(validationMessage); return; }
    if (editingSession) {
      const result = updateCourseSession(editingSession.id, values);
      if (!result.ok) { setMessage(result.error); return; }
      setEditingSession(undefined); setIsFormOpen(false); setMessage("Đã cập nhật buổi học."); return;
    }
    addCourseSession(values); setIsFormOpen(false); setMessage("Đã thêm buổi học.");
  }
  function handleDelete(session: CourseSession) { const result = deleteCourseSession(session.id); setMessage(result.ok ? "Đã xóa buổi học." : result.error); }
  function validateSession(values: SessionFormValues, currentSession?: CourseSession): string | undefined {
    const course = courses.find((item) => item.id === values.courseId);
    if (!course) return "Khóa học được chọn không tồn tại.";
    const teacher = teachers.find((item) => item.id === values.teacherId);
    if (!teacher) return "Giảng viên được chọn không tồn tại.";
    if (teacher.status !== EntityStatus.Active) return `Giảng viên ${teacher.code} - ${teacher.fullName} đang inactive, không thể xếp lịch.`;
    const room = rooms.find((item) => item.id === values.roomId);
    if (!room) return "Phòng học được chọn không tồn tại.";
    if (room.status !== EntityStatus.Active) return `Phòng ${room.code} - ${room.name} đang inactive, không thể xếp lịch.`;
    if (course.maxStudents > room.capacity) return `Phòng ${room.code} - ${room.name} chỉ có sức chứa ${room.capacity}, không đủ cho khóa tối đa ${course.maxStudents} học viên.`;
    const proposedSession: CourseSession = { id: currentSession?.id ?? "__new_session__", courseId: values.courseId, teacherId: values.teacherId, roomId: values.roomId, startTime: values.startTime, endTime: values.endTime, topic: values.topic, createdAt: currentSession?.createdAt ?? "", updatedAt: currentSession?.updatedAt ?? "" };
    const sessionsForCheck = [...courseSessions.filter((session) => session.id !== proposedSession.id), proposedSession];
    const teacherConflict = checkTeacherConflict({ session: proposedSession, sessions: sessionsForCheck, teachers, courses });
    if (!teacherConflict.ok) return teacherConflict.message;
    const roomConflict = checkRoomConflict({ session: proposedSession, sessions: sessionsForCheck, rooms, courses });
    if (!roomConflict.ok) return roomConflict.message;
    const enrolledStudents = enrollments.filter((enrollment) => enrollment.courseId === values.courseId && [EnrollmentStatus.Active, EnrollmentStatus.Pending].includes(enrollment.status));
    for (const enrollment of enrolledStudents) {
      const conflict = checkStudentConflict({ studentId: enrollment.studentId, courseId: values.courseId, sessions: sessionsForCheck, enrollments, students, courses });
      if (!conflict.ok) return conflict.message;
    }
    return undefined;
  }
  return (
    <section className="space-y-5">
      <PageHeader action={<button className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" onClick={() => { setEditingSession(undefined); setMessage(undefined); setIsFormOpen(true); }} type="button"><Plus className="h-4 w-4" />Thêm buổi học</button>} title="Lịch học" description="Quản lý buổi học và chống trùng lịch giảng viên, phòng, học viên." />
      {message && !isFormOpen ? <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</div> : null}
      {isFormOpen ? <SessionForm courses={courses} error={message} onCancel={closeForm} onSubmit={handleSubmit} rooms={rooms} session={editingSession} teachers={teachers} /> : null}
      <div className="rounded-md border border-slate-200 bg-white p-4"><label className="relative block max-w-xl"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input pl-9" onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Tìm theo khóa, giảng viên, phòng, chủ đề" value={query} /></label></div>
      <SessionsTable courses={courses} rooms={rooms} teachers={teachers} sessions={paginatedSessions} page={safePage} pageSize={pageSize} totalItems={filteredSessions.length} onPageChange={setPage} onEdit={(session) => { setEditingSession(session); setMessage(undefined); setIsFormOpen(true); }} onDelete={handleDelete} />
    </section>
  );
}
