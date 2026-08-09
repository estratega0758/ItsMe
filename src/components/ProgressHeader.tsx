import type { Progress } from "../types";
import { Brand } from "./Brand";

interface ProgressHeaderProps {
  progress: Progress;
  saveStatus: "saving" | "saved";
  onHome: () => void;
}

export function ProgressHeader({ progress, saveStatus, onHome }: ProgressHeaderProps) {
  return (
    <>
      <header className="flow-topbar">
        <button className="back-button" type="button" onClick={onHome} aria-label="홈으로 돌아가기">
          ←
        </button>
        <Brand compact />
        <span className="flow-label">WRITE</span>
      </header>

      <div className="progress-panel" aria-label={`진행률 ${progress.percent}%`}>
        <div className="progress-panel__topline">
          <span className="progress-label">ABOUT YOU</span>
          <span className="save-state">
            <span className={`save-state__dot save-state__dot--${saveStatus}`} aria-hidden="true" />
            {saveStatus === "saving" ? "저장 중..." : "저장됨"}
          </span>
        </div>
        <div className="progress-panel__row">
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${progress.percent}%` }} />
          </div>
          <strong>{progress.percent}%</strong>
        </div>
        <p>
          {progress.percent === 100
            ? "모든 질문에 답했어요. 이제 나만의 스타일을 골라보세요."
            : `${progress.remaining}개의 질문이 남아 있어요.`}
        </p>
      </div>
    </>
  );
}
