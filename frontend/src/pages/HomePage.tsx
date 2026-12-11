/*
This file shows the home page: a big title, start buttons, and moving rows of tall and wide example posters.
Edit this file when the home page text, buttons, or example rows change.
Copy the PosterRow pattern here when you add another row of examples.
*/

import { Link, useNavigate } from "react-router-dom";
import { PosterCanvas } from "../features/poster/PosterCanvas";
import { TEMPLATES, changeFormat, type Poster } from "../features/poster/poster";

type Example = { id: string; name: string; poster: Poster; format: string };

function PosterRow({ title, items, reverse, wide }: { title: string; items: Example[]; reverse?: boolean; wide?: boolean }) {
  const navigate = useNavigate();
  const doubled = [...items, ...items];
  return (
    <section className="py-3">
      <h3 className="mb-2 px-6 text-xs font-bold tracking-[0.25em] text-white/50 uppercase">{title}</h3>
      <div className="marquee overflow-hidden">
        <div className={`marquee-track flex w-max gap-6 py-3 ${reverse ? "marquee-reverse" : ""}`}>
          {doubled.map((example, index) => (
            <button
              key={`${example.id}-${example.format}-${index}`}
              type="button"
              aria-label={index < items.length ? `Use the ${example.name} ${wide ? "wide" : "tall"} template` : undefined}
              aria-hidden={index >= items.length}
              tabIndex={index >= items.length ? -1 : 0}
              className={`group shrink-0 self-end text-left ${wide ? "w-72 sm:w-80" : example.format === "story" ? "w-36 sm:w-40" : "w-44 sm:w-52"}`}
              onClick={() => navigate("/make", { state: { poster: example.poster } })}
            >
              <PosterCanvas
                poster={example.poster}
                className="rounded-xl shadow-2xl shadow-black/60 transition duration-300 group-hover:-translate-y-2 group-hover:rotate-[-2deg]"
              />
              <span className="mt-2 block text-sm font-semibold text-white/70 group-hover:text-white">{example.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function examples(format: (index: number) => string): Example[] {
  return TEMPLATES.map((template, index) => {
    const chosen = format(index);
    return { id: template.id, name: template.name, format: chosen, poster: changeFormat(template.poster, chosen) };
  });
}

export function HomePage() {
  const tall = examples((index) => (index % 3 === 2 ? "story" : "portrait"));
  const wide = examples((index) => (index % 2 === 0 ? "landscape" : "banner"));
  return (
    <div className="-mx-4 pb-16">
      <section className="px-4 pt-10 pb-8 text-center sm:pt-16">
        <h2 className="font-[Anton] text-6xl leading-[0.95] text-white uppercase sm:text-8xl">
          Make a <span className="text-lime-300">loud</span> poster
          <br />
          in one <span className="text-fuchsia-400">minute</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">
          Pick a template, type your words, add shapes, drag everything around, swap colors, and share a link to your poster.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/make" className="btn-primary">
            Start making
          </Link>
          <Link to="/make?surprise=1" className="btn-ghost">
            ✨ Surprise me
          </Link>
        </div>
      </section>
      <PosterRow title="Tall posters and stories" items={tall} />
      <PosterRow title="Wide posters and banners" items={wide} reverse wide />
    </div>
  );
}
