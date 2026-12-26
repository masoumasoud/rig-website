import Link from "next/link";
import { ChevronIcon } from "@/components/icons";

/** A compact full-width button: icon, label, arrow. It is only as tall as its content. */
export function RowLink({
  href,
  title,
  sub,
  subClass = "",
  arrowClass = "",
  icon,
  heading,
}: {
  href: string;
  title: string;
  sub?: string;
  /** Extra classes for the second line, e.g. to hide it on small screens. */
  subClass?: string;
  arrowClass?: string;
  icon: React.ReactNode;
  heading?: boolean;
}) {
  const Title = heading ? "h2" : "span";
  return (
    <Link href={href} className="card flex h-full items-center gap-2.5 px-2 py-1.5 hover:border-ink sm:gap-3 sm:px-2.5 sm:py-2">
      <span className="flex size-9 flex-none items-center justify-center rounded-lg bg-ink text-white sm:size-10">{icon}</span>
      <span className="min-w-0 flex-1">
        <Title className="block break-words hyphens-auto text-[0.95rem] leading-snug font-extrabold md:text-base">{title}</Title>
        {sub && <span className={`line-clamp-1 text-sm leading-normal text-ink-2 ${subClass}`}>{sub}</span>}
      </span>
      <ChevronIcon className={`size-5 flex-none -rotate-90 text-ink-3 rtl:rotate-90 ${arrowClass}`} />
    </Link>
  );
}
