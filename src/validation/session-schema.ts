import { z } from "zod";
import { optionalText, requiredText } from "@/validation/common";

export const sessionSchema = z.object({
  courseId: requiredText,
  teacherId: requiredText,
  roomId: requiredText,
  startTime: requiredText,
  endTime: requiredText,
  topic: optionalText
}).refine((value) => new Date(value.startTime).getTime() < new Date(value.endTime).getTime(), {
  message: "Giờ kết thúc phải sau giờ bắt đầu",
  path: ["endTime"]
});

export type SessionFormValues = z.infer<typeof sessionSchema>;
