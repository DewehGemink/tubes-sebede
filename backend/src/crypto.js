// Enkripsi NIK dan no HP: AES-256-CBC, format simpan = IV 16 byte + ciphertext.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const kunci = Buffer.from(process.env.AES_KEY ?? "", "hex");
if (kunci.length !== 32) throw new Error("AES_KEY di .env harus 64 karakter hex");

export function enkripsi(teks) {
  const iv = randomBytes(16);
  const aes = createCipheriv("aes-256-cbc", kunci, iv);
  return Buffer.concat([iv, aes.update(teks, "utf8"), aes.final()]);
}

export function dekripsi(data) {
  if (!data) return null;
  const aes = createDecipheriv("aes-256-cbc", kunci, data.subarray(0, 16));
  return Buffer.concat([aes.update(data.subarray(16)), aes.final()]).toString("utf8");
}