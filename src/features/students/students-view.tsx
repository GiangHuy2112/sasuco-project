"use client";

import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { StudentForm } from "@/features/students/components/student-form";
import { StudentsTable } from "@/features/students/components/students-table";
import type { Student } from "@/lib/types";
import { useSasucoStore } from "@/stores/sasuco.store";
import type { StudentFormValues } from "@/validation/student-schema";

const pageSize = 8;

export function StudentsView() {
  const students = useSasucoStore((state) => state.students);
  const addStudent = useSasucoStore((state) => state.addStudent);
  const updateStudent = useSasucoStore((state) => state.updateStudent);
  const deleteStudent = useSasucoStore((state) => state.deleteStudent);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editingStudent, setEditingStudent] = useState<Student | undefined>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState<string | undefined>();
  const filteredStudents = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return students;
    return students.filter((student) => [student.code, student.fullName, student.phone, student.email, student.status].filter(Boolean).join(" ").toLowerCase().includes(keyword));
  }, [query, students]);
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedStudents = filteredStudents.slice((safePage - 1) * pageSize, safePage * pageSize);
  function closeForm() { setEditingStudent(undefined); setMessage(undefined); setIsFormOpen(false); }
  function handleSubmit(values: StudentFormValues) {
    if (editingStudent) {
      const result = updateStudent(editingStudent.id, values);
      if (!result.ok) { setMessage(result.error); return; }
      setEditingStudent(undefined); setIsFormOpen(false); setMessage(`Đã cập nhật học viên ${values.code} - ${values.fullName}.`); return;
    }
    addStudent(values); setIsFormOpen(false); setMessage(`Đã thêm học viên ${values.code} - ${values.fullName}.`);
  }
  function handleDelete(student: Student) { const result = deleteStudent(student.id); setMessage(result.ok ? `Đã xóa học viên ${student.code} - ${student.fullName}.` : result.error); }
  return (
    <section className="space-y-5">
      <PageHeader action={<button className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" onClick={() => { setEditingStudent(undefined); setMessage(undefined); setIsFormOpen(true); }} type="button"><Plus className="h-4 w-4" />Thêm học viên</button>} title="Học viên" description="Quản lý hồ sơ, liên hệ và trạng thái học viên." />
      {message && !isFormOpen ? <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</div> : null}
      {isFormOpen ? <StudentForm error={message} onCancel={closeForm} onSubmit={handleSubmit} student={editingStudent} /> : null}
      <SearchBox value={query} onChange={(value) => { setQuery(value); setPage(1); }} />
      <StudentsTable students={paginatedStudents} page={safePage} pageSize={pageSize} totalItems={filteredStudents.length} onPageChange={setPage} onEdit={(student) => { setEditingStudent(student); setMessage(undefined); setIsFormOpen(true); }} onDelete={handleDelete} />
    </section>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <div className="rounded-md border border-slate-200 bg-white p-4"><label className="relative block max-w-xl"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input pl-9" onChange={(event) => onChange(event.target.value)} placeholder="Tìm theo mã, tên, SĐT, email" value={value} /></label></div>;
}
