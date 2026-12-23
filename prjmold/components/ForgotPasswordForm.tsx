"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";

import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormData,
  type ResetPasswordFormData,
} from "@/utils/validations/auth";
import {
  confirmPasswordReset,
  requestPasswordReset,
} from "@/actions/password-reset";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Step = "request" | "reset" | "success";

const RESEND_COOLDOWN_SECONDS = 60;

export default function ForgotPasswordForm() {
  const [step, setStep] = useState<Step>("request");
  const [targetEmail, setTargetEmail] = useState<string>("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState<number>(0);
  const [isResending, setIsResending] = useState<boolean>(false);

  const requestForm = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const resetForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: "",
      code: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }

    const timerId = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [cooldown]);

  const handleRequestSubmit = async (data: ForgotPasswordFormData) => {
    setServerError(null);
    setInfoMessage(null);

    const normalizedEmail = data.email.trim().toLowerCase();
    const result = await requestPasswordReset({ email: normalizedEmail });

    if (!result.success) {
      setServerError(result.error ?? "Erro ao solicitar código.");
      return;
    }

    setTargetEmail(normalizedEmail);
    resetForm.reset({
      email: normalizedEmail,
      code: "",
      password: "",
      confirmPassword: "",
    });
    setInfoMessage(
      result.message ??
        "Se existir uma conta cadastrada com este e-mail, enviaremos um código de confirmação em instantes."
    );
    setCooldown(RESEND_COOLDOWN_SECONDS);
    setStep("reset");
  };

  const handleResendCode = async () => {
    if (cooldown > 0 || isResending || !targetEmail) {
      return;
    }

    setServerError(null);
    setInfoMessage(null);
    setIsResending(true);

    try {
      const result = await requestPasswordReset({ email: targetEmail });
      if (!result.success) {
        setServerError(result.error ?? "Não foi possível reenviar o código.");
        return;
      }

      setInfoMessage(result.message ?? "Novo código solicitado. Verifique sua caixa de entrada.");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } finally {
      setIsResending(false);
    }
  };

  const handleResetSubmit = async (data: ResetPasswordFormData) => {
    setServerError(null);
    setInfoMessage(null);

    const result = await confirmPasswordReset({
      ...data,
      email: targetEmail || data.email,
    });

    if (!result.success) {
      setServerError(result.error ?? "Erro ao redefinir senha.");
      return;
    }

    setInfoMessage(
      result.message ?? "Senha redefinida com sucesso! Você já pode entrar com sua nova senha."
    );
    setStep("success");
  };

  const handleChangeEmail = () => {
    setServerError(null);
    setInfoMessage(null);
    setStep("request");
  };

  if (step === "success") {
    return (
      <div className="relative z-10 w-full max-w-md p-5">
        <div
          className="
            w-full
            rounded
            border border-[#FFCD92]/10
            bg-white/3
            px-10 py-12.5
            text-center
            backdrop-blur-xl
            [-webkit-backdrop-filter:blur(20px)]
          "
        >
          <span className="text-[10px] uppercase tracking-[2px] text-[#FFCD92]">
            Recuperação concluída
          </span>
          <h2 className="mt-2.5 text-[1.4rem] font-medium text-white">
            Senha atualizada!
          </h2>
          <p className="mt-3 text-[0.9rem] leading-relaxed text-white/60">
            {infoMessage ?? "Sua senha foi redefinida com sucesso."}
          </p>
          <Link
            href="/signin"
            className="mt-8 inline-block rounded bg-[#FFCD92] px-6 py-3 text-[11px] font-bold uppercase tracking-[2px] text-black no-underline transition-all duration-300 hover:shadow-[0_10px_20px_rgba(255,205,146,0.2)]"
          >
            Ir para o login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 w-full max-w-md p-5" data-aos="zoom-in">
      <div
        className="
          w-full
          rounded
          border border-[#FFCD92]/10
          bg-white/3
          px-10 py-12.5
          text-center
          backdrop-blur-xl
          [-webkit-backdrop-filter:blur(20px)]
        "
      >
        <span className="text-[10px] uppercase tracking-[2px] text-[#FFCD92]">
          Área do Cliente
        </span>

        <h2 className="mt-2.5 text-[1.8rem] font-medium text-white">
          Recuperar senha
        </h2>

        {step === "request" ? (
          <>
            <p className="mb-8.75 mt-3 text-[0.9rem] leading-relaxed text-white/60">
              Informe seu e-mail cadastrado para receber um código de confirmação.
            </p>

            <form
              className="flex w-full flex-col items-center justify-center gap-5"
              onSubmit={requestForm.handleSubmit(handleRequestSubmit)}
            >
              <Input
                id="recovery-email"
                label="E-mail"
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                className="w-full text-sm lowercase"
                {...requestForm.register("email")}
                error={requestForm.formState.errors.email?.message}
              />

              {serverError && (
                <span className="text-xs text-red-400" role="alert">
                  {serverError}
                </span>
              )}

              <Button
                type="submit"
                className="w-full text-[11px]"
                disabled={requestForm.formState.isSubmitting}
                isdisabled={requestForm.formState.isSubmitting}
              >
                {requestForm.formState.isSubmitting
                  ? "Enviando..."
                  : "Enviar código"}
              </Button>

              <div className="mt-6.25 flex flex-col gap-2.5 text-xs">
                <Link
                  href="/signin"
                  className="text-[#FFCD92]/80 no-underline transition-opacity hover:text-[#FFCD92] hover:opacity-100"
                >
                  Voltar para o login
                </Link>
              </div>
            </form>
          </>
        ) : (
          <>
            <p className="mb-5 mt-3 text-[0.9rem] leading-relaxed text-white/60">
              Informe o código enviado para{" "}
              <span className="text-white/90">{targetEmail}</span> e defina sua
              nova senha.
            </p>

            {infoMessage && (
              <p className="mb-5 rounded border border-[#FFCD92]/20 bg-[#FFCD92]/5 px-3 py-2 text-xs leading-relaxed text-[#FFCD92]">
                {infoMessage}
              </p>
            )}

            <form
              className="flex w-full flex-col items-center justify-center gap-4"
              onSubmit={resetForm.handleSubmit(handleResetSubmit)}
            >
              <input type="hidden" {...resetForm.register("email")} />

              <Input
                id="recovery-code"
                label="Código de confirmação"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                placeholder="000000"
                className="w-full text-center text-sm tracking-[6px]"
                {...resetForm.register("code")}
                error={resetForm.formState.errors.code?.message}
              />

              <Input
                id="new-password"
                label="Nova senha"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="w-full text-sm"
                {...resetForm.register("password")}
                error={resetForm.formState.errors.password?.message}
              />

              <p className="w-full text-left text-[11px] leading-relaxed text-white/45">
                Mínimo de 8 caracteres, com pelo menos uma letra maiúscula, uma
                minúscula e um caractere especial.
              </p>

              <Input
                id="confirm-new-password"
                label="Confirmar nova senha"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="w-full text-sm"
                {...resetForm.register("confirmPassword")}
                error={resetForm.formState.errors.confirmPassword?.message}
              />

              {serverError && (
                <span className="text-xs text-red-400" role="alert">
                  {serverError}
                </span>
              )}

              <Button
                type="submit"
                className="mt-2 w-full text-[11px]"
                disabled={resetForm.formState.isSubmitting}
                isdisabled={resetForm.formState.isSubmitting}
              >
                {resetForm.formState.isSubmitting
                  ? "Redefinindo..."
                  : "Redefinir senha"}
              </Button>

              <div className="mt-4 flex w-full flex-col gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={cooldown > 0 || isResending}
                  className="text-[#FFCD92]/80 transition-opacity hover:text-[#FFCD92] disabled:cursor-not-allowed disabled:text-white/40"
                >
                  {isResending
                    ? "Reenviando código..."
                    : cooldown > 0
                      ? `Reenviar código em ${cooldown}s`
                      : "Reenviar código"}
                </button>

                <button
                  type="button"
                  onClick={handleChangeEmail}
                  className="text-white/60 transition-colors hover:text-white"
                >
                  Usar outro e-mail
                </button>

                <Link
                  href="/signin"
                  className="text-[#FFCD92]/80 no-underline transition-opacity hover:text-[#FFCD92] hover:opacity-100"
                >
                  Voltar para o login
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
