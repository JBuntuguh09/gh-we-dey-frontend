import { z } from "zod";
import { PARTS_OF_SPEECH, USER_STATUSES } from "./constants";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address."));

const name = z.string().trim().min(2, "Name must be at least 2 characters.").max(60, "Name is too long.");

const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters.")
  .max(30, "Username is too long.")
  .regex(/^[a-z0-9_.]+$/, "Use only letters, numbers, dots and underscores.");

const password = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(100, "Password is too long.")
  .regex(/[a-zA-Z]/, "Password must contain a letter.")
  .regex(/[0-9]/, "Password must contain a number.");

export const registerSchema = z
  .object({ name, username, email, password, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const roleId = z.coerce.number().int().positive("Choose a role.");

/** Admin: create an account for someone. */
export const createUserSchema = z.object({ name, username, email, password, roleId });

/** Admin: edit an account. */
export const updateUserSchema = z.object({
  name,
  email,
  roleId,
  status: z.enum(USER_STATUSES, { error: "Choose a status." }),
});

export const loginSchema = z.object({
  // The API accepts either; emails are stored in lower case.
  login: z
    .string()
    .trim()
    .min(1, "Enter your email or username.")
    .transform((v) => (v.includes("@") ? v.toLowerCase() : v)),
  password: z.string().min(1, "Enter your password."),
});

export const wordSchema = z.object({
  term: z.string().trim().min(1, "Enter the word or phrase.").max(60, "Keep it under 60 characters."),
  meaning: z
    .string()
    .trim()
    .min(3, "Give a meaning of at least 3 characters.")
    .max(1000, "Keep the meaning under 1000 characters."),
  example: z
    .string()
    .trim()
    .max(300, "Keep the example under 300 characters.")
    .transform((v) => (v === "" ? null : v)),
  partOfSpeech: z.enum(PARTS_OF_SPEECH, { error: "Choose a part of speech." }),
  languageId: z.coerce.number().int().positive("Choose a language."),
});

export const reviewNoteSchema = z
  .string()
  .trim()
  .max(500, "Keep the note under 500 characters.")
  .transform((v) => (v === "" ? null : v));

export type WordInput = z.infer<typeof wordSchema>;
export type FieldErrors = Partial<Record<string, string[]>>;
