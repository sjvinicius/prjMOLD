"use server";

import { createClient } from "@/utils/supabase/server";
import { getSupabaseAdminClient } from "@/utils/supabase/admin";
import { sendPasswordResetOtpEmail } from "@/lib/email/resend";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormData,
  type ResetPasswordFormData,
} from "@/utils/validations/auth";

export interface PasswordResetActionResult {
  success: boolean;
  message?: string;
  error?: string;
}

const GENERIC_REQUEST_MESSAGE =
  "Se existir uma conta cadastrada com este e-mail, enviaremos um código de confirmação em instantes.";

const REQUEST_COOLDOWN_MS = 60_000;

// Proteção best-effort por instância; em ambiente serverless multi-instância,
// recomenda-se combinar com rate limit distribuído (ex.: WAF/Upstash).
const requestCooldownMap = new Map<string, number>();

function hasRequiredEnvVars(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.RESEND_API_KEY &&
      process.env.RESEND_FROM_EMAIL
  );
}

function pruneExpiredCooldowns(now: number): void {
  if (requestCooldownMap.size < 200) {
    return;
  }

  for (const [key, timestamp] of requestCooldownMap.entries()) {
    if (now - timestamp >= REQUEST_COOLDOWN_MS) {
      requestCooldownMap.delete(key);
    }
  }
}

export async function requestPasswordReset(
  rawData: ForgotPasswordFormData
): Promise<PasswordResetActionResult> {
  const parsed = forgotPasswordSchema.safeParse(rawData);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Informe um e-mail válido.",
    };
  }

  if (!hasRequiredEnvVars()) {
    console.error("[password-reset] Variáveis de ambiente obrigatórias ausentes.");
    return {
      success: false,
      error: "Serviço de recuperação indisponível no momento. Tente novamente mais tarde.",
    };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const now = Date.now();
  pruneExpiredCooldowns(now);

  const lastRequestAt = requestCooldownMap.get(email);
  if (lastRequestAt && now - lastRequestAt < REQUEST_COOLDOWN_MS) {
    return {
      success: true,
      message: GENERIC_REQUEST_MESSAGE,
    };
  }

  try {
    const supabaseAdmin = await getSupabaseAdminClient();
    const { data, error } = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email,
    });

    if (error || !data?.properties?.email_otp) {
      // Mantém resposta genérica para evitar enumeração de contas cadastradas.
      requestCooldownMap.set(email, now);
      return {
        success: true,
        message: GENERIC_REQUEST_MESSAGE,
      };
    }

    const emailResult = await sendPasswordResetOtpEmail({
      to: email,
      code: data.properties.email_otp,
    });

    if (!emailResult.ok) {
      return {
        success: false,
        error: "Não foi possível enviar o e-mail de recuperação no momento. Tente novamente em instantes.",
      };
    }

    requestCooldownMap.set(email, now);
    return {
      success: true,
      message: GENERIC_REQUEST_MESSAGE,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.name : "UnknownError";
    console.error("[password-reset] Erro ao solicitar recuperação:", reason);
    return {
      success: false,
      error: "Não foi possível processar a solicitação agora. Tente novamente.",
    };
  }
}

export async function confirmPasswordReset(
  rawData: ResetPasswordFormData
): Promise<PasswordResetActionResult> {
  // Valida código, política de senha e confirmação antes de verifyOtp
  // para evitar consumir o código de uso único em caso de senha inválida.
  const parsed = resetPasswordSchema.safeParse(rawData);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Verifique os dados informados.",
    };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const code = parsed.data.code.trim();

  try {
    const supabase = await createClient();

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "recovery",
    });

    if (verifyError) {
      return {
        success: false,
        error: "Código inválido ou expirado. Solicite um novo código.",
      };
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (updateError) {
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);

      const message = updateError.message.toLowerCase();
      if (
        message.includes("different from the old") ||
        message.includes("same password")
      ) {
        return {
          success: false,
          error: "A nova senha deve ser diferente da senha atual.",
        };
      }

      return {
        success: false,
        error: "Não foi possível atualizar a senha. Verifique se ela atende aos requisitos e tente novamente.",
      };
    }

    await supabase.auth.signOut({ scope: "global" }).catch(() => undefined);
    requestCooldownMap.delete(email);

    return {
      success: true,
      message: "Senha redefinida com sucesso! Você já pode entrar com sua nova senha.",
    };
  } catch (error) {
    const reason = error instanceof Error ? error.name : "UnknownError";
    console.error("[password-reset] Erro ao redefinir senha:", reason);
    return {
      success: false,
      error: "Erro ao redefinir a senha. Tente novamente.",
    };
  }
}
