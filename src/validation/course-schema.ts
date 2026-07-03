import { z } from "zod";
import { CourseStatus } from "@/lib/types";
import { requiredText } from "@/validation/common";

export const courseStatusSchema = z.nativeEnum(CourseStatus);

export const courseSchema = z.object({
  code: requiredText,
  name: requiredText,
  teacherId: requiredText,
  roomId: requiredText,
  openingDate: requiredText,
  minStudents: z.coerce.number().int().min(1, "So hoc vien toi thieu phai lon hon 0"),
  maxStudents: z.coerce.number().int().min(1, "So hoc vien toi da phai lon hon 0"),
  status: courseStatusSchema,
  description: z.string().trim().optional(),
  sessions: z
    .array(
      z.object({
        id: z.string().optional(),
        startTime: requiredText,
        endTime: requiredText,
        topic: z.string().trim().optional()
      })
    )
    .min(1, "Can co it nhat 1 buoi hoc")
})
  .refine((value) => value.minStudents <= value.maxStudents, {
    message: "So hoc vien toi thieu khong duoc lon hon so toi da",
    path: ["maxStudents"]
  })
  .refine(
    (value) =>
      value.sessions.every(
        (session) => new Date(session.startTime).getTime() < new Date(session.endTime).getTime()
      ),
    {
      message: "Gio ket thuc phai sau gio bat dau",
      path: ["sessions"]
    }
  );

export type CourseFormValues = z.infer<typeof courseSchema>;
