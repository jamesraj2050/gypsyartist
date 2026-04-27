"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Artwork } from "@/lib/gallery";

type Props = {
  artworks: Artwork[];
  categories: string[];
  isLoggedIn: boolean;
  userName: string | null;
};

type AuthMode = "login" | "register";

const artworkDescriptionTemplate =
  "This piece explores the harmony between color and emotion, creating a visual experience that invites the viewer to pause and reflect. Through layered textures and expressive tones, the artwork captures a moment of creativity and imagination. Every brushstroke is intentional, making this piece a unique expression of artistic freedom.";

const buttonBase =
  "rounded-full px-5 py-3 text-sm font-semibold transition duration-300 focus:outline-none focus:ring-2 focus:ring-[#9b6f5f]/30 focus:ring-offset-2";
const primaryButton =
  `${buttonBase} bg-[#2f211c] text-white shadow-lg shadow-[#3d2417]/20 hover:-translate-y-0.5 hover:bg-[#4a3027] hover:shadow-xl`;
const secondaryButton =
  `${buttonBase} border border-[#d9c6bb] bg-white/70 text-[#49362f] backdrop-blur hover:-translate-y-0.5 hover:border-[#b9917d] hover:bg-white`;
const inputClass =
  "rounded-2xl border border-[#e0cfc4] bg-white/85 px-4 py-3 text-sm text-[#281f1a] shadow-sm outline-none transition placeholder:text-[#9a8175] focus:border-[#9b6f5f] focus:ring-4 focus:ring-[#9b6f5f]/10";
const artist = {
  name: "Catherine McKinlay",
  phone: "0481 289 722",
  email: "catherinemckinlay1@outlook.com",
  instagram: "@the.blissful.gypsyartist",
  facebook: "@theblissfulgypsyartist",
};

