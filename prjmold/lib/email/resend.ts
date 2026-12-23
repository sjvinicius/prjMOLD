const RESEND_API_URL = "https://api.resend.com/emails";
const OTP_CODE_REGEX = /^\d{6,8}$/;
const REQUEST_TIMEOUT_MS = 10_000;

interface SendPasswordResetOtpEmailParams {
  to: string;
  code: string;
}

interface SendEmailResult {
  ok: boolean;
  error?: string;
}

export async function sendPasswordResetOtpEmail({
  to,
  code,
}: SendPasswordResetOtpEmailParams): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    return {
      ok: false,
      error: "Configuração do serviço de e-mail ausente.",
    };
  }

  if (!OTP_CODE_REGEX.test(code)) {
    return {
      ok: false,
      error: "Código de confirmação em formato inválido.",
    };
  }

  const subject = "Seu código de recuperação de senha | Mol·D";
  const text = [
    "Olá,",
    "",
    "Recebemos uma solicitação para redefinir a senha da sua conta na Mol·D.",
    "",
    `Seu código de confirmação é: ${code}`,
    "",
    "Digite este código na tela de recuperação de senha para criar uma nova senha.",
    "Se você não fez esta solicitação, ignore este e-mail com segurança.",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#0b0b0b;font-family:Arial,Helvetica,sans-serif;color:#f5f5f5;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background-color:#141414;border:1px solid rgba(255,205,146,0.18);border-radius:8px;padding:36px 28px;text-align:center;">
            <tr>
              <td>
                <p style="margin:0;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#FFCD92;">
                  Recuperação de Senha
                </p>
                <h1 style="margin:12px 0 0;font-size:22px;font-weight:600;color:#ffffff;">
                  Mol·D
                </h1>
                <p style="margin:16px 0 24px;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.72);">
                  Use o código abaixo para confirmar sua identidade e definir uma nova senha:
                </p>
                <div style="display:inline-block;padding:16px 28px;background-color:rgba(255,205,146,0.08);border:1px solid rgba(255,205,146,0.35);border-radius:6px;font-size:28px;font-weight:700;letter-spacing:8px;color:#FFCD92;">
                  ${code}
                </div>
                <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:rgba(255,255,255,0.5);">
                  Este código é de uso único e expira conforme a política de segurança da conta.
                  Se você não solicitou a recuperação, pode ignorar este e-mail.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error("[resend] Falha ao enviar e-mail de recuperação. Status:", response.status);
      return {
        ok: false,
        error: "Falha ao enviar o e-mail de recuperação.",
      };
    }

    return { ok: true };
  } catch (error) {
    const reason = error instanceof Error ? error.name : "UnknownError";
    console.error("[resend] Erro na requisição ao provedor de e-mail:", reason);
    return {
      ok: false,
      error: "Erro de comunicação com o serviço de e-mail.",
    };
  }
}
