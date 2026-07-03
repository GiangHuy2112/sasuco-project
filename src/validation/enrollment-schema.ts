import { z } from "zod";
import { EnrollmentStatus } from "@/lib/types";
import { optionalText, requiredText } from "@/validation/common";

export const enrollmentStatusSchema = z.nativeEnum(EnrollmentStatus);

export const enrollmentSchema = z.object({
  courseId: requiredText,
  studentId: requiredText,
  status: enrollmentStatusSchema,
  note: optionalText
});

export type EnrollmentFormValues = z.infer<typeof enrollmentSchema>;
