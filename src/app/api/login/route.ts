import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { ensureDataFiles, readJsonFile, usersPath } from "@/lib/data";

type User = {
  email: string;
  name: string;
  passwordHash: string;
};

export async function POST(request: Request) {
  ensureDataFiles();
  const { email, password } = await request.json();
  const normalizedEmail = String(email ?? "")
    .toLowerCase()
    .trim();

  if (!normalizedEmail || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 },
    );
  }

  const users = readJsonFile<User[]>(usersPath, []);
  const user = users.find((entry) => entry.email === normalizedEmail);

  if (!user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 },
    );
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 },
    );
  }

  const token = await createSessionToken({ email: user.email, name: user.name });
  await setSessionCookie(token);

  return NextResponse.json({ success: true });
}
