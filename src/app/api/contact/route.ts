import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";

const Schema = z.object({
  locale: z.enum(["de", "ru", "uk"]).optional(),
  name: z.string().min(2).max(100),
  email: z.string().email().max(200),
  phone: z.string().max(50).optional(),
  message: z.string().min(5).max(4000),
  website: z.string().optional(), // honeypot
  recaptchaToken: z.string().min(10).max(8000).optional()
});

async function verifyRecaptchaV3(params: {
  token: string;
  expectedAction: string;
  remoteIp?: string | null;
}) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    // If secret not configured => do not block
    return { ok: true, skipped: true as const };
  }

  const body = new URLSearchParams();
  body.set("secret", secret);
  body.set("response", params.token);
  if (params.remoteIp) body.set("remoteip", params.remoteIp);

  const r = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });

  const data: any = await r.json().catch(() => ({}));

  // Typical fields: success, score, action, hostname, "error-codes"
  const success = !!data?.success;
  const score = typeof data?.score === "number" ? data.score : null;
  const action = typeof data?.action === "string" ? data.action : null;

  if (!success) return { ok: false, reason: "recaptcha_failed", data };
  if (action && action !== params.expectedAction) return { ok: false, reason: "bad_action", data };
  if (score !== null && score < 0.5) return { ok: false, reason: "low_score", data };

  return { ok: true, skipped: false as const, score, action };
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request", details: parsed.error.flatten() }, { status: 400 });
  }

  const input = parsed.data;

  // honeypot => silently accept (spam bots)
  if (input.website && input.website.trim().length) {
    return NextResponse.json({ ok: true });
  }

  // If secret is set => require token and verify
  if (process.env.RECAPTCHA_SECRET_KEY) {
    if (!input.recaptchaToken) {
      return NextResponse.json({ error: "Missing reCAPTCHA token" }, { status: 400 });
    }

    const check = await verifyRecaptchaV3({
      token: input.recaptchaToken,
      expectedAction: "contact"
    });

    if (!check.ok) {
      return NextResponse.json({ error: "reCAPTCHA verification failed", debug: check }, { status: 429 });
    }
  }

  const notify = process.env.NOTIFY_EMAIL || "info@oktalion.de";

  const subject =
    input.locale === "ru"
      ? `Контактная форма: ${input.name}`
      : input.locale === "uk"
      ? `Контактна форма: ${input.name}`
      : `Kontaktformular: ${input.name}`;

  const text = `New contact form message

Name: ${input.name}
Email: ${input.email}
Phone: ${input.phone || "-"}

Message:
${input.message}
`;

  if (!process.env.RESEND_API_KEY) {
    console.log("[CONTACT DEV MODE] To:", notify);
    console.log("[CONTACT DEV MODE] Subject:", subject);
    console.log("[CONTACT DEV MODE] Text:", text);
    return NextResponse.json({ ok: true });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: "oktalion.de <info@oktalion.de>",
    to: notify,
    replyTo: input.email,
    subject,
    text
  });

  return NextResponse.json({ ok: true });
}
