/*
This file shows one saved poster at /p/:id, loaded from the server, with share, download, and remix buttons.
Edit this file when the saved poster page or its buttons change.
Copy this file as a starting point when you add another page that loads one saved item by id.
*/

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { PosterCanvas } from "../features/poster/PosterCanvas";
import { downloadPoster } from "../features/poster/download";
import { formatOf, type Poster } from "../features/poster/poster";
import { postJson } from "../shared/api";

export function PosterPage() {
  const { id = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const justSaved = Boolean((location.state as { justSaved?: boolean } | null)?.justSaved);
  const [poster, setPoster] = useState<Poster | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/p/${id}`;

  useEffect(() => {
    let active = true;
    postJson<{ poster: Poster }>("/posters/get", { id })
      .then((data) => active && setPoster(data.poster))
      .catch((loadError) => active && setError(loadError instanceof Error ? loadError.message : "Could not load this poster."));
    return () => {
      active = false;
    };
  }, [id]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (error) {
    return (
      <section className="mx-auto max-w-md py-16 text-center">
        <h2 className="font-[Anton] text-4xl text-white uppercase">Poster not found</h2>
        <p className="mt-3 text-white/60">{error}</p>
        <Link to="/make" className="btn-primary mt-6 inline-flex">
          Make a new poster
        </Link>
      </section>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className={`mx-auto w-full ${poster && formatOf(poster).w > formatOf(poster).h ? "max-w-[760px]" : "max-w-[560px]"}`}>
        {poster ? (
          <PosterCanvas poster={poster} className="rounded-2xl shadow-2xl shadow-black/70" testId="poster" />
        ) : (
          <p className="text-white/60">Loading poster...</p>
        )}
      </div>
      <aside className="space-y-4 self-start rounded-3xl border border-white/10 bg-white/[0.04] p-5">
        {justSaved ? <p className="font-[Anton] text-3xl text-lime-300 uppercase">Saved! 🎉</p> : null}
        <p className="text-white/70">Anyone with this link sees the same poster:</p>
        <a href={link} className="block rounded-xl bg-black/40 px-3 py-2 font-mono text-sm break-all text-fuchsia-300" data-testid="poster-link">
          {link}
        </a>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-primary" onClick={() => void copy()}>
            {copied ? "Copied!" : "Copy link"}
          </button>
          <button type="button" className="btn-ghost" disabled={!poster} onClick={() => poster && void downloadPoster(poster)}>
            Download PNG
          </button>
          <button type="button" className="btn-ghost" disabled={!poster} onClick={() => navigate("/make", { state: { poster } })}>
            Remix it
          </button>
          <Link to="/" className="btn-ghost">
            Home
          </Link>
        </div>
      </aside>
    </div>
  );
}