export function GalleryClient({ artworks, categories, isLoggedIn, userName }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [authError, setAuthError] = useState<string>("");
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [orderError, setOrderError] = useState<string>("");

  const filteredArtworks = useMemo(() => {
    if (selectedCategory === "All") return artworks;
    return artworks.filter((artwork) => artwork.category === selectedCategory);
  }, [artworks, selectedCategory]);
  const featuredArtworks = useMemo(() => artworks.slice(0, 3), [artworks]);
  const categoryCounts = useMemo(
    () =>
      categories.map((category) => ({
        category,
        count: artworks.filter((artwork) => artwork.category === category).length,
      })),
    [artworks, categories],
  );

  async function handleAuthSubmit(formData: FormData) {
    setAuthError("");
    const payload =
      authMode === "login"
        ? {
            email: formData.get("email"),
            password: formData.get("password"),
          }
        : {
            name: formData.get("name"),
            email: formData.get("email"),
            password: formData.get("password"),
          };

    const response = await fetch(authMode === "login" ? "/api/login" : "/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const data = await response.json();
      setAuthError(data.error ?? "Unable to complete authentication.");
      return;
    }

    window.location.reload();
  }

  async function handleUpload(formData: FormData) {
    setStatusMessage("");
    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      setStatusMessage(data.error ?? "Upload failed.");
      return;
    }

    setStatusMessage("Image uploaded successfully.");
    window.location.reload();
  }

  async function handleOrder(formData: FormData) {
    if (!activeArtwork) return;
    setOrderError("");
    const response = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        artworkId: activeArtwork.id,
        artworkTitle: activeArtwork.title,
        customerName: formData.get("customerName"),
        customerEmail: formData.get("customerEmail"),
        message: formData.get("message"),
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        setAuthMode("login");
        setAuthOpen(true);
      }
      setOrderError(data.error ?? "Could not submit order.");
      return;
    }

    setStatusMessage("Order request submitted. Opening email draft.");
    setActiveArtwork(null);
    if (data.mailto) window.location.href = data.mailto;
  }

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    window.location.reload();
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fbf6f1] text-[#281f1a]">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-[-8rem] top-[-10rem] h-80 w-80 rounded-full bg-[#f6c8a8]/40 blur-3xl" />
        <div className="absolute right-[-10rem] top-40 h-96 w-96 rounded-full bg-[#d8c2ff]/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#ffd9b7]/25 blur-3xl" />
      </div>

      <header className="sticky top-0 z-20 border-b border-white/40 bg-[#fbf6f1]/80 px-6 py-4 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <a href="#" className="group flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#2f211c] text-sm font-semibold text-white shadow-lg shadow-[#3d2417]/20 transition group-hover:rotate-6">
              BG
            </span>
            <span>
              <span className="block text-sm font-semibold uppercase tracking-[0.18em] text-[#876251]">
                The Blissful
              </span>
              <span className="block text-lg font-semibold leading-none">
                Gypsy Artist
              </span>
              <span className="mt-1 block text-xs font-medium text-[#8a6b5d]">
                Catherine McKinlay
              </span>
            </span>
          </a>
          <div className="hidden items-center gap-6 text-sm font-medium text-[#654f45] md:flex">
            <a className="transition hover:text-[#281f1a]" href="#about">
              About
            </a>
            <a className="transition hover:text-[#281f1a]" href="#gallery">
              Gallery
            </a>
            <a className="transition hover:text-[#281f1a]" href="#contact">
              Contact
            </a>
          </div>
          {isLoggedIn ? (
            <button onClick={handleLogout} className={secondaryButton} type="button">
              Logout {userName ? `(${userName})` : ""}
            </button>
          ) : (
            <button
              onClick={() => {
                setAuthMode("login");
                setAuthOpen(true);
              }}
              className={secondaryButton}
              type="button"
            >
              Login
            </button>
          )}
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-16 md:grid-cols-[1.05fr_0.95fr] md:items-center md:pb-24 md:pt-24">
        <div className="reveal">
          <p className="inline-flex rounded-full border border-[#ead9cf] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#9b6f5f] shadow-sm backdrop-blur">
            Original handmade art by {artist.name}
          </p>
          <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-[#241915] md:text-7xl">
            Soulful artworks for expressive, beautiful spaces.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#5a473d]">
            Discover a curated collection of expressive paintings shaped by
            movement, travel, color, and emotion. Each piece is handmade to feel
            personal, vibrant, and timeless by artist {artist.name}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium text-[#6b564c]">
            <a className="transition hover:text-[#281f1a]" href={`tel:${artist.phone.replaceAll(" ", "")}`}>
              {artist.phone}
            </a>
            <span aria-hidden="true">/</span>
            <a className="transition hover:text-[#281f1a]" href={`mailto:${artist.email}`}>
              {artist.email}
            </a>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#gallery" className={primaryButton}>
              Explore Gallery
            </a>
            <a href="#about" className={secondaryButton}>
              Meet the Artist
            </a>
          </div>
          <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
            {[
              ["Original", "Handmade pieces"],
              [`${artworks.length || "Curated"}`, "Works in gallery"],
              ["Custom", "Orders welcome"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-3xl border border-white/60 bg-white/60 p-4 shadow-sm backdrop-blur"
              >
                <p className="text-2xl font-semibold text-[#2f211c]">{value}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#8a6b5d]">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-h-[460px] reveal reveal-delay-1">
          <div className="absolute inset-6 rounded-[2rem] bg-[#2f211c] shadow-2xl shadow-[#3d2417]/25" />
          {featuredArtworks.length > 0 ? (
            featuredArtworks.map((artwork, index) => (
              <div
                key={artwork.id}
                className={`absolute overflow-hidden rounded-[2rem] border border-white/60 bg-white shadow-2xl shadow-[#3d2417]/20 ${
                  index === 0
                    ? "left-0 top-8 h-80 w-[72%] animate-float-slow"
                    : index === 1
                      ? "right-0 top-0 h-56 w-[52%] animate-float-medium"
                      : "bottom-0 right-10 h-52 w-[58%] animate-float-fast"
                }`}
              >
                <Image
                  src={artwork.src}
                  alt={artwork.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 80vw, 420px"
                  priority={index === 0}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5 text-white">
                  <p className="text-xs uppercase tracking-[0.16em] opacity-80">
                    {artwork.category}
                  </p>
                  <p className="mt-1 font-semibold">{artwork.title}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white/60 bg-gradient-to-br from-[#f3c19f] via-[#fff7f2] to-[#c8b7ff] p-8 shadow-2xl">
              <div className="h-full rounded-[1.5rem] border border-white/60 bg-white/30 backdrop-blur" />
            </div>
          )}
          <div className="absolute bottom-10 left-6 rounded-3xl border border-white/70 bg-white/80 p-5 shadow-xl backdrop-blur">
            <p className="text-sm font-semibold text-[#2f211c]">Gallery energy</p>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#8a6b5d]">
              Warm, layered, expressive
            </p>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid gap-6 md:grid-cols-[1fr_0.8fr]">
          <div className="reveal rounded-[2rem] border border-white/70 bg-white/70 p-8 shadow-xl shadow-[#3d2417]/5 backdrop-blur md:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9b6f5f]">
              About the Artist
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              Free-spirited work, finished with intention.
            </h2>
            <p className="mt-5 leading-8 text-[#5a473d]">
              Art has always been a way to express emotions that words cannot fully
              capture. Through colors, shapes, and textures, each artwork becomes a
              personal journey of creativity and imagination.
            </p>
            <p className="mt-4 leading-8 text-[#5a473d]">
              Artist {artist.name}, the creative behind The Blissful Gypsy Artist,
              embraces an intuitive approach to art, experimenting with different
              styles and techniques to create pieces that are vibrant, expressive,
              and meaningful.
            </p>
          </div>
          <div className="reveal reveal-delay-1 rounded-[2rem] border border-[#eadfd8] bg-[#2f211c] p-8 text-white shadow-xl shadow-[#3d2417]/20 md:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#f1c4ad]">
              Collection Mood
            </p>
            <h3 className="mt-3 text-2xl font-semibold">Warm, textural, alive.</h3>
            <p className="mt-5 text-sm leading-7 text-[#f5e5dc]">
              The current collection leans into high-energy color contrasts,
              expressive abstraction, and layered texture. Broad categories help
              visitors quickly find a mood that fits their space.
            </p>
            <div className="mt-6 space-y-3">
              {categoryCounts.map(({ category, count }) => (
                <div key={category}>
                  <div className="mb-1 flex justify-between text-xs uppercase tracking-[0.14em] text-[#f1c4ad]">
                    <span>{category}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-[#f1c4ad]"
                      style={{
                        width: `${Math.max(12, artworks.length ? (count / artworks.length) * 100 : 25)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="gallery" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="reveal">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9b6f5f]">
              The Gallery
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-[-0.03em]">
              Browse by feeling.
            </h2>
            <p className="mt-4 max-w-2xl leading-8 text-[#5a473d]">
              Each artwork tells its own story through color, motion, and texture.
              Click on any piece to view details and begin an order request.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["All", ...categories].map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${
                    isActive
                      ? "bg-[#2f211c] text-white shadow-lg shadow-[#3d2417]/20"
                      : "border border-[#d8c4b8] bg-white/70 text-[#4f3a31] hover:-translate-y-0.5 hover:bg-white"
                  }`}
                  type="button"
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {isLoggedIn && (
          <form
            action={handleUpload}
            className="mb-8 rounded-[2rem] border border-dashed border-[#c9b1a4] bg-white/70 p-5 shadow-sm backdrop-blur"
          >
            <p className="mb-4 text-sm font-semibold text-[#6f4f43]">
              Upload new artwork
            </p>
            <div className="flex flex-wrap gap-3">
              <input type="file" name="image" required className={inputClass} />
              <button type="submit" className={primaryButton}>
                Upload
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredArtworks.map((artwork, index) => (
            <article
              key={artwork.id}
              className="group reveal overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/75 shadow-lg shadow-[#3d2417]/5 backdrop-blur transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#3d2417]/12"
              style={{ animationDelay: `${Math.min(index * 60, 420)}ms` }}
            >
              <button
                type="button"
                onClick={() => setActiveArtwork(artwork)}
                className="block w-full text-left"
              >
                <div className="relative h-80 w-full overflow-hidden">
                  <Image
                    src={artwork.src}
                    alt={artwork.title}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-110"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#281f1a]/70 via-transparent to-transparent opacity-70 transition group-hover:opacity-90" />
                  <span className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[#49362f] backdrop-blur">
                    {artwork.category}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-semibold tracking-[-0.01em]">
                    {artwork.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#6b564c]">
                    {artwork.description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#7d5748]">
                    View and order
                    <span className="transition group-hover:translate-x-1">-&gt;</span>
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="reveal overflow-hidden rounded-[2rem] border border-white/70 bg-[#2f211c] p-8 text-white shadow-2xl shadow-[#3d2417]/20 md:p-10">
          <div className="grid gap-8 md:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#f1c4ad]">
                Contact
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em]">
                Commissions, collaborations, and purchases.
              </h2>
              <p className="mt-4 leading-7 text-[#f5e5dc]">
                Send a note about the piece you love, the mood you want, or the
                space you are designing for. Catherine is available for artwork
                purchases, custom requests, and collaborations.
              </p>
              <div className="mt-6 space-y-3 text-sm text-[#f5e5dc]">
                <a className="block transition hover:text-white" href={`tel:${artist.phone.replaceAll(" ", "")}`}>
                  Phone: {artist.phone}
                </a>
                <a className="block transition hover:text-white" href={`mailto:${artist.email}`}>
                  Email: {artist.email}
                </a>
                <a
                  className="block transition hover:text-white"
                  href="https://www.instagram.com/the.blissful.gypsyartist"
                  rel="noreferrer"
                  target="_blank"
                >
                  Instagram: {artist.instagram}
                </a>
                <a
                  className="block transition hover:text-white"
                  href="https://www.facebook.com/theblissfulgypsyartist"
                  rel="noreferrer"
                  target="_blank"
                >
                  Facebook: {artist.facebook}
                </a>
              </div>
            </div>
            <form
              className="grid gap-4 md:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const data = new FormData(form);
                const subject = encodeURIComponent(
                  `Inquiry from ${String(data.get("name") ?? "")}`,
                );
                const body = encodeURIComponent(
                  `Name: ${String(data.get("name") ?? "")}\nEmail: ${String(
                    data.get("email") ?? "",
                  )}\n\nMessage:\n${String(data.get("message") ?? "")}`,
                );
                window.location.href = `mailto:${artist.email}?subject=${subject}&body=${body}`;
              }}
            >
              <input required name="name" placeholder="Your name" className={inputClass} />
              <input
                required
                type="email"
                name="email"
                placeholder="Your email"
                className={inputClass}
              />
              <textarea
                required
                name="message"
                placeholder="Tell us what you are looking for..."
                className={`${inputClass} min-h-32 md:col-span-2`}
              />
              <button className={`${primaryButton} md:col-span-2 md:w-fit`} type="submit">
                Send by Email
              </button>
            </form>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#eadfd8] bg-white/70 px-6 py-8 text-center text-sm text-[#6b564c] backdrop-blur">
        Original creations by {artist.name}, The Blissful Gypsy Artist. Contact{" "}
        <a className="font-semibold text-[#49362f] hover:text-[#281f1a]" href={`tel:${artist.phone.replaceAll(" ", "")}`}>
          {artist.phone}
        </a>{" "}
        or{" "}
        <a className="font-semibold text-[#49362f] hover:text-[#281f1a]" href={`mailto:${artist.email}`}>
          {artist.email}
        </a>
        .
      </footer>

      {authOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
          <div className="animate-scale-in w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="mb-5 flex rounded-full bg-[#f3e7df] p-1">
              {(["login", "register"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setAuthMode(mode)}
                  type="button"
                  className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
                    authMode === mode
                      ? "bg-[#2f211c] text-white shadow"
                      : "text-[#4f3a31] hover:bg-white/50"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            <form action={handleAuthSubmit} className="space-y-3">
              {authMode === "register" && (
                <input name="name" required placeholder="Your name" className="w-full rounded-xl border border-[#e0cfc4] px-4 py-3" />
              )}
              <input
                name="email"
                type="email"
                required
                placeholder="Email"
                className="w-full rounded-xl border border-[#e0cfc4] px-4 py-3"
              />
              <input
                name="password"
                type="password"
                required
                placeholder="Password"
                className="w-full rounded-xl border border-[#e0cfc4] px-4 py-3"
              />
              {authError && <p className="text-sm text-red-600">{authError}</p>}
              <div className="flex gap-2 pt-1">
                <button className={primaryButton} type="submit">
                  {authMode === "login" ? "Login" : "Create account"}
                </button>
                <button
                  onClick={() => setAuthOpen(false)}
                  className={secondaryButton}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeArtwork && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="animate-scale-in max-h-[90vh] w-full max-w-4xl overflow-auto rounded-[2rem] bg-white p-5 shadow-2xl md:p-6">
            <div className="grid gap-6 md:grid-cols-[1fr_0.9fr]">
              <div className="relative h-80 w-full overflow-hidden rounded-[1.5rem] md:h-full">
                <Image
                  src={activeArtwork.src}
                  alt={activeArtwork.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 90vw, 420px"
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b6f5f]">
                  {activeArtwork.category}
                </p>
                <h3 className="mt-2 text-3xl font-semibold tracking-[-0.02em]">
                  {activeArtwork.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#5a473d]">
                  {artworkDescriptionTemplate}
                </p>
                <form action={handleOrder} className="mt-6 grid gap-3 md:grid-cols-2">
                  <input
                    required
                    name="customerName"
                    placeholder="Your name"
                    className={inputClass}
                  />
                  <input
                    required
                    type="email"
                    name="customerEmail"
                    placeholder="Your email"
                    className={inputClass}
                  />
                  <textarea
                    name="message"
                    placeholder="Order notes (size, framing, shipping details)"
                    className={`${inputClass} min-h-28 md:col-span-2`}
                  />
                  {orderError && (
                    <p className="text-sm text-red-600 md:col-span-2">{orderError}</p>
                  )}
                  <div className="flex gap-2 md:col-span-2">
                    <button type="submit" className={primaryButton}>
                      Place Order
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveArtwork(null)}
                      className={secondaryButton}
                    >
                      Close
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {statusMessage && (
        <div className="animate-scale-in fixed bottom-4 right-4 z-50 rounded-2xl bg-[#2f211c] px-4 py-3 text-sm font-medium text-white shadow-lg">
          {statusMessage}
        </div>
      )}
    </main>
  );
}
