import { SignJWT } from "jose";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";

export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const secret = process.env.JWT_SECRET;
  if (!secret) return NextResponse.json({ message: "API token signing is not configured" }, { status: 500 });

  const user = session.user as typeof session.user & { role?: string };
  const role = ["customer", "technician", "admin"].includes(user.role || "") ? user.role! : "customer";
  const token = await new SignJWT({
    email: user.email.toLowerCase(),
    name: user.name,
    role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(new TextEncoder().encode(secret));

  return NextResponse.json({ token });
}
