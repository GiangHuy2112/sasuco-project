"use client";

import {
  AlertTriangle,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  Radio,
  UsersRound
} from "lucide-react";
import { useMemo } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { countActiveEnrollments } from "@/lib/course-status";
import { CourseStatus, EntityStatus } from "@/lib/types";
import type { Course, CourseSession, Enrollment, Room, Teacher } from "@/lib/types";
import { useSasucoStore } from "@/stores/sasuco.store";

const upcomingDays = 14;

export function DashboardView() {
  const teachers = useSasucoStore((state) => state.teachers);
  const rooms = useSasucoStore((state) => state.rooms);
  const courses = useSasucoStore((state) => state.courses);
  const courseSessions = useSasucoStore((state) => state.courseSessions);
  const enrollments = useSasucoStore((state) => state.enrollments);

  const now = useMemo(() => new Date(), []);
  const upcomingCourses = useMemo(
    () =>
      courses
        .filter((course) => isUpcoming(course.openingDate, upcomingDays, now))
        .sort((a, b) => new Date(a.openingDate).getTime() - new Date(b.openingDate).getTime()),
    [courses, now]
  );

  const atRiskCourses = useMemo(
    () =>
      upcomingCourses.filter(
        (course) => countActiveEnrollments(enrollments, course.id) < course.minStudents
      ),
    [enrollments, upcomingCourses]
  );

  const topTeachers = useMemo(
    () => getTopTeachersThisMonth({ teachers, sessions: courseSessions, now }),
    [courseSessions, now, teachers]
  );

  const alerts = useMemo(
    () =>
      buildOperationalAlerts({
        courses,
        courseSessions,
        enrollments,
        rooms,
        teachers,
        upcomingCourses
      }),
    [courseSessions, courses, enrollments, rooms, teachers, upcomingCourses]
  );

  const cards = [
    {
      label: "Khóa đang mở",
      value: courses.filter((course) =>
        [CourseStatus.Enrolling, CourseStatus.Scheduled].includes(course.status)
      ).length,
      icon: BookOpenCheck
    },
    {
      label: "Khóa đang diễn ra",
      value: courses.filter((course) => course.status === CourseStatus.Ongoing).length,
      icon: Radio
    },
    {
      label: "Khóa đã kết thúc",
      value: courses.filter((course) => course.status === CourseStatus.Completed).length,
      icon: CheckCircle2
    },
    {
      label: "Nguy cơ hủy",
      value: atRiskCourses.length,
      icon: AlertTriangle
    }
  ];

  return (
    <section className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Tổng quan vận hành trung tâm đào tạo SASUCO cho ban giám đốc."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div className="rounded-md border border-slate-200 bg-white p-5" key={card.label}>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <card.icon className="h-5 w-5 text-slate-500" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-950">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          icon={<CalendarClock className="h-5 w-5 text-slate-500" />}
          title={`Khóa sắp khai giảng (${upcomingDays} ngày tới)`}
        >
          <CourseList courses={upcomingCourses} enrollments={enrollments} rooms={rooms} />
        </Panel>

        <Panel
          icon={<AlertTriangle className="h-5 w-5 text-amber-600" />}
          title="Khóa có nguy cơ hủy"
        >
          <CourseList
            courses={atRiskCourses}
            emptyText="Không có khóa sắp khai giảng bị thiếu học viên tối thiểu."
            enrollments={enrollments}
            rooms={rooms}
          />
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel icon={<UsersRound className="h-5 w-5 text-slate-500" />} title="Giảng viên dạy nhiều nhất trong tháng">
          {topTeachers.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có lịch dạy trong tháng này.</p>
          ) : (
            <div className="space-y-3">
              {topTeachers.map((item, index) => (
                <div className="flex items-center justify-between rounded-md border border-slate-200 p-3" key={item.teacher.id}>
                  <div>
                    <p className="font-medium text-slate-950">
                      {index + 1}. {item.teacher.code} - {item.teacher.fullName}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{item.totalSessions} buổi dạy trong tháng</p>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-sm font-semibold text-slate-700">
                    {item.totalHours.toFixed(1)} giờ
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel icon={<AlertTriangle className="h-5 w-5 text-red-600" />} title="Cảnh báo vận hành">
          {alerts.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có cảnh báo vận hành.</p>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" key={alert}>
                  {alert}
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </section>
  );
}

function Panel({
  title,
  icon,
  children
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center gap-2">
        {icon}
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function CourseList({
  courses,
  enrollments,
  rooms,
  emptyText = "Không có khóa sắp khai giảng."
}: {
  courses: Course[];
  enrollments: Enrollment[];
  rooms: Room[];
  emptyText?: string;
}) {
  if (courses.length === 0) {
    return <p className="text-sm text-slate-500">{emptyText}</p>;
  }

  return (
    <div className="space-y-3">
      {courses.map((course) => {
        const activeCount = countActiveEnrollments(enrollments, course.id);
        const room = rooms.find((item) => item.id === course.roomId);

        return (
          <div className="rounded-md border border-slate-200 p-3" key={course.id}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-medium text-slate-950">
                  {course.code} - {course.name}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Khai giảng {formatDate(course.openingDate)} · {room ? `${room.code} - ${room.name}` : "Chưa rõ phòng"}
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-sm font-medium text-slate-700">
                {activeCount}/{course.minStudents} tối thiểu
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function getTopTeachersThisMonth({
  teachers,
  sessions,
  now
}: {
  teachers: Teacher[];
  sessions: CourseSession[];
  now: Date;
}) {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const totals = new Map<string, { totalSessions: number; totalHours: number }>();

  sessions.forEach((session) => {
    const startTime = new Date(session.startTime);
    if (startTime < monthStart || startTime >= nextMonthStart) return;

    const current = totals.get(session.teacherId) ?? { totalSessions: 0, totalHours: 0 };
    const hours = Math.max(
      0,
      (new Date(session.endTime).getTime() - startTime.getTime()) / (1000 * 60 * 60)
    );

    totals.set(session.teacherId, {
      totalSessions: current.totalSessions + 1,
      totalHours: current.totalHours + hours
    });
  });

  return teachers
    .map((teacher) => ({ teacher, ...(totals.get(teacher.id) ?? { totalSessions: 0, totalHours: 0 }) }))
    .filter((item) => item.totalSessions > 0)
    .sort((a, b) => b.totalSessions - a.totalSessions || b.totalHours - a.totalHours)
    .slice(0, 5);
}

function buildOperationalAlerts({
  courses,
  courseSessions,
  enrollments,
  rooms,
  teachers,
  upcomingCourses
}: {
  courses: Course[];
  courseSessions: CourseSession[];
  enrollments: Enrollment[];
  rooms: Room[];
  teachers: Teacher[];
  upcomingCourses: Course[];
}): string[] {
  const alerts: string[] = [];
  const unfinishedCourses = courses.filter(
    (course) => ![CourseStatus.Completed, CourseStatus.Cancelled].includes(course.status)
  );

  upcomingCourses.forEach((course) => {
    const activeCount = countActiveEnrollments(enrollments, course.id);
    if (activeCount < course.minStudents) {
      alerts.push(
        `Khóa ${course.code} - ${course.name} sắp khai giảng ngày ${formatDate(course.openingDate)} nhưng mới có ${activeCount}/${course.minStudents} học viên active.`
      );
    }
  });

  unfinishedCourses.forEach((course) => {
    const teacher = teachers.find((item) => item.id === course.teacherId);
    const room = rooms.find((item) => item.id === course.roomId);
    const sessionCount = courseSessions.filter((session) => session.courseId === course.id).length;

    if (!teacher) alerts.push(`Khóa ${course.code} - ${course.name} chưa có giảng viên hợp lệ.`);
    if (teacher?.status === EntityStatus.Inactive) {
      alerts.push(`Khóa ${course.code} - ${course.name} đang gắn với giảng viên inactive ${teacher.code} - ${teacher.fullName}.`);
    }

    if (!room) alerts.push(`Khóa ${course.code} - ${course.name} chưa có phòng học hợp lệ.`);
    if (room?.status === EntityStatus.Inactive) {
      alerts.push(`Khóa ${course.code} - ${course.name} đang gắn với phòng inactive ${room.code} - ${room.name}.`);
    }
    if (room && course.maxStudents > room.capacity) {
      alerts.push(`Khóa ${course.code} - ${course.name} có maxStudents ${course.maxStudents} vượt sức chứa phòng ${room.code} (${room.capacity}).`);
    }

    if (sessionCount === 0 && course.status !== CourseStatus.Draft) {
      alerts.push(`Khóa ${course.code} - ${course.name} chưa có buổi học nào dù đã mở vận hành.`);
    }
  });

  return alerts.slice(0, 12);
}

function isUpcoming(openingDate: string, days: number, now: Date): boolean {
  const openingTime = startOfDay(new Date(openingDate)).getTime();
  const today = startOfDay(now).getTime();
  const maxDate = today + days * 24 * 60 * 60 * 1000;
  return openingTime >= today && openingTime <= maxDate;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("vi-VN").format(new Date(value));
}
