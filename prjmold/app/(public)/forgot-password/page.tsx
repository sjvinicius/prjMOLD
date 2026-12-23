import ForgotPasswordForm from "@/components/ForgotPasswordForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recuperar senha",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <section
      className="
        relative flex min-h-screen w-full items-center justify-center
        overflow-hidden px-5
        bg-black/60
      "
    >
      <ForgotPasswordForm />
    </section>
  );
}
