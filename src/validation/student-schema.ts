import { z } from "zod";
import { entityStatusSchema, optionalText, requiredText } from "@/validation/common";

export const studentSchema = z.object({
  code: requiredText,
  fullName: requiredText,
  phone: requiredText,
  email: optionalText,
  dateOfBirth: optionalText,
  status: entityStatusSchema
});

export type StudentFormValues = z.infer<typeof studentSchema>;
