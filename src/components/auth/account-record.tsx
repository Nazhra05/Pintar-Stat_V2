import Image from "next/image";
import { shortOpdName } from "@/components/shell/nav-items";

/** The agent's own record: the personal data the app stores beside learning progress (FR-06), filled in as they type. */
export function AccountRecord({
  fullName,
  email,
  opdName,
  status,
}: {
  readonly fullName: string;
  readonly email: string;
  readonly opdName: string;
  readonly status: string;
}) {
  const rows = [
    { label: "Nama", value: fullName },
    { label: "Email", value: email },
    { label: "Instansi", value: shortOpdName(opdName) },
    { label: "Status", value: status },
  ];

  return (
    <aside className="au-record-side">
      <table className="au-record">
        <caption>Data diri yang kami simpan, selain progres belajarmu</caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>
                {row.value ? (
                  <span className="au-record-value">{row.value}</span>
                ) : (
                  <span className="au-record-empty">Belum diisi</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Image
        className="au-record-pandu"
        src="/karakter/pandu-tunjuk.webp"
        alt=""
        width={259}
        height={780}
        unoptimized
      />
    </aside>
  );
}
