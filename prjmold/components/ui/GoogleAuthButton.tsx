"use client";

import { createClient } from "@/utils/supabase/client";

interface GoogleAuthButtonProps {
  next?: string;
}

export default function GoogleAuthButton({ next = "/products" }: GoogleAuthButtonProps) {
  const handleClick = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${next}`,
      },
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="
        flex w-full items-center justify-center gap-3
        rounded
        border border-[#FFCD92]/20
        bg-white/5
        px-4 py-3
        text-sm text-white
        transition-opacity duration-200
        hover:opacity-80
      "
    >
      {/* Google SVG icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        width="18"
        height="18"
        aria-hidden="true"
      >
        <path
          fill="#EA4335"
          d="M24 9.5c3.14 0 5.95 1.08 8.17 2.86l6.1-6.1C34.46 3.08 29.5 1 24 1 14.82 1 7.07 6.47 3.68 14.21l7.1 5.52C12.6 13.56 17.87 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.1-5.52C1.23 16.91 0 20.33 0 24c0 3.67 1.23 7.09 3.43 9.95l7.1-5.36z"
        />
        <path
          fill="#34A853"
          d="M24 47c5.5 0 10.11-1.82 13.48-4.93l-7.73-6c-1.86 1.26-4.25 2-5.75 2-6.13 0-11.4-4.06-13.22-9.73l-7.1 5.36C7.07 41.53 14.82 47 24 47z"
        />
        <path fill="none" d="M0 0h48v48H0z" />
      </svg>
      Continuar com Google
    </button>
  );
}
