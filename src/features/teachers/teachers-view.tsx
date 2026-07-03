"use client";

import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { TeacherForm } from "@/features/teachers/components/teacher-form";
import { TeachersTable } from "@/features/teachers/components/teachers-table";
import type { Teacher } from "@/lib/types";
import { useSasucoStore } from "@/stores/sasuco.store";
import type { TeacherFormValues } from "@/validation/teacher-schema";

const pageSize = 8;

export function TeachersView() {
  const teachers = useSasucoStore((state) => state.teachers);
  const addTeacher = useSasucoStore((state) => state.addTeacher);
  const updateTeacher = useSasucoStore((state) => state.updateTeacher);
  const deleteTeacher = useSasucoStore((state) => state.deleteTeacher);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | undefined>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState<string | undefined>();

  const filteredTeachers = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return teachers;
    return teachers.filter((teacher) => [teacher.code, teacher.fullName, teacher.phone, teacher.email, teacher.specialization, teacher.status].filter(Boolean).join(" ").toLowerCase().includes(keyword));
  }, [query, teachers]);
  const totalPages = Math.max(1, Math.ceil(filteredTeachers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedTeachers = filteredTeachers.slice((safePage - 1) * pageSize, safePage * pageSize);

  function openCreate() {
    setEditingTeacher(undefined);
    setMessage(undefined);
    setIsFormOpen(true);
  }

  function openEdit(teacher: Teacher) {
    setEditingTeacher(teacher);
    setMessage(undefined);
    setIsFormOpen(true);
  }

  function closeForm() {
    setEditingTeacher(undefined);
    setMessage(undefined);
    setIsFormOpen(false);
  }

  function handleSubmit(values: TeacherFormValues) {
    if (editingTeacher) {
      const result = updateTeacher(editingTeacher.id, values);
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setEditingTeacher(undefined);
      setIsFormOpen(false);
      setMessage(`Đã cập nhật giảng viên ${values.code} - ${values.fullName}.`);
      return;
    }
    addTeacher(values);
    setIsFormOpen(false);
    setMessage(`Đã thêm giảng viên ${values.code} - ${values.fullName}.`);
  }

  function handleDelete(teacher: Teacher) {
    const result = deleteTeacher(teacher.id);
    setMessage(result.ok ? `Đã xóa giảng viên ${teacher.code} - ${teacher.fullName}.` : result.error);
  }

  return (
    <section className="space-y-5">
      <PageHeader action={<button className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" onClick={openCreate} type="button"><Plus className="h-4 w-4" />Thêm giảng viên</button>} title="Giảng viên" description="Quản lý hồ sơ, trạng thái và chuyên môn giảng viên." />
      {message && !isFormOpen ? <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</div> : null}
      {isFormOpen ? <TeacherForm error={message} onCancel={closeForm} onSubmit={handleSubmit} teacher={editingTeacher} /> : null}
      <SearchBox onChange={(value) => { setQuery(value); setPage(1); }} value={query} />
      <TeachersTable teachers={paginatedTeachers} page={safePage} pageSize={pageSize} totalItems={filteredTeachers.length} onPageChange={setPage} onEdit={openEdit} onDelete={handleDelete} />
    </section>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <label className="relative block max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" onChange={(event) => onChange(event.target.value)} placeholder="Tìm theo mã, tên, SĐT, email, chuyên môn" value={value} />
      </label>
    </div>
  );
}
