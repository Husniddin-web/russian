import type { ApiErrorBody } from "@/types/api";

export class ClientApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

/** Ichki API'ga so'rov: `{ data }` ni qaytaradi yoki o'zbekcha xabar bilan xato tashlaydi. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: typeof init?.body === "string" ? { "Content-Type": "application/json", ...init?.headers } : init?.headers,
    });
  } catch {
    throw new ClientApiError(0, "Internet aloqasini tekshiring");
  }

  const body = (await response.json().catch(() => null)) as { data: T } | ApiErrorBody | null;
  if (!response.ok || !body || "error" in body) {
    const message =
      body && "error" in body ? body.error.message : "Kutilmagan xatolik. Qayta urinib ko'ring.";
    throw new ClientApiError(response.status, message, body && "error" in body ? body.error.details : undefined);
  }
  return body.data;
}

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") search.set(k, String(v));
  }
  const str = search.toString();
  return str ? `?${str}` : "";
}
