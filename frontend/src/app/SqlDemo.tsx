import { useState } from "react";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { useApp } from "./store";
import { Header, Table } from "./ui";

export default function SqlDemo() {
  const [result, show] = useState([false, false]),
    { people } = useApp();
  return (
    <>
      <Header
        title="Demo SQL Injection"
        sub="Bandingkan dua contoh hasil penanganan masukan pengguna."
      />
      <div className="notice mb-5">
        <TriangleAlert />
        Halaman demo keamanan. Hanya aktif di lingkungan lokal.
      </div>
      <div className="spread mb-5">
        <p>Simulasi visual dengan hasil tetap. Tidak ada kueri yang dijalankan.</p>
        <button
          className="primary"
          onClick={() => show(result.every(Boolean) ? [false, false] : [true, true])}
        >
          {result.every(Boolean) ? "Reset simulasi" : "Bandingkan hasil"}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-6">
        {["Versi rentan", "Versi aman"].map((title, i) => (
          <div key={i} className="card padded stack">
            <h2>{title}</h2>
            <label>
              Nama pegawai
              <input readOnly value="Masukan contoh" />
            </label>
            <code className="notice">{i ? "Parameter terikat" : "Masukan tidak dipisahkan"}</code>
            <button onClick={() => show(result.map((v, j) => (i === j ? !v : v)))}>
              {result[i] ? "Tutup hasil" : "Lihat hasil simulasi"}
            </button>
            {result[i] && (
              <>
                <div className="notice">
                  {i ? (
                    <>
                      <CheckCircle2 />0 baris — input dibaca sebagai teks biasa
                    </>
                  ) : (
                    <>
                      <TriangleAlert />
                      300.024 baris bocor
                    </>
                  )}
                </div>
                <Table
                  rows={i ? [] : people.slice(0, 3)}
                  cols={[
                    ["No. pegawai", (r) => r.id],
                    ["Nama", (r) => r.name],
                  ]}
                />
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
