import { FileCheck2, FileText } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { formatEuro, formatLongFrDate, formatShortFrDate } from "@/lib/format";
import { buildInvoiceLines, computeAmounts, VAT_RATE } from "@/lib/invoice";
import { BUSINESS } from "@/data/site";
import type { AdminBooking } from "@/types";

export interface InvoicePreviewProps {
  readonly booking: AdminBooking;
  readonly onClose: () => void;
}

/**
 * Factur-X-compatible invoice preview (mock): SIRET, TVA breakdown, legal
 * mentions and a structured line table — the exact payload a Factur-X
 * PDF/A-3 + XML CII exchange would carry. Read-only demo, nothing is sent.
 */
export function InvoicePreview({ booking, onClose }: InvoicePreviewProps) {
  const lines = buildInvoiceLines(booking);
  const amounts = computeAmounts(lines);
  const vatPercent = Math.round(VAT_RATE * 100);
  const vatLabel = `${vatPercent} %`;

  return (
    <Modal
      title={`Facture ${booking.invoiceNumber}`}
      eyebrow="Facturation électronique · aperçu Factur-X"
      onClose={onClose}
    >
      <dl className="grid gap-1.5 text-sm sm:grid-cols-2">
        <p>
          <span className="font-semibold text-bark">Émis le : </span>
          {formatLongFrDate(booking.startIso)}
        </p>
        <p>
          <span className="font-semibold text-bark">Client : </span>
          {booking.owner.name} ({booking.owner.city})
        </p>
        <p>
          <span className="font-semibold text-bark">Prestation : </span>
          {booking.dog.name} — du {formatShortFrDate(booking.startIso)} au{" "}
          {formatShortFrDate(booking.endIso)}
        </p>
        <p>
          <span className="font-semibold text-bark">Paiement : </span>
          à réception, TVA sur les encaissements
        </p>
      </dl>

      <table className="mt-5 w-full border-collapse text-left text-sm">
        <caption className="sr-only">
          Détail de la facture {booking.invoiceNumber}
        </caption>
        <thead>
          <tr className="border-b border-solid border-fur-shade text-xs uppercase tracking-wide text-muted">
            <th scope="col" className="py-2 pr-2 font-semibold">
              Prestation
            </th>
            <th scope="col" className="py-2 pr-2 text-right font-semibold">
              U.
            </th>
            <th scope="col" className="py-2 pr-2 text-right font-semibold">
              P.U. HT
            </th>
            <th scope="col" className="py-2 text-right font-semibold">
              Total HT
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.id} className="border-b border-solid border-fur-shade align-top">
              <th scope="row" className="py-2 pr-2 text-left font-medium text-bark">
                {line.description}
              </th>
              <td className="py-2 pr-2 text-right tabular-nums">{line.units}</td>
              <td className="py-2 pr-2 text-right tabular-nums">{formatEuro(line.unitPriceHt)}</td>
              <td className="py-2 text-right font-semibold tabular-nums text-bark">
                {formatEuro(line.lineTotalHt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-4 ml-auto flex w-full max-w-60 flex-col gap-1 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Total HT</dt>
          <dd className="tabular-nums font-semibold">{formatEuro(amounts.totalHt)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">TVA ({vatLabel})</dt>
          <dd className="tabular-nums font-semibold">{formatEuro(amounts.vatAmount)}</dd>
        </div>
        <div className="flex justify-between border-t border-solid border-fur-shade pt-1">
          <dt className="font-bold text-bark">Total TTC</dt>
          <dd className="tabular-nums font-bold text-brand">{formatEuro(amounts.totalTtc)}</dd>
        </div>
      </dl>

      <div className="mt-5 space-y-2 rounded-2xl bg-cream p-4 text-xs leading-5 text-muted ring-1 ring-fur-shade">
        <p className="flex items-center gap-2 font-semibold text-bark">
          <FileText className="size-4 shrink-0 text-terracotta" aria-hidden focusable="false" />
          {BUSINESS.legalName} — {BUSINESS.founder}, {BUSINESS.city} ({BUSINESS.department})
        </p>
        <p>
          SIRET : {BUSINESS.siret} · TVA : {BUSINESS.vatNumber} — numéros fictifs, à confirmer.
        </p>
        <p className="flex items-start gap-2">
          <FileCheck2 className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden focusable="false" />
          <span>
            Aperçu de démonstration, prêt pour un format Factur-X (PDF/A-3 avec XML CII intégré) :
            lignes structurées, montants HT / TVA / TTC, numéro de facture incodable et mentions
            légales. En cas de retard de paiement : pénalités et frais de recouvrement conformément
            aux articles L. 441-16 et D. 441-4 du Code de commerce.
          </span>
        </p>
      </div>
    </Modal>
  );
}
