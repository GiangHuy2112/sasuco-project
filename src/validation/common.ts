import { z } from "zod";
import { EntityStatus } from "@/lib/types";

export const entityStatusSchema = z.nativeEnum(EntityStatus);

export const requiredText = z.string().trim().min(1, "Bat buoc nhap");

export const optionalText = z.string().trim().optional();
