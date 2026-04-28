import { GalleryClient } from "@/components/gallery-client";
import { getArtworks, getCategories } from "@/lib/gallery";

export default async function Home() {
  const [artworks, categories] = await Promise.all([
    Promise.resolve(getArtworks()),
    Promise.resolve(getCategories()),
  ]);

  return (
    <GalleryClient
      artworks={artworks}
      categories={categories}
    />
  );
}
