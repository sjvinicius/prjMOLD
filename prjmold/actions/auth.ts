"use server";

import { createClient } from "@/utils/supabase/server";
import type { LoginFormData, RegisterFormData } from "@/utils/validations/auth";

export async function login(data: LoginFormData, captchaToken: string) {

    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
        options: {
            captchaToken,
        },
    });


    if (error) {
        return {
            success: false,
            error: "autenticação incorreta.",
        };
    }

    return {
        success: true,
    };
}

export async function register(data: RegisterFormData) {
    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
            data: { name: data.name ?? "" },
        },
    });

    if (error) {
        if (
            error.message.toLowerCase().includes("already registered") ||
            error.message.toLowerCase().includes("user already")
        ) {
            return { success: false, error: "Este e-mail já está cadastrado. Faça login." };
        }
        return { success: false, error: "Erro ao criar conta. Tente novamente." };
    }

    return { success: true, needsEmailConfirmation: true };
}