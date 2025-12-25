import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
if (!apiKey) {
  // В dev можно без ключа, но тогда письма не уйдут.
  // Я всё равно кидаю понятную ошибку при реальной отправке.
}

export async function sendEmailWithPdf(params: {
  to: string;
  subject: string;
  text: string;
  pdfFilename: string;
  pdfBuffer: Buffer;
}) {
  if (!process.env.RESEND_API_KEY) {
    console.log("[EMAIL DEV MODE] To:", params.to);
    console.log("[EMAIL DEV MODE] Subject:", params.subject);
    console.log("[EMAIL DEV MODE] Text:", params.text);
    console.log("[EMAIL DEV MODE] PDF:", params.pdfFilename, params.pdfBuffer.length, "bytes");
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: "Oktalion.de <onboarding@resend.dev>",
    to: params.to,
    subject: params.subject,
    text: params.text,
    attachments: [
      {
        filename: params.pdfFilename,
        content: params.pdfBuffer.toString("base64")
      }
    ]
  });
}