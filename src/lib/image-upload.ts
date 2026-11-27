export async function uploadImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch("/api/upload/image", { method: "POST", body: formData });
  const result = await response.json() as { url?: string; message?: string };
  if (!response.ok || !result.url) throw new Error(result.message || "Could not upload image");
  return result.url;
}
