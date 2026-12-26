import type { Metadata } from "next";
import "../quiet.css";
import "./photography.css";

import { rowsOf, type Shot } from "@/components/photography/rows";
import { Viewer } from "@/components/photography/viewer";
import { Colours } from "@/components/site/colours";
import { Foot } from "@/components/site/foot";
import { Pour } from "@/components/site/pour";
import { Word } from "@/components/site/word";
import { pageMeta } from "@/lib/site/meta";
import { photoLook } from "@/lib/site/quiet";
import type { Locale } from "@/types";

const copy = {
  title: { en: "Photography", sv: "Foto" },
  description: { en: "Berkay Orhan’s photos from Japan and Portugal.", sv: "Berkay Orhans foton från Japan och Portugal." },
  previous: { en: "Previous", sv: "Förra" },
  next: { en: "Next", sv: "Nästa" },
  close: { en: "Close", sv: "Stäng" },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/photography">): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  return pageMeta({ lang, path: "/photography", title: copy.title[lang], description: copy.description[lang] });
}

// Each photo gets its share of the row by its shape, so all in a row have the same height and none is cropped.
function Rows({ rows, first }: { rows: Shot[][]; first: number }) {
  let n = first;
  return (
    <div className="ph-rows">
      {rows.map((row, i) => {
        const sum = row.reduce((s, p) => s + p.w / p.h, 0);
        return (
          <div className="ph-row" key={row[0]!.id}>
            {row.map((p) => {
              const eager = first === 0 && i === 0;
              // On a phone a photo asks for two thirds of the pixels it could show: the small file of a wide one, the large of a tall one.
              return (
                <a className={p.twin ? "twin" : undefined} data-photo={n++} href={p.src} key={p.id} style={{ "--r": (p.w / p.h).toFixed(4) } as React.CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- made in two sizes ahead */}
                  <img alt={p.alt} decoding="async" fetchPriority={eager ? "high" : undefined} height={p.h} loading={eager ? "eager" : "lazy"} sizes={`(max-width: 759px) ${p.twin ? 31 : 62}vw, ${Math.round((94 * p.w) / p.h / sum)}vw`} src={p.small} srcSet={`${p.small} ${p.sw}w, ${p.src} ${p.w}w`} width={p.w} />
                </a>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default async function Photography({ params }: PageProps<"/[lang]/photography">) {
  const lang = (await params).lang as Locale;
  const [japan, portugal] = [rowsOf("japan", lang), rowsOf("portugal", lang)];
  const day = { ...photoLook, field: photoLook.pale, ink: photoLook.deep, word: photoLook.field };
  return (
    <main id="main">
      <Colours look={photoLook} />
      <Viewer shots={[...japan, ...portugal].flat()} t={{ previous: copy.previous[lang], next: copy.next[lang], close: copy.close[lang], label: copy.title[lang] }}>
        <section className="ph">
          <Word lines={[copy.title[lang]]} tall={3.6} wide={6.6} />
          <div className="ph-head">
            <h2 className="title">Japan</h2>
            <a className="title" href="#portugal">Portugal</a>
          </div>
          <Rows first={0} rows={japan} />
        </section>
        {/* The same hue from night to day. */}
        <Pour before={photoLook.field} className="ph ph-day" look={day} seed="portugal">
          <h2 className="title" id="portugal">Portugal</h2>
          <Rows first={japan.flat().length} rows={portugal} />
        </Pour>
      </Viewer>
      <Foot before={photoLook.pale} lang={lang} />
    </main>
  );
}
