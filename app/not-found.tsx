import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="container-page flex flex-1 flex-col items-start justify-center py-14 md:py-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-3">This page could not be found</h1>
      <p className="mt-4 text-muted-foreground">It may have moved, or the link may be incorrect.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">Go home</ButtonLink>
        <ButtonLink href="/shop" variant="secondary">Browse the shop</ButtonLink>
      </div>
    </main>
  );
}
