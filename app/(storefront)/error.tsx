"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";

export default function StorefrontError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Digest only — never log user data.
    console.error("Storefront error", error.digest);
  }, [error]);

  return (
    <div className="container-page flex flex-col items-start py-14 md:py-24">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-3 text-primary">We couldn&apos;t load this page</h1>
      <p className="mt-4 text-muted-foreground">Please try again. If it keeps happening, message us on WhatsApp.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={reset}>Try again</Button>
        <ButtonLink href="/" variant="secondary">
          Go home
        </ButtonLink>
      </div>
    </div>
  );
}
