import { Suspense } from "react";
import { StudioWorkspace } from "@/components/StudioWorkspace";

export const metadata = {
  title: "Studio — VeritasCut",
  description: "Live YouTube & transcript claim forensics desk powered by Produck MCP.",
};

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--paper)] text-sm text-[var(--muted)]">
          Loading VeritasCut Studio...
        </div>
      }
    >
      <StudioWorkspace />
    </Suspense>
  );
}
