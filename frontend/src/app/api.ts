/** Semua permintaan ke backend lewat sini. Contoh: api<Slip[]>("/payroll?period=2002-08-01") */
export type Jawaban<T> = { data: T; page?: number; hasNext?: boolean; queryMs?: number };

export class ApiError extends Error {
  constructor(
    public status: number,
    pesan: string,
  ) {
    super(pesan);
  }
}

export async function api<T>(alamat: string, method = "GET", body?: unknown): Promise<Jawaban<T>> {
  const res = await fetch("/api" + alamat, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, "Server tidak bisa dihubungi");
  });
  const isi = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, isi.error ?? "Server tidak bisa dihubungi");
  return isi;
}