import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BUSINESS, CAPACITY_NOTE, INTERNAL_NAV_LINKS, LEGAL_NAV_LINKS, PRIMARY_NAV_LINKS } from "@/data/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-solid border-fur-shade bg-brand text-cream">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <section aria-labelledby="footer-contact">
          <h2 id="footer-contact" className="text-sm font-semibold uppercase tracking-wide text-biscuit">
            Le foyer de {BUSINESS.mascot}
          </h2>
          <p className="mt-3 text-sm leading-6 text-cream/85">{BUSINESS.tagline}</p>
          <address className="mt-4 flex flex-col gap-2 text-sm not-italic text-cream/85">
            <span className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" aria-hidden focusable="false" />
              {BUSINESS.city}, {BUSINESS.department}
            </span>
            <a className="flex items-center gap-2 hover:text-biscuit" href={`mailto:${BUSINESS.email}`}>
              <Mail className="size-4 shrink-0" aria-hidden focusable="false" />
              {BUSINESS.email}
            </a>
            <span className="flex items-center gap-2">
              <Phone className="size-4 shrink-0" aria-hidden focusable="false" />
              {BUSINESS.phone}
            </span>
          </address>
        </section>

        <nav aria-labelledby="footer-sitemap">
          <h2 id="footer-sitemap" className="text-sm font-semibold uppercase tracking-wide text-biscuit">
            Plan du site
          </h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-cream/85">
            {[...PRIMARY_NAV_LINKS, ...LEGAL_NAV_LINKS, ...INTERNAL_NAV_LINKS].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-biscuit">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="footer-capacite">
          <h2 id="footer-capacite" className="text-sm font-semibold uppercase tracking-wide text-biscuit">
            Une maison, pas un chenil
          </h2>
          <p className="mt-3 text-sm leading-6 text-cream/85">{CAPACITY_NOTE}</p>
          <p className="mt-4 text-xs leading-5 text-cream/70">
            Vaccinations à jour (dont toux du chenil) et sociabilité vérifiée sont obligatoires pour chaque
            pensionnaire.
          </p>
        </section>
      </div>

      <div className="border-t border-solid border-cream/15">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-cream/70 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {year} {BUSINESS.legalName} — {BUSINESS.founder}, {BUSINESS.city} ({BUSINESS.department}).
          </p>
          <p>Site vitrine de démonstration : tarifs et avis sont des exemples ; les demandes envoyées sont réellement enregistrées.</p>
        </div>
      </div>
    </footer>
  );
}
