import { z } from "zod";
import { entityStatusSchema, optionalText, requiredText } from "@/validation/common";

export const roomSchema = z.object({
  code: requiredText,
  name: requiredText,
  capacity: z.coerce.number().int().min(1, "Suc chua phai lon hon 0"),
  location: optionalText,
  status: entityStatusSchema
});

export type RoomFormValues = z.infer<typeof roomSchema>;
