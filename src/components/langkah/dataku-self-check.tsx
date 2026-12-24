"use client";

import { useDataku, useHasDataku } from "@/domain/learning/dataku-store";
import { passesSelfCheck, recordSelfCheck, type SelfCheck } from "@/domain/learning/kelas-7-choice";
import { IlaChoiceList } from "./ila/ila-answer";
import { DatakuNotice } from "./ila/dataku-notice";

/** The question about the own file at the end of 7.1 to 7.3. Without a Dataku nothing is recorded: the example is not theirs. */
export function DatakuSelfCheck({
  check,
  selectedId,
  onSelect,
}: {
  readonly check: SelfCheck;
  readonly selectedId: string | null;
  readonly onSelect: (id: string) => void;
}) {
  const [dataku, updateDataku] = useDataku();
  const hasDataku = useHasDataku();

  const select = (id: string) => {
    onSelect(id);
    if (hasDataku) updateDataku(recordSelfCheck(dataku, check, id));
  };

  return (
    <>
      <DatakuNotice />
      {hasDataku ? (
        <div className="ila-card--inset">
          Dataku kamu: <strong>{dataku.name}</strong>
        </div>
      ) : null}
      <IlaChoiceList
        label={check.prompt}
        options={check.options}
        selectedId={selectedId}
        status="idle"
        onSelect={select}
      />
      {selectedId && hasDataku ? (
        <p className="ila-table-note" role="status">
          {passesSelfCheck(check, selectedId)
            ? "Dicatat: menurutmu Dataku sudah lolos pemeriksaan ini."
            : "Dicatat sebagai belum. Kamu tetap bisa lanjut. Periksa berkasmu sebelum dikirim."}
        </p>
      ) : null}
    </>
  );
}
