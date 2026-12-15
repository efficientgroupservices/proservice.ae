import { site } from "@/lib/site";

// "colour" for light backgrounds (header). "light" is the transparent metallic logo, lightened for the dark footer.
export function Logo({ variant = "colour" }: { variant?: "colour" | "light" }) {
  const alt = `${site.name} Document Clearing Services`;
  if (variant === "light") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/logo-light.webp" alt={alt} width={520} height={125} className="h-14 w-auto" />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.webp" alt={alt} width={520} height={171} className="h-14 w-auto sm:h-[60px]" />;
}
