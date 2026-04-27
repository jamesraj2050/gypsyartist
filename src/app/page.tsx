import { GalleryClient } from "@/components/gallery-client";
import { getSessionUser } from "@/lib/auth";
import { ensureDataFiles } from "@/lib/data";
import { getArtworks, getCategories } from "@/lib/gallery";

export default async function Home() {
  ensureDataFiles();
  const [sessionUser, artworks, categories] = await Promise.all([
    getSessionUser(),
    Promise.resolve(getArtworks()),
    Promise.resolve(getCategories()),
  ]);

  return (
    <GalleryClient
      artworks={artworks}
      categories={categories}
      isLoggedIn={Boolean(sessionUser)}
      userName={sessionUser?.name ?? null}
    />
  );
}
