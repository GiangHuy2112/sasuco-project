"use client";

import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { CourseForm } from "@/features/courses/components/course-form";
import { CoursesTable } from "@/features/courses/components/courses-table";
import { checkRoomConflict, checkTeacherConflict } from "@/lib/conflict";
import { EntityStatus } from "@/lib/types";
import type { Course, CourseSession } from "@/lib/types";
import { useSasucoStore } from "@/stores/sasuco.store";
import type { CourseFormValues } from "@/validation/course-schema";

const pageSize = 5;

export function CoursesView() {
  const teachers = useSasucoStore((state) => state.teachers);
  const rooms = useSasucoStore((state) => state.rooms);
  const courses = useSasucoStore((state) => state.courses);
  const courseSessions = useSasucoStore((state) => state.courseSessions);
  const addCourse = useSasucoStore((state) => state.addCourse);
  const updateCourse = useSasucoStore((state) => state.updateCourse);
  const deleteCourse = useSasucoStore((state) => state.deleteCourse);
  const replaceCourseSessions = useSasucoStore((state) => state.replaceCourseSessions);

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editingCourse, setEditingCourse] = useState<Course | undefined>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState<string | undefined>();

  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return courses;

    return courses.filter((course) => {
      const teacher = teachers.find((item) => item.id === course.teacherId);
      const room = rooms.find((item) => item.id === course.roomId);
      const haystack = [
        course.code,
        course.name,
        course.status,
        teacher?.fullName,
        teacher?.code,
        room?.name,
        room?.code
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [courses, query, rooms, teachers]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedCourses = filteredCourses.slice((safePage - 1) * pageSize, safePage * pageSize);
  const editingSessions = useMemo(
    () =>
      editingCourse
        ? courseSessions.filter((session) => session.courseId === editingCourse.id)
        : [],
    [courseSessions, editingCourse]
  );

  function openCreateForm() {
    setEditingCourse(undefined);
    setMessage(undefined);
    setIsFormOpen(true);
  }

  function openEditForm(course: Course) {
    setEditingCourse(course);
    setMessage(undefined);
    setIsFormOpen(true);
  }

  function closeForm() {
    setEditingCourse(undefined);
    setMessage(undefined);
    setIsFormOpen(false);
  }

  function closeFormAfterSave(successMessage: string) {
    setEditingCourse(undefined);
    setIsFormOpen(false);
    setMessage(successMessage);
  }

  function handleSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleDelete(course: Course) {
    const result = deleteCourse(course.id);
    if (editingCourse?.id === course.id) {
      setEditingCourse(undefined);
      setIsFormOpen(false);
    }
    setMessage(result.ok ? `Đã xóa khóa "${course.code} - ${course.name}".` : result.error);
  }

  function handleSubmit(values: CourseFormValues) {
    const validationMessage = validateCourseBeforeSave(values, editingCourse);
    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    if (editingCourse) {
      const result = updateCourse(editingCourse.id, {
        code: values.code,
        name: values.name,
        teacherId: values.teacherId,
        roomId: values.roomId,
        openingDate: values.openingDate,
        minStudents: values.minStudents,
        maxStudents: values.maxStudents,
        status: values.status,
        description: values.description
      });

      if (!result.ok) {
        setMessage(result.error);
        return;
      }

      replaceCourseSessions(editingCourse.id, buildSessionInputs(editingCourse.id, values));
      closeFormAfterSave(`Đã cập nhật khóa "${values.code} - ${values.name}".`);
      return;
    }

    const createdCourse = addCourse({
      code: values.code,
      name: values.name,
      teacherId: values.teacherId,
      roomId: values.roomId,
      openingDate: values.openingDate,
      minStudents: values.minStudents,
      maxStudents: values.maxStudents,
      status: values.status,
      description: values.description
    });

    replaceCourseSessions(createdCourse.id, buildSessionInputs(createdCourse.id, values));
    closeFormAfterSave(`Đã thêm khóa "${values.code} - ${values.name}".`);
  }

  function validateCourseBeforeSave(values: CourseFormValues, currentCourse?: Course): string | undefined {
    const teacher = teachers.find((item) => item.id === values.teacherId);
    if (!teacher) return "Giảng viên được chọn không tồn tại.";
    if (teacher.status !== EntityStatus.Active) {
      return `Giảng viên ${teacher.code} - ${teacher.fullName} đang inactive, không thể gắn vào khóa học mới.`;
    }

    const room = rooms.find((item) => item.id === values.roomId);
    if (!room) return "Phòng học được chọn không tồn tại.";
    if (room.status !== EntityStatus.Active) {
      return `Phòng ${room.code} - ${room.name} đang inactive, không thể dùng cho khóa học mới.`;
    }
    if (values.maxStudents > room.capacity) {
      return `Phòng ${room.code} - ${room.name} chỉ có sức chứa ${room.capacity} học viên, không đủ cho tối đa ${values.maxStudents} học viên.`;
    }

    const draftCourseId = currentCourse?.id ?? "__new_course__";
    const proposedCourse: Course = {
      id: draftCourseId,
      code: values.code,
      name: values.name,
      teacherId: values.teacherId,
      roomId: values.roomId,
      openingDate: values.openingDate,
      minStudents: values.minStudents,
      maxStudents: values.maxStudents,
      status: values.status,
      description: values.description,
      createdAt: currentCourse?.createdAt ?? "",
      updatedAt: currentCourse?.updatedAt ?? ""
    };
    const proposedSessions = buildDraftSessions(draftCourseId, values);
    const otherSessions = courseSessions.filter((session) => session.courseId !== draftCourseId);
    const sessionsForCheck = [...otherSessions, ...proposedSessions];
    const coursesForMessage = [
      ...courses.filter((course) => course.id !== draftCourseId),
      proposedCourse
    ];

    for (const session of proposedSessions) {
      const teacherConflict = checkTeacherConflict({
        session,
        sessions: sessionsForCheck,
        teachers,
        courses: coursesForMessage
      });

      if (!teacherConflict.ok) return teacherConflict.message;

      const roomConflict = checkRoomConflict({
        session,
        sessions: sessionsForCheck,
        rooms,
        courses: coursesForMessage
      });

      if (!roomConflict.ok) return roomConflict.message;
    }

    return undefined;
  }

  return (
    <section className="space-y-5">
      <PageHeader
        action={
          <button
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            onClick={openCreateForm}
            type="button"
          >
            <Plus className="h-4 w-4" />
            Thêm khóa học
          </button>
        }
        description="Quản lý chương trình, sĩ số, giảng viên, phòng học và lịch học."
        title="Khóa học"
      />

      {message && !isFormOpen ? (
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          {message}
        </div>
      ) : null}

      {isFormOpen ? (
        <CourseForm
          course={editingCourse}
          error={message}
          onCancel={closeForm}
          onSubmit={handleSubmit}
          rooms={rooms}
          sessions={editingSessions}
          teachers={teachers}
        />
      ) : null}

      <div className="rounded-md border border-slate-200 bg-white p-4">
        <label className="relative block max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Tìm theo mã, tên khóa, giảng viên, phòng, trạng thái"
            value={query}
          />
        </label>
      </div>

      <CoursesTable
        courses={paginatedCourses}
        onDelete={handleDelete}
        onEdit={openEditForm}
        onPageChange={setPage}
        page={safePage}
        pageSize={pageSize}
        rooms={rooms}
        sessions={courseSessions}
        teachers={teachers}
        totalItems={filteredCourses.length}
      />
    </section>
  );
}

function buildSessionInputs(courseId: string, values: CourseFormValues) {
  return values.sessions.map((session) => ({
    courseId,
    teacherId: values.teacherId,
    roomId: values.roomId,
    startTime: session.startTime,
    endTime: session.endTime,
    topic: session.topic
  }));
}

function buildDraftSessions(courseId: string, values: CourseFormValues): CourseSession[] {
  return values.sessions.map((session, index) => ({
    id: session.id ?? `draft_session_${index}`,
    courseId,
    teacherId: values.teacherId,
    roomId: values.roomId,
    startTime: session.startTime,
    endTime: session.endTime,
    topic: session.topic,
    createdAt: "",
    updatedAt: ""
  }));
}
