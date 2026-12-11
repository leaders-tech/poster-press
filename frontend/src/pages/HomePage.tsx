/*
This file shows the home page: a big title, start buttons, and two moving rows of example posters.
Edit this file when the home page text, buttons, or example rows change.
Copy the section pattern here when you add another block to the home page.
*/

import { Link, useNavigate } from "react-router-dom";
import { PosterCanvas } from "../features/poster/PosterCanvas";
import { TEMPLATES, type Template } from "../features/poster/poster";

function PosterRow({ items, reverse }: { items: Template[]; reverse?: boolean }) {
  const navigate = useNavigate();
  const doubled = [...items, ...items, ...items, ...items];
  return (
    <div className="marquee overflow-hidden py-3">
      <div className={`marquee-track flex w-max gap-6 ${reverse ? "marquee-reverse" : ""}`}>
        {doubled.map((template, index) => (
          <button
            key={`${template.id}-${index}`}
            type="button"
            aria-label={index < items.length ? `Use the ${template.name} template` : undefined}
            aria-hidden={index >= items.length}
            tabIndex={index >= items.length ? -1 : 0}
            className="group w-44 shrink-0 text-left sm:w-52"
            onClick={() => navigate(`/make?template=${template.id}`)}
          >
            <PosterCanvas
              poster={template.poster}
              className="rounded-xl shadow-2xl shadow-black/60 transition duration-300 group-hover:-translate-y-2 group-hover:rotate-[-2deg]"
            />
            <span className="mt-2 block text-sm font-semibold text-white/70 group-hover:text-white">{template.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function HomePage() {
  const half = Math.ceil(TEMPLATES.length / 2);
  return (
    <div className="-mx-4 pb-16">
      <section className="px-4 pt-10 pb-8 text-center sm:pt-16">
        <p className="mb-4 text-sm font-bold tracking-[0.3em] text-fuchsia-400 uppercase">No sign in. No design skills.</p>
        <h2 className="font-[Anton] text-6xl leading-[0.95] text-white uppercase sm:text-8xl">
          Make a <span className="text-lime-300">loud</span> poster
          <br />
          in one <span className="text-fuchsia-400">minute</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">
          Pick a template, type your words, drag them around, swap colors, and share a link to your poster.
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
      <PosterRow items={TEMPLATES.slice(0, half)} />
      <PosterRow items={TEMPLATES.slice(half)} reverse />
    </div>
  );
}
