import { z } from "zod";
import { entityStatusSchema, optionalText, requiredText } from "@/validation/common";

export const teacherSchema = z.object({
  code: requiredText,
  fullName: requiredText,
  phone: requiredText,
  email: optionalText,
  specialization: optionalText,
  status: entityStatusSchema
});

export type TeacherFormValues = z.infer<typeof teacherSchema>;
