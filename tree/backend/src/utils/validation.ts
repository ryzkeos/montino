import { z } from "zod";
import { AppError } from "./errors.js";

export const parse_body = <T extends z.ZodTypeAny>(schema: T, data: unknown): z.infer<T> => {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fields[key]) fields[key] = issue.message;
  }
  throw new AppError(400, "validation_error", "Check the highlighted fields and try again.", fields);
};

export const text = (label: string, max: number) =>
  z.string({ error: `${label} is required.` }).trim().max(max, `${label} must be ${max} characters or less.`);

export const required_text = (label: string, max: number) => text(label, max).min(1, `${label} is required.`);

export const optional_text = (label: string, max: number) => text(label, max).default("");

export const optional_date = z
  .string()
  .trim()
  .default("")
  .refine(
    (value) => value === "" || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))),
    "Use a valid date."
  );

export const optional_int = (label: string, min: number, max: number) =>
  z
    .union([z.number(), z.string(), z.null()])
    .default(null)
    .transform((value) => (value === "" || value === null ? null : Number(value)))
    .refine(
      (value) => value === null || (Number.isInteger(value) && value >= min && value <= max),
      `${label} must be a whole number from ${min} to ${max}.`
    );

export const required_int = (label: string, min: number, max: number) =>
  z
    .union([z.number(), z.string()])
    .transform((value) => (value === "" ? Number.NaN : Number(value)))
    .refine((value) => Number.isInteger(value) && value >= min && value <= max, `${label} must be a whole number from ${min} to ${max}.`);

export const id_param = (value: string | string[] | undefined): number => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) throw new AppError(400, "bad_id", "The id in the link is not valid.");
  return parsed;
};

export const password_rule = z
  .string({ error: "Password is required." })
  .min(8, "Use at least 8 characters.")
  .max(72, "Use 72 characters or less.")
  .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), "Use at least one letter and one number.");
