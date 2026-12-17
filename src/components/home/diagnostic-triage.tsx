"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveDiagnosticTriageAction } from "@/app/mulai/actions";
import { CheckIcon } from "@/components/home/dv-icons";
import { ExecutiveJa08View } from "@/components/home/executive-ja08-view";
import { FtFpFrFeedbackCard } from "@/components/learning/ft-fp-fr-feedback";
import { FocusHeader } from "@/components/shell/focus-header";
import {
  evaluateDiagnosticAnswer,
  getDiagnosticScenarios,
  moduleHrefFor,
  validateDiagnosticAnswers,
  type DiagnosticAnswerEvaluation,
  type DiagnosticOptionKey,
  type DiagnosticRouteResult,
  type RoleTierNumber,
} from "@/domain/assessment/diagnostic-router";
import {
  getDiagnosticPathwayDisplay,
  getMisconceptionDisplay,
  getModuleDisplay,
  ROLE_TIER_DISPLAY_MAP,
} from "@/domain/curriculum/display-copy";
import type { ModuleId } from "@/domain/curriculum/types";
import type { LearnerProfileRecord } from "@/infrastructure/db/learning-repository";
import { createLocalLearningStore } from "@/infrastructure/offline/local-store";
import "@/components/home/dashboard.css";

export interface DiagnosticTriageProps {
  initialProfile: LearnerProfileRecord | null;
  userId: string;
  opdName: string;
}

type OnboardingPhase = "role" | "context" | "questions" | "executive" | "summary";

const ROLE_ORDER: readonly RoleTierNumber[] = [1, 2, 3, 4, 5];

function toRoleTier(value: number | undefined): RoleTierNumber {
  if (value === 2 || value === 3 || value === 4 || value === 5) {
    return value;
  }
  return 1;
}

function persistProfileOffline(userId: string, route: DiagnosticRouteResult): void {
  if (typeof window === "undefined") return;
  try {
    const store = createLocalLearningStore(window.localStorage);
    const current = store.load();
    store.save({
      ...current,
      profile: {
        userId,
        roleTier: route.roleTier,
        runsSurvey: route.runsSurvey,
        isPostMutasi: route.isPostMutasi,
        diagnosticScore: route.scorePercent,
        pathwayMode: route.pathwayMode,
        flaggedMisconceptions: route.flaggedMisconceptions,
      },
    });
  } catch {
    // Offline local storage persistence is best-effort alongside PostgreSQL.
  }
}

function resolveFirstTopicId(route: DiagnosticRouteResult): ModuleId | null {
  if (route.directTargetHref.startsWith("/belajar/")) {
    const candidate = route.directTargetHref.slice("/belajar/".length) as ModuleId;
    if (candidate in { "MOD-01": 1, "MOD-02": 1, "MOD-03": 1, "MOD-04": 1, "MOD-05": 1, "MOD-06": 1 }) {
      return candidate;
    }
  }
  return route.recommendedModules[0] ?? null;
}

