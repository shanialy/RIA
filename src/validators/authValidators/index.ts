import { z, ZodSchema } from "zod";

export const signupSchema: ZodSchema<{
  email: string;
  password: string;
}> = z.object({
  email: z.string().email("Invalid email format").max(255),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(100),
});

export const loginSchema: ZodSchema<{
  email: string;
  password: string;
}> = z.object({
  email: z.string().email("Invalid email format").max(255),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(100),
});

export const otpVerifySchema: ZodSchema<{
  email: string;
  otp: string;
}> = z.object({
  email: z.string(),
  otp: z.string(),
});

export const otpSendSchema: ZodSchema<{
  email: string;
  reason: string;
}> = z.object({
  email: z.string().email("Invalid email format").max(255),
  reason: z.string(),
});

export const changePasswordSchema: ZodSchema<{
  oldPassword: string;
  newPassword: string;
}> = z.object({
  oldPassword: z.string(),
  newPassword: z.string(),
});

export const resetPasswordSchema: ZodSchema<{
  password: string;
}> = z.object({
  password: z.string(),
});
