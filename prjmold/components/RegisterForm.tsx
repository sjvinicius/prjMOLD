"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import Link from "next/link";

import { RegisterFormData, registerSchema } from "@/utils/validations/auth";
import { register as registerAction } from "@/actions/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import GoogleAuthButton from "@/components/ui/GoogleAuthButton";

export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    const result = await registerAction(data);

    if (!result.success) {
      setServerError(result.error ?? "Erro desconhecido.");
      return;
    }

    if (result.needsEmailConfirmation) {
      setSuccess(true);
    }
  };

  if (success) {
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
            Cadastro realizado
          </span>
          <h2 className="mt-2.5 text-[1.4rem] font-medium text-white">
            Conta criada!
          </h2>
          <p className="mt-3 text-[0.9rem] leading-relaxed text-white/60">
            Verifique seu e-mail para confirmar o cadastro.
          </p>
          <Link
            href="/signin"
            className="mt-8 inline-block text-xs text-[#FFCD92]/80 no-underline transition-opacity hover:text-[#FFCD92] hover:opacity-100"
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
          Criar conta
        </h2>

        <p className="mb-8.75 mt-3 text-[0.9rem] leading-relaxed text-white/60">
          Crie sua conta para acompanhar seus pedidos e projetos autorais.
        </p>

        {/* Google OAuth */}
        <GoogleAuthButton />

        {/* Separador */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-white/40">ou</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <form
          className="w-full flex flex-col gap-5 justify-center items-center"
          onSubmit={handleSubmit(onSubmit)}
        >
          <Input
            id="name"
            label="Nome (opcional)"
            type="text"
            placeholder="Seu nome"
            className="w-full text-sm"
            {...register("name")}
            error={errors.name?.message}
          />

          <Input
            id="email"
            label="E-mail"
            type="email"
            placeholder="seu@email.com"
            className="w-full text-sm lowercase"
            {...register("email")}
            error={errors.email?.message}
          />

          <Input
            id="password"
            label="Senha"
            type="password"
            placeholder="••••••••"
            className="w-full text-sm"
            {...register("password")}
            error={errors.password?.message}
          />

          <Input
            id="confirmPassword"
            label="Confirmar senha"
            type="password"
            placeholder="••••••••"
            className="w-full text-sm"
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
          />

          {serverError && (
            <span className="text-xs text-red-500">{serverError}</span>
          )}

          <Button
            type="submit"
            className="w-full text-[11px]"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Criando conta..." : "Criar conta"}
          </Button>

          {/* Footer */}
          <div className="mt-6.25 flex flex-col gap-2.5 text-xs">
            <span className="text-white/60">
              Já tem conta?{" "}
              <Link
                href="/signin"
                className="text-[#FFCD92]/80 no-underline transition-opacity hover:text-[#FFCD92] hover:opacity-100"
              >
                Entrar
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
