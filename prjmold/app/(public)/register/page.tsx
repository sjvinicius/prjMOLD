import type { Metadata } from "next";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Cadastre-se | Mol·D",
  description: "Crie sua conta no Mol·D e acompanhe seus projetos autorais.",
};

export default function RegisterPage() {
  return (
    <main className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-black">
      <RegisterForm />
    </main>
  );
}
