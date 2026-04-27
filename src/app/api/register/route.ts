import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { ensureDataFiles, readJsonFile, usersPath, writeJsonFile } from "@/lib/data";

type User = {
  email: string;
  name: string;
  passwordHash: string;
};

export async function POST(request: Request) {
  ensureDataFiles();
  const { email, name, password } = await request.json();

  if (!email || !name || !password) {
    return NextResponse.json(
      { error: "Name, email, and password are required." },
      { status: 400 },
    );
  }

  const users = readJsonFile<User[]>(usersPath, []);
  const normalizedEmail = String(email).toLowerCase().trim();

  if (users.some((user) => user.email === normalizedEmail)) {
    return NextResponse.json(
      { error: "An account already exists with this email." },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  users.push({
    email: normalizedEmail,
    name: String(name).trim(),
    passwordHash,
  });
  writeJsonFile(usersPath, users);

  const token = await createSessionToken({
    email: normalizedEmail,
    name: String(name).trim(),
  });
  await setSessionCookie(token);

  return NextResponse.json({ success: true });
}
