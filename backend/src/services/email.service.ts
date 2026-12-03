import nodemailer, { Transporter } from 'nodemailer';

// Envio de e-mail por SMTP (serve qualquer provedor: Resend, Brevo, Hostinger, Gmail com senha de app...).
// Liga com SMTP_HOST, SMTP_USER, SMTP_PASS e EMAIL_FROM no .env.
// Sem SMTP configurado, fora de producao o conteudo sai no console (para testar local).

let transporter: Transporter | null = null;

export function emailLigado() {
  return !!process.env.SMTP_HOST && !!process.env.SMTP_USER && !!process.env.SMTP_PASS;
}

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = SSL direto; 587 = STARTTLS
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export async function enviarEmail(para: string, assunto: string, texto: string, html: string) {
  if (!emailLigado()) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[email] SMTP nao configurado: e-mail nao enviado.');
      return;
    }
    console.log(`[email] (sem SMTP, so console) Para: ${para} | ${assunto}\n${texto}`);
    return;
  }
  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: para,
    subject: assunto,
    text: texto,
    html,
  });
}
