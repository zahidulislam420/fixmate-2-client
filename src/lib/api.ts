const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function authorizedApiFetch(path: string, init: RequestInit = {}) {
  const tokenResponse = await fetch("/api/auth/token", { method: "POST" });
  if (!tokenResponse.ok) {
    throw new Error(tokenResponse.status === 401 ? "Please sign in to continue" : "Could not authorize this request");
  }
  const { token } = (await tokenResponse.json()) as { token: string };
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: {
      ...init.headers,
      authorization: `Bearer ${token}`,
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Request failed");
  return result;
}
