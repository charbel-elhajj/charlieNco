import { BUSINESS } from "@/data/site";

/** Required French legal disclosure page (also referenced by the footer sitemap). */
export default function MentionsLegalesPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-brand">Mentions légales</h1>

      <dl className="mt-8 flex flex-col gap-6 text-sm leading-7 text-bark">
        <div>
          <dt className="font-semibold text-brand">Éditeur du site</dt>
          <dd>{BUSINESS.founder} — {BUSINESS.legalName}, {BUSINESS.city} ({BUSINESS.department}).</dd>
          <dd className="text-muted">
            SIRET : {BUSINESS.siret} — TVA : {BUSINESS.vatNumber} (numéros à compléter avant mise en ligne).
          </dd>
        </div>

        <div>
          <dt className="font-semibold text-brand">Contact</dt>
          <dd>
            <a className="underline decoration-biscuit decoration-2 underline-offset-4" href={`mailto:${BUSINESS.email}`}>
              {BUSINESS.email}
            </a>{" "}
            — {BUSINESS.phone} (coordonnées à confirmer).
          </dd>
        </div>

        <div>
          <dt className="font-semibold text-brand">Hébergeur</dt>
          <dd>Vercel Inc., 440 N Barranca Ave #4765, Covina, CA 91723, États-Unis.</dd>
        </div>

        <div>
          <dt className="font-semibold text-brand">Données personnelles</dt>
          <dd>
            Ce site est une maquette de démonstration : aucun formulaire n&apos;est connecté et aucune donnée
            n&apos;est collectée ni conservée. La future demande de réservation n&apos;affichera que les
            informations strictement nécessaires au suivi du chien (profil, santé, habitudes).
          </dd>
        </div>

        <div>
          <dt className="font-semibold text-brand">Conditions d&apos;admission</dt>
          <dd>
            Vaccinations à jour (dont toux du chenil), traitement anti-parasitaire et sociabilité vérifiée sont
            obligatoires. Capacité limitée à {BUSINESS.maxDogsPerDay} chiens simultanément.
          </dd>
        </div>

        <div>
          <dt className="font-semibold text-brand">Contenu de démonstration</dt>
          <dd>
            Tarifs et avis affichés sont des exemples de démonstration ; les demandes envoyées sont de vraies réservations enregistrées pour la pension.
          </dd>
        </div>
      </dl>
    </section>
  );
}
