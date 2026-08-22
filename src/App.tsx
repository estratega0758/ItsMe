import { useEffect, useMemo, useRef, useState } from "react";
import questionsJson from "./data/questions.json";
import { ErrorScreen } from "./components/ErrorScreen";
import { HomeScreen } from "./components/HomeScreen";
import { ResultView } from "./components/ResultView";
import { SurveyForm } from "./components/SurveyForm";
import { ThemePicker } from "./components/ThemePicker";
import { copyShareLink, shareDocument } from "./lib/kakao";
import {
  createEmptyDraft,
  createSharePayload,
  getProgress,
  normalizeMbti,
  normalizeSharePayload,
} from "./lib/questionnaire";
import { readSharePayloadFromLocation } from "./lib/shareCodec";
import { loadDraft, saveDraft } from "./lib/storage";
import type {
  AnswerValue,
  Draft,
  QuestionBank,
  SharePayload,
  ThemeId,
} from "./types";
import "./styles.css";

const questionBank = questionsJson as QuestionBank;

type Screen = "home" | "survey" | "themes" | "preview" | "shared" | "error";

type ShareState =
  | { kind: "none" }
  | { kind: "valid"; data: SharePayload }
  | { kind: "invalid" };

function getInitialShareState(): ShareState {
  const hasData =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("data");

  if (!hasData) {
    return { kind: "none" };
  }

  try {
    const payload = readSharePayloadFromLocation();
    if (!payload || payload.relationshipId !== questionBank.relationshipId) {
      return { kind: "invalid" };
    }

    return {
      kind: "valid",
      data: normalizeSharePayload(payload, questionBank),
    };
  } catch {
    return { kind: "invalid" };
  }
}

function getInitialScreen(shareState: ShareState, draft: Draft): Screen {
  if (shareState.kind === "valid") {
    return "shared";
  }
  if (shareState.kind === "invalid") {
    return "error";
  }

  const savedProgress = getProgress(questionBank.questions, draft.answers, draft.skipped);
  return savedProgress.completed > 0 ? "survey" : "home";
}

function clearShareQuery() {
  if (typeof window === "undefined") {
    return;
  }

  const url = new URL(window.location.href);
  url.search = "";
  window.history.replaceState({}, "", url.toString());
}

export default function App() {
  const initialDraft = useMemo(() => loadDraft() ?? createEmptyDraft(), []);
  const initialShareState = useMemo(() => getInitialShareState(), []);
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [screen, setScreen] = useState<Screen>(() =>
    getInitialScreen(initialShareState, initialDraft),
  );
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved">("saved");
  const isFirstDraftRender = useRef(true);

  const progress = useMemo(
    () => getProgress(questionBank.questions, draft.answers, draft.skipped),
    [draft.answers, draft.skipped],
  );

  useEffect(() => {
    if (isFirstDraftRender.current) {
      isFirstDraftRender.current = false;
      return;
    }

    setSaveStatus("saving");
    const timer = window.setTimeout(() => {
      saveDraft(draft);
      setSaveStatus("saved");
    }, 260);

    return () => window.clearTimeout(timer);
  }, [draft]);

  useEffect(() => {
    const titleByScreen: Record<Screen, string> = {
      home: "It'sMe — 나의 사용설명서",
      survey: "작성 중 — It'sMe",
      themes: "테마 선택 — It'sMe",
      preview: `About ${draft.name.trim() || "나"} — It'sMe`,
      shared: `About ${initialShareState.kind === "valid" ? initialShareState.data.name : "나"} — It'sMe`,
      error: "공유 링크 오류 — It'sMe",
    };
    document.title = titleByScreen[screen];
  }, [draft.name, initialShareState, screen]);

  function updateDraft(updater: (current: Draft) => Draft) {
    setDraft((current) => updater(current));
  }

  function handleAnswerChange(questionId: string, value: AnswerValue) {
    updateDraft((current) => ({
      ...current,
      answers: { ...current.answers, [questionId]: value },
      skipped: current.skipped.filter((id) => id !== questionId),
    }));
  }

  function handleSkippedChange(questionId: string, skipped: boolean) {
    updateDraft((current) => ({
      ...current,
      skipped: skipped
        ? [...new Set([...current.skipped, questionId])]
        : current.skipped.filter((id) => id !== questionId),
    }));
  }

  function handleHome() {
    clearShareQuery();
    setScreen("home");
  }

  function handleRestart() {
    if (
      typeof window !== "undefined" &&
      !window.confirm("현재 작성한 내용이 모두 초기화됩니다. 처음부터 작성할까요?")
    ) {
      return;
    }

    setDraft(createEmptyDraft());
    setScreen("survey");
  }

  function handleComplete() {
    if (progress.percent === 100) {
      setScreen("themes");
    }
  }

  function handleThemeSelect(theme: ThemeId) {
    updateDraft((current) => ({ ...current, theme }));
    setScreen("preview");
  }

  function getOwnSharePayload() {
    return createSharePayload(draft, questionBank);
  }

  function renderScreen() {
    if (screen === "error") {
      return <ErrorScreen onHome={handleHome} />;
    }

    if (screen === "shared" && initialShareState.kind === "valid") {
      return (
        <ResultView
          documentData={initialShareState.data}
          questionBank={questionBank}
          readOnly
          onHome={handleHome}
        />
      );
    }

    if (screen === "survey") {
      return (
        <SurveyForm
          draft={draft}
          progress={progress}
          saveStatus={saveStatus}
          questionBank={questionBank}
          onHome={handleHome}
          onNameChange={(name) => updateDraft((current) => ({ ...current, name }))}
          onMbtiChange={(mbti) => updateDraft((current) => ({ ...current, mbti: normalizeMbti(mbti) }))}
          onAnswerChange={handleAnswerChange}
          onSkippedChange={handleSkippedChange}
          onComplete={handleComplete}
        />
      );
    }

    if (screen === "themes") {
      return (
        <ThemePicker
          selectedTheme={draft.theme}
          onSelect={handleThemeSelect}
          onBack={() => setScreen("survey")}
        />
      );
    }

    if (screen === "preview") {
      return (
        <ResultView
          documentData={getOwnSharePayload()}
          questionBank={questionBank}
          onEdit={() => setScreen("survey")}
          onChangeTheme={() => setScreen("themes")}
          onCopyLink={() => copyShareLink(getOwnSharePayload())}
          onShare={() => shareDocument(getOwnSharePayload())}
          onHome={handleHome}
        />
      );
    }

    return (
      <HomeScreen
        hasDraft={progress.completed > 0 || draft.name.trim().length > 0}
        progress={progress}
        onStart={() => setScreen("survey")}
        onRestart={handleRestart}
      />
    );
  }

  return <div className="app-root">{renderScreen()}</div>;
}
