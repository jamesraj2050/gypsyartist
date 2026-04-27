import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { artworkDir, ensureDataFiles } from "@/lib/data";

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Login required for uploads." }, { status: 401 });
  }

  ensureDataFiles();
  const formData = await request.formData();
  const file = formData.get("image");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please choose an image file." }, { status: 400 });
  }

  const ext = path.extname(file.name).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)) {
    return NextResponse.json(
      { error: "Only jpg, jpeg, png, webp, and gif are supported." },
      { status: 400 },
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const safeName = sanitizeFileName(file.name);
  const fileName = `${Date.now()}_${safeName}`;
  const filePath = path.join(artworkDir, fileName);

  fs.writeFileSync(filePath, buffer);
  return NextResponse.json({ success: true, fileName });
}