export function DiagnosticTriage({
  initialProfile,
  userId,
  opdName,
}: DiagnosticTriageProps) {
  const router = useRouter();
  const [roleTier, setRoleTier] = useState<RoleTierNumber>(() =>
    toRoleTier(initialProfile?.roleTier),
  );
  const [runsSurvey, setRunsSurvey] = useState<boolean>(
    initialProfile?.runsSurvey ?? false,
  );
  const [isPostMutasi, setIsPostMutasi] = useState<boolean>(
    initialProfile?.isPostMutasi ?? false,
  );
  const [phase, setPhase] = useState<OnboardingPhase>("role");
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, DiagnosticOptionKey>>({});
  const [currentEval, setCurrentEval] = useState<DiagnosticAnswerEvaluation | null>(
    null,
  );
  const [routeResult, setRouteResult] = useState<DiagnosticRouteResult | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const scenarios = getDiagnosticScenarios(isPostMutasi);
  const activeScenario = scenarios[stepIndex] ?? scenarios[0];

  function enterExecutiveMode() {
    setSaveError(null);
    startTransition(async () => {
      try {
        const saved = await saveDiagnosticTriageAction({
          roleTier: 5,
          runsSurvey: false,
          isPostMutasi,
          answers: {},
        });
        persistProfileOffline(userId, saved);
        setRouteResult(saved);
        setPhase("executive");
      } catch {
        setSaveError(
          "Pilihan peran belum tersimpan. Periksa koneksi internet, lalu tekan Buka Ringkasan Pimpinan lagi.",
        );
      }
    });
  }

  function handleContinueFromRole() {
    setSaveError(null);
    if (roleTier === 5) {
      enterExecutiveMode();
      return;
    }
    setPhase("context");
  }

  function handleStartQuestions() {
    if (roleTier === 5) {
      enterExecutiveMode();
      return;
    }
    setSaveError(null);
    setAnswers({});
    setCurrentEval(null);
    setStepIndex(0);
    setPhase("questions");
  }

  function handleSkipDiagnostic() {
    setSaveError(null);
    startTransition(async () => {
      try {
        const saved = await saveDiagnosticTriageAction({
          roleTier,
          runsSurvey,
          isPostMutasi,
          answers: {},
        });
        persistProfileOffline(userId, saved);
        setRouteResult(saved);
        router.push("/beranda");
        router.refresh();
      } catch {
        setSaveError(
          "Jalur belajar dasar belum tersimpan. Periksa koneksi internet, lalu tekan Lewati Cek Awal lagi.",
        );
      }
    });
  }

  function handlePickOption(key: DiagnosticOptionKey) {
    if (!activeScenario) return;
    setAnswers((prev) => ({ ...prev, [activeScenario.id]: key }));
    const evaluated = evaluateDiagnosticAnswer(activeScenario.id, key);
    setCurrentEval(evaluated);
  }

  function handleBackInQuestions() {
    setSaveError(null);
    if (stepIndex > 0) {
      const prevIdx = stepIndex - 1;
      setStepIndex(prevIdx);
      const prevScenario = scenarios[prevIdx];
      const existing = prevScenario ? answers[prevScenario.id] : undefined;
      setCurrentEval(
        prevScenario && existing
          ? evaluateDiagnosticAnswer(prevScenario.id, existing)
          : null,
      );
      return;
    }
    setPhase("context");
  }

  function handleAdvanceScenario() {
    if (stepIndex + 1 < scenarios.length) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      const nextScenario = scenarios[nextIdx];
      const existingAnswer = nextScenario ? answers[nextScenario.id] : undefined;
      setCurrentEval(
        nextScenario && existingAnswer
          ? evaluateDiagnosticAnswer(nextScenario.id, existingAnswer)
          : null,
      );
      return;
    }

    const validation = validateDiagnosticAnswers(scenarios, answers);
    if (!validation.valid) {
      setSaveError(
        `Masih ada ${validation.missingScenarioIds.length} kasus yang belum dijawab. Lengkapi seluruh kasus terlebih dahulu.`,
      );
      return;
    }

    setSaveError(null);
    startTransition(async () => {
      try {
        const saved = await saveDiagnosticTriageAction({
          roleTier,
          runsSurvey,
          isPostMutasi,
          answers,
        });
        persistProfileOffline(userId, saved);
        setRouteResult(saved);
        setPhase("summary");
      } catch {
        setSaveError(
          "Hasil cek awal belum tersimpan. Periksa koneksi internet, lalu tekan Lihat Rencana Belajar lagi.",
        );
      }
    });
  }

  if (phase === "executive") {
    return (
      <div className="ps-focus-shell">
        <FocusHeader
          backHref="/beranda"
          backLabel="Buka Beranda"
          currentStep={3}
          totalSteps={3}
          stepLabel="Ringkasan Kebijakan Pimpinan"
        />
        <main className="ps-focus-main ps-focus-main--wide">
          <ExecutiveJa08View
            opdName={opdName}
            onSwitchRole={() => {
              setRoleTier(1);
              setPhase("role");
            }}
          />
        </main>
      </div>
    );
  }

  if (phase === "summary" && routeResult) {
    const pathwayCopy = getDiagnosticPathwayDisplay(routeResult.pathwayMode);
    const firstTopicId = resolveFirstTopicId(routeResult);
    const firstTopicCopy = firstTopicId ? getModuleDisplay(firstTopicId) : null;
    const solidScenarios = scenarios.filter(
      (scenario) => answers[scenario.id] === scenario.correctKey,
    );
    const strengthenScenarios = scenarios.filter(
      (scenario) => answers[scenario.id] !== scenario.correctKey,
    );

    return (
      <div className="ps-focus-shell">
        <FocusHeader
          backHref="/beranda"
          backLabel="Keluar"
          currentStep={3}
          totalSteps={3}
          stepLabel="Rencana Belajar Siap"
        />
        <main className="ps-focus-main">
          <section
            className="ps-stage ps-onboard-stage"
            aria-label="Rencana Belajar Anda"
          >
            <div className="ps-focus-card ps-onboard-card">
              <div className="ps-onboard-result-hero">
                <div className="ps-onboard-pandu-pod" aria-hidden="true">
                  <Image
                    src="/karakter/pandu-tunjuk.webp"
                    alt=""
                    width={84}
                    height={105}
                    className="ps-onboard-pandu-img"
                    unoptimized
                  />
                </div>
                <div className="ps-onboard-result-copy">
                  <div className="ps-onboard-meta-row">
                    <span className="ps-pill ps-pill--lime">Rencana Siap</span>
                    <span className="ps-pill ps-pill--soft">
                      {pathwayCopy.shortLabel}
                    </span>
                  </div>
                  <h1 className="ps-onboard-h1">Rencana Belajar Anda Sudah Siap!</h1>
                  <p className="ps-onboard-sub">
                    {pathwayCopy.summary}
                    {routeResult.totalQuestions > 0
                      ? ` Dari ${routeResult.totalQuestions} kasus cek awal, ${routeResult.correctCount} kasus sudah tepat.`
                      : ""}
                  </p>
                </div>
              </div>

              {routeResult.totalQuestions > 0 ? (
                <div className="ps-onboard-plan-grid">
                  <div className="ps-onboard-plan-box">
                    <h2 className="ps-onboard-box-title">
                      Topik yang Sudah Dikuasai
                    </h2>
                    {solidScenarios.length > 0 ? (
                      <ul className="ps-onboard-notes-list">
                        {solidScenarios.map((scenario) => (
                          <li key={scenario.id}>{scenario.title}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ps-onboard-sub">
                        Seluruh materi akan dipandu bertahap dari dasar agar
                        langkah kerja terasa lebih mudah diikuti.
                      </p>
                    )}
                  </div>

                  <div className="ps-onboard-notes-box">
                    <h2 className="ps-onboard-box-title">
                      Disarankan untuk Diperkuat
                    </h2>
                    {strengthenScenarios.length > 0 ? (
                      <ul className="ps-onboard-notes-list">
                        {strengthenScenarios.map((scenario) => (
                          <li key={scenario.id}>{scenario.title}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ps-onboard-sub">
                        Seluruh konsep dasar sudah kuat. Fokus berikutnya adalah
                        tata kelola dan pemeriksaan bukti kerja OPD.
                      </p>
                    )}
                  </div>
                </div>
              ) : null}

              {routeResult.totalQuestions > 0 ? (
                <details className="ps-tech-ref">
                  <summary>
                    Lihat Penjelasan Singkat ({scenarios.length} Kasus)
                  </summary>
                  <ul className="ps-onboard-notes-list">
                    {scenarios.map((scenario, idx) => {
                      const isRight = answers[scenario.id] === scenario.correctKey;
                      return (
                        <li key={scenario.id}>
                          <strong>
                            Kasus {idx + 1}: {scenario.title}
                          </strong>{" "}
                          ({isRight ? "Tepat" : "Perlu Diperkuat"}): {scenario.rationale}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ) : null}

              <div className="ps-onboard-plan-grid">
                <div className="ps-onboard-plan-box">
                  <h2 className="ps-onboard-box-title">Topik Utama Anda</h2>
                  <ul className="ps-onboard-topic-list">
                    {routeResult.recommendedModules.map((modId) => {
                      const modCopy = getModuleDisplay(modId);
                      return (
                        <li key={modId}>
                          <Link
                            className="ps-onboard-topic-link"
                            href={moduleHrefFor(modId)}
                          >
                            <span className={`ps-pill ps-pill--${modCopy.accent}`}>
                              {modCopy.pillLabel}
                            </span>
                            <span className="ps-onboard-topic-text">
                              <strong>{modCopy.title}</strong>
                              <small>{modCopy.durationLabel}</small>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {routeResult.referenceModules.length > 0 ? (
                  <div className="ps-onboard-plan-box">
                    <h2 className="ps-onboard-box-title">
                      Topik Referensi Opsional
                    </h2>
                    <ul className="ps-onboard-topic-list">
                      {routeResult.referenceModules.map((modId) => {
                        const modCopy = getModuleDisplay(modId);
                        return (
                          <li key={modId}>
                            <Link
                              className="ps-onboard-topic-link is-subtle"
                              href={moduleHrefFor(modId)}
                            >
                              <span className="ps-onboard-topic-text">
                                <strong>{modCopy.title}</strong>
                                <small>{modCopy.durationLabel}</small>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>

              {routeResult.flaggedMisconceptions.length > 0 ? (
                <div className="ps-onboard-notes-box">
                  <h2 className="ps-onboard-box-title">
                    Fokus Penguatan untuk Meja Kerja Anda
                  </h2>
                  <ul className="ps-onboard-notes-list">
                    {routeResult.flaggedMisconceptions.map((code) => {
                      const info = getMisconceptionDisplay(code);
                      return <li key={code}>{info.attentionNote}</li>;
                    })}
                  </ul>
                </div>
              ) : null}

              <div className="ps-onboard-actions">
                <Link className="ps-btn" href={routeResult.directTargetHref}>
                  <span>
                    {firstTopicCopy
                      ? `Mulai: ${firstTopicCopy.shortTitle}`
                      : "Mulai Topik Pertama"}
                  </span>
                  <span className="ps-btn-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
                <Link className="ps-btn ps-btn--secondary" href="/beranda">
                  <span>Buka Beranda</span>
                </Link>
                <button
                  type="button"
                  className="ps-btn ps-btn--ghost"
                  onClick={() => setPhase("role")}
                >
                  Ubah Peran
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (phase === "questions" && activeScenario) {
    const selectedKey = answers[activeScenario.id];
    const validation = validateDiagnosticAnswers(scenarios, answers);
    const remainingCount = validation.totalCount - validation.answeredCount;
    const isLast = stepIndex + 1 === scenarios.length;
    const canProceed = isLast
      ? validation.valid
      : Boolean(currentEval && selectedKey);

    return (
      <div className="ps-focus-shell">
        <FocusHeader
          backHref="/beranda"
          backLabel="Keluar"
          currentStep={3}
          totalSteps={3}
          stepLabel={`Langkah 3 dari 3: Kasus ${stepIndex + 1} dari ${scenarios.length}`}
        />
        <main className="ps-focus-main">
          <section
            className="ps-stage ps-onboard-stage"
            aria-label={`Cek Awal Kasus ${stepIndex + 1} dari ${scenarios.length}`}
          >
            <div className="ps-focus-card ps-onboard-card">
              <div className="ps-onboard-meta-row">
                <span className="ps-pill ps-pill--sky">
                  Kasus {stepIndex + 1} dari {scenarios.length}
                </span>
                {isPostMutasi ? (
                  <span className="ps-pill ps-pill--lime">Ringkasan Cepat</span>
                ) : null}
              </div>

              <h1 className="ps-onboard-q-title">{activeScenario.title}</h1>
              <p className="ps-onboard-q-prompt">{activeScenario.prompt}</p>

              <div
                className="ps-option-list"
                role="radiogroup"
                aria-label={activeScenario.title}
              >
                {activeScenario.options.map((option) => {
                  const isSelected = selectedKey === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`ps-option-tile${isSelected ? " is-selected" : ""}`}
                      onClick={() => handlePickOption(option.key)}
                    >
                      <span className="ps-option-key" aria-hidden="true">
                        {option.key}
                      </span>
                      <span className="ps-option-label">{option.label}</span>
                    </button>
                  );
                })}
              </div>

              {currentEval ? (
                <FtFpFrFeedbackCard
                  payload={currentEval.feedback}
                  jobAidCode={currentEval.jobAidCode}
                  jobAidHref="/alat-bantu"
                />
              ) : null}

              {saveError ? (
                <p className="ps-onboard-error" role="alert">
                  {saveError}
                </p>
              ) : null}

              <p className="ps-onboard-sub" role="status">
                {validation.valid
                  ? `Semua ${validation.totalCount} kasus sudah terjawab. Rencana belajar siap disusun.`
                  : `Terjawab ${validation.answeredCount} dari ${validation.totalCount} kasus (tersisa ${remainingCount} kasus lagi).`}
              </p>

              <div className="ps-onboard-actions ps-onboard-actions--split">
                <button
                  type="button"
                  className="ps-btn ps-btn--secondary"
                  disabled={isPending}
                  onClick={handleBackInQuestions}
                >
                  <span>← Kembali</span>
                </button>
                <button
                  type="button"
                  className="ps-btn"
                  disabled={!canProceed || isPending}
                  onClick={handleAdvanceScenario}
                >
                  <span>
                    {isPending
                      ? "Menyimpan..."
                      : isLast
                        ? "Lihat Rencana Belajar →"
                        : "Lanjut →"}
                  </span>
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (phase === "context") {
    const selectedRoleCopy = ROLE_TIER_DISPLAY_MAP[roleTier];

    return (
      <div className="ps-focus-shell">
        <FocusHeader
          backHref="/beranda"
          backLabel="Keluar"
          currentStep={2}
          totalSteps={3}
          stepLabel="Langkah 2 dari 3: Kondisi Tugas"
        />
        <main className="ps-focus-main">
          <section
            className="ps-stage ps-onboard-stage"
            aria-label="Dua Pertanyaan Singkat Kondisi Kerja"
          >
            <div className="ps-focus-card ps-onboard-card">
              <div className="ps-onboard-meta-row">
                <span className="ps-pill ps-pill--yellow">Langkah 2</span>
                <span className="ps-pill ps-pill--soft">
                  {selectedRoleCopy.shortLabel}
                </span>
              </div>

              <h1 className="ps-onboard-h1">
                DUA PERTANYAAN SINGKAT TENTANG TUGAS ANDA
              </h1>
              <p className="ps-onboard-sub">
                Jawaban ini membantu menyesuaikan daftar topik dan jumlah contoh
                kasus awal. Anda juga dapat langsung melewati cek awal.
              </p>

              <div className="ps-toggle-stack">
                <label
                  className={`ps-toggle-card${runsSurvey ? " is-active" : ""}`}
                >
                  <input
                    type="checkbox"
                    className="ps-toggle-input"
                    checked={runsSurvey}
                    onChange={(e) => setRunsSurvey(e.target.checked)}
                  />
                  <span className="ps-toggle-copy">
                    <strong>
                      Apakah OPD Anda menjalankan survei lapangan dengan sampel
                      responden?
                    </strong>
                    <small>
                      Aktifkan jika OPD mengambil sampel warga atau rumah tangga.
                      Jika data berasal dari rekap rutin atau aplikasi, biarkan
                      mati.
                    </small>
                  </span>
                  <span className="ps-toggle-state" aria-hidden="true">
                    {runsSurvey ? "Ya" : "Tidak"}
                  </span>
                </label>

                <label
                  className={`ps-toggle-card${isPostMutasi ? " is-active" : ""}`}
                >
                  <input
                    type="checkbox"
                    className="ps-toggle-input"
                    checked={isPostMutasi}
                    onChange={(e) => setIsPostMutasi(e.target.checked)}
                  />
                  <span className="ps-toggle-copy">
                    <strong>
                      Apakah Anda baru ditugaskan atau baru mutasi mengurus data
                      (kurang dari 30 hari)?
                    </strong>
                    <small>
                      Kami akan menonjolkan Kartu Serah Terima 10 Menit dan
                      memakai 3 contoh cepat.
                    </small>
                  </span>
                  <span className="ps-toggle-state" aria-hidden="true">
                    {isPostMutasi ? "Ya" : "Tidak"}
                  </span>
                </label>
              </div>

              {isPostMutasi ? (
                <div className="ps-mutasi-callout" role="note">
                  <div className="ps-mutasi-avatar" aria-hidden="true">
                    <Image
                      src="/karakter/jojo-tablet.webp"
                      alt=""
                      width={44}
                      height={55}
                      className="ps-mutasi-img"
                      unoptimized
                    />
                  </div>
                  <p className="ps-mutasi-text">
                    Kartu Serah Terima Tugas (10 Menit) akan diprioritaskan di
                    Alat Kerja untuk membantu mencatat kontak dan folder kerja
                    OPD Anda.
                  </p>
                </div>
              ) : null}

              {saveError ? (
                <p className="ps-onboard-error" role="alert">
                  {saveError}
                </p>
              ) : null}

              <div className="ps-onboard-actions ps-onboard-actions--context">
                <button
                  type="button"
                  className="ps-btn"
                  disabled={isPending}
                  onClick={handleStartQuestions}
                >
                  <span>Lanjut Cek Cepat (3 Menit) →</span>
                </button>
                <button
                  type="button"
                  className="ps-btn ps-btn--secondary"
                  disabled={isPending}
                  onClick={handleSkipDiagnostic}
                >
                  <span>
                    {isPending
                      ? "Menyimpan..."
                      : "Lewati Cek Awal, Mulai dari Dasar"}
                  </span>
                </button>
                <button
                  type="button"
                  className="ps-btn ps-btn--ghost"
                  disabled={isPending}
                  onClick={() => setPhase("role")}
                >
                  <span>← Ubah Peran</span>
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="ps-focus-shell">
      <FocusHeader
        backHref="/beranda"
        backLabel="Keluar"
        currentStep={1}
        totalSteps={3}
        stepLabel="Langkah 1 dari 3: Pilih Peran"
      />
      <main className="ps-focus-main">
        <section
          className="ps-stage ps-onboard-stage"
          aria-label="Pilih Peran Anda di OPD"
        >
          <div className="ps-focus-card ps-onboard-card">
            <div className="ps-onboard-intro">
              <div className="ps-onboard-pandu-pod" aria-hidden="true">
                <Image
                  src="/karakter/pandu-sambut.webp"
                  alt=""
                  width={68}
                  height={85}
                  className="ps-onboard-pandu-img"
                  priority
                  unoptimized
                />
              </div>
              <div className="ps-onboard-intro-copy">
                <div className="ps-onboard-meta-row">
                  <span className="ps-pill ps-pill--lime">Langkah 1</span>
                  <span className="ps-pill ps-pill--soft">{opdName}</span>
                </div>
                <h1 className="ps-onboard-h1">
                  PERAN APA YANG ANDA JALANKAN DI OPD?
                </h1>
                <p className="ps-onboard-sub">
                  Pilih satu peran utama agar materi langsung sesuai pekerjaan
                  harian Anda.
                </p>
              </div>
            </div>

            <div
              className="ps-role-grid"
              role="radiogroup"
              aria-label="Daftar peran di OPD"
            >
              {ROLE_ORDER.map((tier) => {
                const roleCopy = ROLE_TIER_DISPLAY_MAP[tier];
                const isSelected = roleTier === tier;
                const isExecutiveRole = tier === 5;
                return (
                  <button
                    key={tier}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isPending}
                    className={`ps-option-tile ps-role-tile${isSelected ? " is-selected" : ""}${
                      isExecutiveRole ? " ps-role-tile--full" : ""
                    }`}
                    onClick={() => {
                      setRoleTier(tier);
                      setSaveError(null);
                    }}
                  >
                    <div className="ps-role-tile-head">
                      <strong className="ps-role-tile-name">
                        {roleCopy.label}
                      </strong>
                      <span
                        className={`ps-role-check${isSelected ? " is-selected" : ""}`}
                        aria-hidden="true"
                      >
                        {isSelected ? <CheckIcon size={14} /> : null}
                      </span>
                    </div>
                    <span className="ps-role-tile-desc">{roleCopy.summary}</span>
                  </button>
                );
              })}
            </div>

            {saveError ? (
              <p className="ps-onboard-error" role="alert">
                {saveError}
              </p>
            ) : null}

            <div className="ps-onboard-actions ps-onboard-actions--end">
              <button
                type="button"
                className="ps-btn"
                disabled={isPending}
                onClick={handleContinueFromRole}
              >
                <span>
                  {isPending
                    ? "Membuka..."
                    : roleTier === 5
                      ? "Buka Ringkasan Pimpinan →"
                      : "Lanjut ke Langkah 2 →"}
                </span>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
