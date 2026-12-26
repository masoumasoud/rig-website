import Link from "next/link";
import type { StockPhoto } from "@/content/slides";
import { Drawing } from "@/components/drawings";
import { ArrowIcon } from "@/components/icons";
import { SamplePhoto } from "./sample-photo";

/** A call to action laid along the bottom of a picture. */
export type Cta = { title: string; href: string; action: string };

/** Pictures for a `Fill` or a screen's side column; a second one appears if the area allows it. */
export function Art({ photos, label, cta }: { photos: StockPhoto[]; label: string; cta?: Cta }) {
  return (
    <div className="art">
      {photos.map((photo, i) => (
        <SamplePhoto key={i} photo={photo} label={label} sizes="(min-width: 1024px) 60vw, 100vw">
          {cta && i === 0 ? (
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-linear-to-t from-black/90 via-black/60 to-transparent px-3 pt-8 pb-3 text-center text-white">
              <p className="art-title text-lg leading-snug font-extrabold md:text-2xl">{cta.title}</p>
              <Link href={cta.href} className="btn btn-primary">
                {cta.action}
                <ArrowIcon />
              </Link>
            </div>
          ) : null}
        </SamplePhoto>
      ))}
    </div>
  );
}

/** The technical drawing of a machine, on drawing paper, filling its area. */
export function DrawingArt({ name, className = "" }: { name: string; className?: string }) {
  return (
    <div className={`blueprint relative size-full overflow-hidden rounded-[var(--radius)] text-white/90 ${className}`}>
      <Drawing name={name} className="absolute inset-[6%] size-[88%]" />
    </div>
  );
}
