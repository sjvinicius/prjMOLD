import { z } from "zod";

export const loginSchema = z.object({
    email: z.email("e-mail inválido."),

    password: z
        .string()
        .min(1, "senha inválida.")
        .max(32, "senha inválida."),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const passwordPolicySchema = z
  .string()
  .min(8, "A senha deve ter pelo menos 8 caracteres.")
  .regex(/[A-Z]/, "A senha deve conter pelo menos uma letra maiúscula.")
  .regex(/[a-z]/, "A senha deve conter pelo menos uma letra minúscula.")
  .regex(/[^A-Za-z0-9]/, "A senha deve conter pelo menos um caractere especial.");

export const registerSchema = z
  .object({
    name: z.string().optional(),
    email: z.email("E-mail inválido."),
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.email("E-mail inválido."),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    email: z.email("E-mail inválido."),
    code: z
      .string()
      .trim()
      .regex(/^\d{6,8}$/, "Informe o código numérico de 6 a 8 dígitos."),
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;