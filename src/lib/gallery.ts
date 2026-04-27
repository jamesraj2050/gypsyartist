import fs from "fs";
import { artworkDir } from "./data";

const categories = [
  "Abstract Flow",
  "Nature Echoes",
  "Travel Impressions",
  "Soulful Tones",
] as const;

export type Artwork = {
  id: string;
  fileName: string;
  src: string;
  title: string;
  category: (typeof categories)[number];
  description: string;
};

export function getCategories() {
  return [...categories];
}

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function titleFromFileName(fileName: string) {
  const stripped = fileName.replace(/\.[^/.]+$/, "");
  return stripped.length > 20 ? `Untitled ${stripped.slice(0, 6)}` : stripped;
}

export function getArtworks(): Artwork[] {
  if (!fs.existsSync(artworkDir)) return [];

  const files = fs
    .readdirSync(artworkDir)
    .filter((file) => /\.(jpg|jpeg|png|webp|gif)$/i.test(file))
    .sort();

  return files.map((fileName) => {
    const hash = hashString(fileName);
    const category = categories[hash % categories.length];
    const title = titleFromFileName(fileName);

    return {
      id: `${hash}`,
      fileName,
      src: `/artwork/${fileName}`,
      title,
      category,
      description:
        "This piece explores the harmony between color and emotion through layered textures and expressive tones.",
    };
  });
}
