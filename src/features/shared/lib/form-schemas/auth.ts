import { z } from "zod";

export const loginFormSchema = z.object({
  email: z.string().email("Email không hợp lệ."),
  password: z.string().min(1, "Nhập mật khẩu."),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;