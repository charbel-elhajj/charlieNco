import "server-only";

import { Resend } from "resend";

/** Résultat d'envoi : jamais de throw — un échec d'e-mail ne doit JAMAIS annuler une réservation enregistrée. */
export interface EmailOutcome {
  /** true si l'e-mail a réellement été remis. */
  readonly delivered: boolean;
  /** true si l'envoi a été sauté (clé manquante) ou a échoué (à logger côté appelant). */
  readonly warned: boolean;
}

/** Données de synthèse d'un séjour, communes aux trois templates. */
export interface BookingEmailData {
  readonly reference: string;
  readonly clientName: string;
  readonly clientEmail: string;
  readonly dogName: string;
  readonly breed: string;
  /** Dates inclusives « yyyy-mm-dd » (convention du planning). */
  readonly startIso: string;
  readonly endIso: string;
  readonly stayLabel: string;
  readonly addonLabels: readonly string[];
  readonly totalEuro: number;
  readonly notes?: string | null;
}

const BRAND_GREEN = "#3b6e52";
const BRAND_TEXT = "#262626";
const BRAND_MUTED = "#6b7280";

function frDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function euroFr(value: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value);
}

function summaryLines(data: BookingEmailData): string[] {
  return [
    `Chien : ${data.dogName} (${data.breed})`,
    `Du ${frDate(data.startIso)} au ${frDate(data.endIso)} inclus`,
    `Formule : ${data.stayLabel}`,
    data.addonLabels.length > 0 ? `Options : ${data.addonLabels.join(", ")}` : "",
    data.notes ? `Notes : ${data.notes}` : "",
    `Total : ${euroFr(data.totalEuro)}`,
    `Référence : ${data.reference}`,
  ].filter((line) => line.length > 0);
}

function renderHtml(title: string, intro: string, data: BookingEmailData): string {
  return `<!DOCTYPE html>
<html lang="fr">
  <body style="margin:0;padding:24px;background:#fdfbf7;font-family:Arial,Helvetica,sans-serif;color:${BRAND_TEXT};">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4dccf;">
      <div style="background:${BRAND_GREEN};padding:16px 24px;">
        <p style="margin:0;color:#ffffff;font-size:16px;font-weight:bold;">L'Écho des Coussinets</p>
      </div>
      <div style="padding:24px;">
        <h1 style="margin:0 0 12px;font-size:20px;color:${BRAND_GREEN};">${title}</h1>
        <p style="margin:0 0 16px;font-size:14px;line-height:22px;">${intro}</p>
        <ul style="margin:0;padding-left:18px;font-size:14px;line-height:24px;color:${BRAND_TEXT};">
          ${summaryLines(data).map((line) => `<li>${line}</li>`).join("")}
        </ul>
        <p style="margin:20px 0 0;font-size:13px;color:${BRAND_MUTED};">Merci de votre confiance — Joséphine et Charlie.</p>
      </div>
    </div>
  </body>
</html>`;
}

async function sendEmail(params: {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
  readonly html: string;
}): Promise<EmailOutcome> {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.EMAIL_FROM ?? "L'Écho des Coussinets <onboarding@resend.dev>";

  if (!apiKey) {
    console.warn(
      `[email] RESEND_API_KEY absente — e-mail non envoyé (${params.subject} → ${params.to}). Payload : ${params.text}`,
    );
    return { delivered: false, warned: true };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    if (error) {
      console.error(`[email] Échec d'envoi (${params.subject}) :`, error.message);
      return { delivered: false, warned: true };
    }
    return { delivered: true, warned: false };
  } catch (error) {
    console.error(`[email] Exception d'envoi (${params.subject}) :`, error);
    return { delivered: false, warned: true };
  }
}

/** Notification interne : une nouvelle demande de réservation est arrivée. */
export async function sendNewBookingNotificationToOwner(
  data: BookingEmailData,
): Promise<EmailOutcome> {
  const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL;
  if (!ownerEmail) {
    console.warn(
      `[email] OWNER_NOTIFICATION_EMAIL absente — notification interne sautée pour la demande ${data.reference}.`,
    );
    return { delivered: false, warned: true };
  }
  return sendEmail({
    to: ownerEmail,
    subject: `Nouvelle demande de réservation — ${data.dogName} (${data.startIso})`,
    text: `Nouvelle demande de réservation pour ${data.dogName}.\n\n${summaryLines(data).join("\n")}`,
    html: renderHtml(
      "Nouvelle demande de réservation",
      `Bonjour, une nouvelle demande vient d'arriver pour ${data.dogName}. À vérifier puis à confirmer dans l'espace interne.`,
      data,
    ),
  });
}

/** Accusé de réception envoyé au client après dépôt de la demande. */
export async function sendBookingReceivedToClient(
  data: BookingEmailData,
): Promise<EmailOutcome> {
  return sendEmail({
    to: data.clientEmail,
    subject: `Votre demande de réservation est bien reçue — ${data.dogName}`,
    text: `Bonjour ${data.clientName},\n\nVotre demande de réservation a bien été enregistrée. Joséphine va l'examiner et vous reviendra très vite.\n\n${summaryLines(data).join("\n")}`,
    html: renderHtml(
      "Demande bien reçue",
      `Bonjour ${data.clientName}, votre demande de réservation a bien été enregistrée. Joséphine va l'examiner et vous reviendra très vite.`,
      data,
    ),
  });
}

/** Confirmation / refus / annulation : information officielle du statut au client. */
export async function sendBookingStatusToClient(
  status: "CONFIRMED" | "REJECTED" | "CANCELLED",
  data: BookingEmailData,
): Promise<EmailOutcome> {
  const copy: Record<typeof status, { subject: string; intro: string }> = {
    CONFIRMED: {
      subject: `Séjour confirmé pour ${data.dogName}`,
      intro: `Bonne nouvelle : le séjour de ${data.dogName} est confirmé. Les dates sont bloquées, il ne reste plus qu'à préparer le panier et les croquettes.`,
    },
    REJECTED: {
      subject: `Réponse à votre demande pour ${data.dogName}`,
      intro: `Après étude de la demande, Joséphine ne peut pas accueillir ${data.dogName} sur cette période. Ce n'est pas un jugement, juste un choix de sérénité pour le groupe.`,
    },
    CANCELLED: {
      subject: `Séjour annulé — ${data.dogName}`,
      intro: `Le séjour prévu pour ${data.dogName} est annulé. Les dates sont libérées ; la porte reste grande ouverte pour une prochaine fois.`,
    },
  };
  const { subject, intro } = copy[status];
  return sendEmail({
    to: data.clientEmail,
    subject,
    text: `${intro}\n\n${summaryLines(data).join("\n")}`,
    html: renderHtml(subject, intro, data),
  });
}
