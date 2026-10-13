import { z } from 'zod';

const phonePattern = /^\+?[0-9][0-9 .()-]{6,29}$/;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập email.')
    .email('Email không đúng định dạng.')
    .max(320, 'Email không được vượt quá 320 ký tự.'),
  password: z
    .string()
    .min(1, 'Vui lòng nhập mật khẩu.')
    .max(128, 'Mật khẩu không được vượt quá 128 ký tự.'),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Họ tên phải có ít nhất 2 ký tự.')
      .max(255, 'Họ tên không được vượt quá 255 ký tự.'),
    email: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập email.')
      .email('Email không đúng định dạng.')
      .max(320, 'Email không được vượt quá 320 ký tự.'),
    phone: z
      .string()
      .trim()
      .max(30, 'Số điện thoại không được vượt quá 30 ký tự.')
      .refine(
        (value) => value === '' || phonePattern.test(value),
        'Số điện thoại không đúng định dạng.',
      ),
    password: z
      .string()
      .min(12, 'Mật khẩu phải có ít nhất 12 ký tự.')
      .max(128, 'Mật khẩu không được vượt quá 128 ký tự.'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp.',
    path: ['confirmPassword'],
  });

export const verifyRegistrationSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập email.')
    .email('Email không đúng định dạng.')
    .max(320, 'Email không được vượt quá 320 ký tự.'),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP phải gồm đúng 6 chữ số.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, 'Vui lòng nhập mật khẩu hiện tại.')
    .max(128, 'Mật khẩu không được vượt quá 128 ký tự.'),
  newPassword: z.string()
    .min(12, 'Mật khẩu mới phải có ít nhất 12 ký tự.')
    .max(128, 'Mật khẩu mới không được vượt quá 128 ký tự.'),
  confirmNewPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới.'),
}).refine(data => data.newPassword === data.confirmNewPassword, {
  message: 'Mật khẩu xác nhận không khớp.',
  path: ['confirmNewPassword'],
});

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type VerifyRegistrationFormValues = z.infer<
  typeof verifyRegistrationSchema
>;
