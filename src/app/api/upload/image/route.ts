import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";

const maxImageSize = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ message: "Please sign in to upload an image" }, { status: 401 });

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) return NextResponse.json({ message: "Image upload is not configured on the server" }, { status: 503 });

  const formData = await request.formData();
  const image = formData.get("image");
  if (!(image instanceof File) || !image.type.startsWith("image/") || image.size === 0 || image.size > maxImageSize) {
    return NextResponse.json({ message: "Choose an image file no larger than 5 MB" }, { status: 400 });
  }

  const uploadData = new FormData();
  uploadData.append("image", image);
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    body: uploadData,
  });
  const result = await response.json() as {
    success?: boolean;
    data?: { url?: string };
    error?: { message?: string };
  };
  if (!response.ok || !result.success || !result.data?.url) {
    return NextResponse.json({ message: result.error?.message || "Image host rejected the upload" }, { status: 502 });
  }

  return NextResponse.json({ url: result.data.url });
}
