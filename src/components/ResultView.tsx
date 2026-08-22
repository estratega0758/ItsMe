import { useState } from "react";
import type { SharePayload, ThemeId, QuestionBank } from "../types";
import { formatAnswer, getDisplayName, getVisibleSections } from "../lib/questionnaire";
import type { ShareResult } from "../lib/kakao";
import { Brand } from "./Brand";

interface ResultViewProps {
  documentData: SharePayload;
  questionBank: QuestionBank;
  readOnly?: boolean;
  onEdit?: () => void;
  onChangeTheme?: () => void;
  onCopyLink?: () => Promise<ShareResult>;
  onShare?: () => Promise<ShareResult>;
  onHome?: () => void;
}

const shareMessages: Record<ShareResult["method"], string> = {
  kakao: "카카오톡 공유창을 열었어요.",
  native: "공유 메뉴를 열었어요.",
  clipboard: "공유 링크를 클립보드에 복사했어요.",
  url: "아래 공유 링크를 복사해 전달해주세요.",
  cancelled: "공유를 취소했어요.",
};

export function ResultView({
  documentData,
  questionBank,
  readOnly = false,
  onEdit,
  onChangeTheme,
  onCopyLink,
  onShare,
  onHome,
}: ResultViewProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [manualShareUrl, setManualShareUrl] = useState<string | null>(null);
  const sections = getVisibleSections(
    questionBank,
    documentData.answers,
    documentData.skipped,
  );

  async function confirmShare() {
    if (!onShare) {
      return;
    }

    setIsSharing(true);
    setShareMessage(null);
    setManualShareUrl(null);
    try {
      const result = await onShare();
      setShareMessage(shareMessages[result.method]);
      setManualShareUrl(result.method === "url" ? result.url : null);
      if (result.method !== "cancelled") {
        setIsConfirmOpen(false);
      }
    } catch {
      setShareMessage("공유를 시작하지 못했어요. 링크를 다시 시도해주세요.");
    } finally {
      setIsSharing(false);
    }
  }

  async function copyLink() {
    if (!onCopyLink) {
      return;
    }

    setShareMessage(null);
    setManualShareUrl(null);
    try {
      const result = await onCopyLink();
      setShareMessage(shareMessages[result.method]);
      setManualShareUrl(result.url);
    } catch {
      setShareMessage("공유 링크를 준비하지 못했어요. 다시 시도해주세요.");
    }
  }

  return (
    <main className={`result-screen page-shell theme-${documentData.theme}`}>
      <header className="result-toolbar">
        <Brand compact />
        <span className="result-toolbar__mode">
          {readOnly ? "READ ONLY" : "PREVIEW / 03"}
        </span>
        {readOnly && onHome && (
          <button className="toolbar-home" type="button" onClick={onHome}>
            It'sMe 홈 <span aria-hidden="true">↗</span>
          </button>
        )}
      </header>

      <article className="document-frame" aria-label={`${getDisplayName(documentData.name)}의 소개서`}>
        <header className="document-cover">
          <span className="document-cover__overline">It'sMe / {questionBank.relationshipLabel}</span>
          <div className="document-cover__title">
            <span>About</span>
            <h1>{getDisplayName(documentData.name)}</h1>
            {documentData.mbti && (
              <p className="document-cover__mbti">MBTI · {documentData.mbti}</p>
            )}
          </div>
          <p className="document-cover__note">
            조금 더 천천히, 나를 알아가는 방법.
          </p>
          <span className="document-cover__symbol" aria-hidden="true">✳</span>
        </header>

        <div className="document-body">
          {sections.length > 0 ? (
            sections.map(({ section, questions }, sectionIndex) => (
              <section className="result-section" key={section.id}>
                <div className="result-section__heading">
                  <span>{String(sectionIndex + 1).padStart(2, "0")}</span>
                  <h2>{section.title}</h2>
                </div>
                <div className="result-answers">
                  {questions.map((question) => (
                    <article className="result-answer" key={question.id}>
                      <p className="result-answer__question">{question.question}</p>
                      <p className="result-answer__value">
                        {formatAnswer(question, documentData.answers[question.id])}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            ))
          ) : (
            <section className="empty-document">
              <span className="empty-document__mark" aria-hidden="true">○</span>
              <h2>아직 보여줄 답변이 없어요.</h2>
              <p>답변을 작성하거나, 공개하고 싶은 질문을 선택해주세요.</p>
            </section>
          )}
        </div>

        <footer className="document-footer">
          <Brand compact />
          <span>Made slowly, shared lightly.</span>
        </footer>
      </article>

      {readOnly ? (
        <p className="read-only-note">
          이 소개서는 읽기 전용으로 공유되었어요.
        </p>
      ) : (
        <div className="result-actions" aria-label="미리보기 작업">
          <button className="secondary-button" type="button" onClick={onEdit}>
            내용 수정
          </button>
          <button className="secondary-button" type="button" onClick={onChangeTheme}>
            테마 변경
          </button>
          <button className="secondary-button" type="button" onClick={copyLink}>
            공유 링크 복사
          </button>
          <button className="primary-button" type="button" onClick={() => setIsConfirmOpen(true)}>
            카카오톡 공유하기
            <span className="button-arrow" aria-hidden="true">↗</span>
          </button>
        </div>
      )}

      {shareMessage && <p className="share-status" role="status">{shareMessage}</p>}

      {manualShareUrl && (
        <div className="share-url-box" aria-label="공유 링크">
          <input
            type="text"
            readOnly
            value={manualShareUrl}
            onFocus={(event) => event.currentTarget.select()}
          />
          <button
            className="secondary-button"
            type="button"
            onClick={() => navigator.clipboard?.writeText(manualShareUrl)}
          >
            복사
          </button>
        </div>
      )}

      {isConfirmOpen && (
        <div className="modal-backdrop" role="presentation">
          <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="share-dialog-title">
            <button
              className="dialog-close"
              type="button"
              onClick={() => setIsConfirmOpen(false)}
              aria-label="공유 확인창 닫기"
            >
              ×
            </button>
            <span className="dialog-symbol" aria-hidden="true">↗</span>
            <p className="eyebrow">ONE LAST LOOK</p>
            <h2 id="share-dialog-title">현재 작성된 내용과<br />선택한 테마로 공유할까요?</h2>
            <p>공유하면 상대방은 로그인 없이 이 소개서를 읽을 수 있어요.</p>
            <div className="dialog-actions">
              <button className="secondary-button" type="button" onClick={() => setIsConfirmOpen(false)}>
                취소
              </button>
              <button className="primary-button" type="button" disabled={isSharing} onClick={confirmShare}>
                {isSharing ? "준비 중..." : "공유하기"}
                {!isSharing && <span className="button-arrow" aria-hidden="true">↗</span>}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export type { ThemeId };
