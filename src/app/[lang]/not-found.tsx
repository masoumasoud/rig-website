import Link from "next/link";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { Fill } from "@/components/app/fill";
import { DrawingArt } from "@/components/app/art";

export default async function NotFound() {
  const { locale, t } = await getI18n();
  return (
    <div className="screen wrap">
      <div className="screen-body pt-3">
        <div className="card mx-auto w-full max-w-2xl p-4 text-center">
          <p className="ltr font-mono text-4xl font-extrabold text-accent-ink">404</p>
          <h1 className="mt-1 text-2xl">{t.notFound.title}</h1>
          <p className="mt-2 text-ink-2">{t.notFound.body}</p>
          <Link href={localePath(locale, "/")} className="btn btn-dark mt-4">
            {t.common.backHome}
          </Link>
        </div>
        <Fill>
          <DrawingArt name="caliper" />
        </Fill>
      </div>
    </div>
  );
}
