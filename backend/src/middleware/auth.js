// SEMENTARA: semua orang dianggap admin supaya fitur lain bisa mulai dikerjakan.
// Ilman menggantinya dengan pemeriksaan login sungguhan di putaran 2.
import { Gagal } from "../errors.js";

export function wajibLogin(req, res, next) {
  req.user = { userId: null, username: "sementara", role: "admin" };
  next();
}

/** Contoh: router.post("/", wajibRole("admin", "hr_staff"), ...) */
export function wajibRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) throw new Gagal(403, "Anda tidak punya akses ke fitur ini");
    next();
  };
}