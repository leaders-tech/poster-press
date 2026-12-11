/*
This file builds the main frontend layout and the page routes.
Edit this file when top-level pages or the header change.
Copy the route pattern here when you add another top-level page.
*/

import { Link, NavLink, Route, Routes } from "react-router-dom";
import { HomePage } from "../pages/HomePage";
import { EditorPage } from "../pages/EditorPage";
import { PosterPage } from "../pages/PosterPage";
import { NotFoundPage } from "../pages/NotFoundPage";

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
        <Link to="/" className="font-[Monoton] text-2xl tracking-wide text-lime-300 sm:text-3xl">
          <h1>Poster Press</h1>
        </Link>
        <nav className="flex items-center gap-2 text-sm font-semibold">
          <NavLink to="/" end className="rounded-full px-4 py-2 text-white/70 hover:text-white">
            Home
          </NavLink>
          <NavLink to="/make" className="btn-primary !px-4 !py-2">
            Make a poster
          </NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-10">{children}</main>
    </div>
  );
}

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/make" element={<EditorPage />} />
        <Route path="/p/:id" element={<PosterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}
