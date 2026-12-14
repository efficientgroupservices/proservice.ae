import { site } from "@/lib/site";

// Colour logo for light backgrounds; the grey version sits on a white plate in the dark footer.
export function Logo({ variant = "colour" }: { variant?: "colour" | "grey" }) {
  if (variant === "grey") {
    return (
      <span className="inline-block rounded-xl bg-white px-4 py-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-gray.png" alt={`${site.name} Document Clearing Services`} width={760} height={236} className="h-14 w-auto" />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.png" alt={`${site.name} Document Clearing Services`} width={760} height={236} className="h-14 w-auto sm:h-[60px]" />;
}
