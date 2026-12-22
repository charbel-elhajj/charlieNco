import { CharlieAvatar } from "@/components/mascot/CharlieAvatar";
import { Button } from "@/components/ui/Button";
import { MASCOT_EMBLEM_SRC } from "@/data/site";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 px-4 py-20 text-center sm:px-6">
      <CharlieAvatar src={MASCOT_EMBLEM_SRC} animation="always" size="lg" />
      <h1 className="text-2xl font-bold tracking-tight text-brand">
        404 — Charlie cherche partout mais ne trouve rien
      </h1>
      <p className="text-sm leading-6 text-muted">
        Cette page a dû être enterrée dans le jardin. Revenons à la maison.
      </p>
      <Button href="/" size="lg">
        Retour à l&apos;accueil
      </Button>
    </section>
  );
}
