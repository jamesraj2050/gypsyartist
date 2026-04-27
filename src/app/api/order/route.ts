import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  ensureDataFiles,
  ordersPath,
  readJsonFile,
  writeJsonFile,
} from "@/lib/data";

const artistEmail = "catherinemckinlay1@outlook.com";

type Order = {
  id: string;
  artworkId: string;
  artworkTitle: string;
  customerName: string;
  customerEmail: string;
  message: string;
  createdAt: string;
};

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Please login to place an order." }, { status: 401 });
  }

  ensureDataFiles();
  const { artworkId, artworkTitle, customerName, customerEmail, message } =
    await request.json();

  if (!artworkId || !artworkTitle || !customerName || !customerEmail) {
    return NextResponse.json(
      { error: "Artwork, name, and email are required." },
      { status: 400 },
    );
  }

  const orders = readJsonFile<Order[]>(ordersPath, []);
  const order: Order = {
    id: `${Date.now()}`,
    artworkId: String(artworkId),
    artworkTitle: String(artworkTitle),
    customerName: String(customerName),
    customerEmail: String(customerEmail),
    message: String(message ?? ""),
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  writeJsonFile(ordersPath, orders);

  return NextResponse.json({
    success: true,
    mailto:
      `mailto:${artistEmail}?subject=` +
      encodeURIComponent(`Order request: ${order.artworkTitle}`) +
      "&body=" +
      encodeURIComponent(
        `Name: ${order.customerName}\nEmail: ${order.customerEmail}\nArtwork: ${order.artworkTitle}\nMessage: ${order.message}`,
      ),
  });
}
