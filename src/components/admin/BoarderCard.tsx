import type { ReactNode } from "react";
import { ClipboardList, HeartPulse, ShieldCheck, UtensilsCrossed } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { formatLongFrDate, formatShortFrDate } from "@/lib/format";
import type { AdminBooking } from "@/types";

export interface BoarderCardProps {
  readonly booking: AdminBooking;
  readonly onClose: () => void;
}

function RecordSection({
  icon: Icon,
  title,
  children,
}: {
  readonly icon: typeof ShieldCheck;
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <section aria-label={title} className="rounded-2xl bg-cream p-4 ring-1 ring-fur-shade">
      <h3 className="flex items-center gap-2 text-sm font-bold text-bark">
        <Icon className="size-4 shrink-0 text-terracotta" aria-hidden focusable="false" />
        {title}
      </h3>
      <div className="mt-2 text-sm leading-6 text-muted">{children}</div>
    </section>
  );
}

function Detail({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <p>
      <span className="font-semibold text-bark">{label} : </span>
      {value}
    </p>
  );
}

/**
 * « Fiche pensionnaire » preview: health record (vaccines, treatments) and
 * dietary habits, exactly what the household needs during a stay.
 */
export function BoarderCard({ booking, onClose }: BoarderCardProps) {
  const { dog, owner } = booking;

  return (
    <Modal title={`Fiche pensionnaire — ${dog.name}`} eyebrow="Interne · données fictives" onClose={onClose}>
      <dl className="grid gap-1.5 text-sm sm:grid-cols-2">
        <Detail label="Race" value={dog.breed} />
        <Detail label="Sexe" value={`${dog.sex}${dog.neutered ? " (castré/e)" : ""}`} />
        <Detail label="Âge" value={dog.ageLabel} />
        <Detail label="Poids" value={`${dog.weightKg} kg`} />
        <Detail label="Famille" value={owner.city} />
        <Detail label="Arrivée" value={formatLongFrDate(booking.startIso)} />
      </dl>

      <div className="mt-4 grid gap-4">
        <RecordSection icon={ShieldCheck} title="Santé & vaccins">
          <ul className="flex flex-col gap-1.5">
            {dog.vaccinations.map((vaccine) => (
              <li key={vaccine.label} className="flex items-baseline justify-between gap-3">
                <span>{vaccine.label}</span>
                <span className="shrink-0 font-semibold text-brand">
                  à jour jusqu&apos;au {formatShortFrDate(vaccine.validUntilIso)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2">
            <span className="font-semibold text-bark">Anti-parasitaires : </span>
            {dog.parasiteTreatment}
          </p>
        </RecordSection>

        <RecordSection icon={UtensilsCrossed} title="Rations & habitudes alimentaires">
          <Detail label="Croquettes" value={dog.diet.food} />
          <Detail label="Portions" value={dog.diet.portions} />
          <Detail label="Allergies" value={dog.diet.allergies} />
          <p className="mt-1 italic">{dog.diet.notes}</p>
        </RecordSection>

        <RecordSection icon={ClipboardList} title="Habitudes à la maison">
          <p>{dog.habits}</p>
        </RecordSection>

        <RecordSection icon={HeartPulse} title="Traitements en cours">
          <p>{dog.medications}</p>
        </RecordSection>
      </div>

      <p className="mt-4 text-xs leading-5 text-muted">
        Fiche de démonstration : aucune donnée réelle de client ou de vétérinaire. Le maître est
        notifié par e-mail à {owner.email}.
      </p>
      <p className="sr-only">
        Fiche pensionnaire de {dog.name}, propriétaire {owner.name}.
      </p>
    </Modal>
  );
}
