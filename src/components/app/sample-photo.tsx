import Image from "next/image";
import type { StockPhoto } from "@/content/slides";

/** The "sample photo" label and the author's credit that every stock picture carries. */
export function PhotoCredit({ photo, label, compact }: { photo: StockPhoto; label: string; compact?: boolean }) {
  return (
    <a
      href={photo.source}
      target="_blank"
      rel="noopener noreferrer"
      // `compact` keeps it to one line, on pictures too small to carry two.
      className={`absolute top-1.5 left-1/2 z-10 w-max max-w-[calc(100%-1rem)] -translate-x-1/2 rounded bg-black/55 px-2 py-0.5 text-center text-[0.62rem] leading-tight text-white/90 ${compact ? "truncate" : ""}`}
    >
      {label} · <bdi dir="ltr">{photo.author} · {photo.license}</bdi>
    </a>
  );
}

/** A stock picture, always labelled as one. `children` are laid over it. */
export function SamplePhoto({
  photo,
  label,
  sizes,
  className = "",
  children,
}: {
  photo: StockPhoto;
  label: string;
  sizes: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <figure className={`relative size-full overflow-hidden rounded-[var(--radius)] bg-ink ${className}`}>
      <Image src={photo.image} alt="" fill sizes={sizes} className="object-cover" style={{ objectPosition: photo.focus }} />
      <PhotoCredit photo={photo} label={label} />
      {children}
    </figure>
  );
}
