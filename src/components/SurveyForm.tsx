import type { AnswerValue, Draft, Progress, QuestionBank } from "../types";
import { getProgress, orderedQuestions } from "../lib/questionnaire";
import { ProgressHeader } from "./ProgressHeader";
import { QuestionField } from "./QuestionField";

interface SurveyFormProps {
  draft: Draft;
  progress: Progress;
  saveStatus: "saving" | "saved";
  questionBank: QuestionBank;
  onHome: () => void;
  onNameChange: (name: string) => void;
  onMbtiChange: (mbti: string) => void;
  onAnswerChange: (questionId: string, value: AnswerValue) => void;
  onSkippedChange: (questionId: string, skipped: boolean) => void;
  onComplete: () => void;
}

export function SurveyForm({
  draft,
  progress,
  saveStatus,
  questionBank,
  onHome,
  onNameChange,
  onMbtiChange,
  onAnswerChange,
  onSkippedChange,
  onComplete,
}: SurveyFormProps) {
  const questions = orderedQuestions(questionBank);

  return (
    <main className="flow-screen page-shell">
      <ProgressHeader progress={progress} saveStatus={saveStatus} onHome={onHome} />

      <section className="survey-intro">
        <p className="eyebrow">01 / {questionBank.relationshipLabel}</p>
        <h1>조금 더 솔직한
          <br />
          <em>나의 사용설명서</em>
        </h1>
        <p>
          답하고 싶은 만큼만 답해도 좋아요. 마음에 들지 않는 질문은
          <br className="desktop-only" /> 미작성으로 넘길 수 있어요.
        </p>
        <ul className="survey-rules">
          <li>고민되면 직감으로 5초 안에 골라보세요.</li>
          <li>답하기 싫은 문항은 패스해도 괜찮아요.</li>
          <li>이름·나이·직장·주소 같은 개인정보는 적지 마세요.</li>
        </ul>
      </section>

      <section className="name-field" aria-labelledby="name-field-title">
        <div className="name-field__copy">
          <span className="section-kicker">COVER</span>
          <h2 id="name-field-title">이름이나 닉네임을 알려주세요</h2>
        </div>
        <div className="name-field__inputs">
          <input
            type="text"
            value={draft.name}
            maxLength={40}
            placeholder="이름 또는 닉네임"
            onChange={(event) => onNameChange(event.target.value)}
            aria-label="이름이나 닉네임을 알려주세요"
          />
          <input
            type="text"
            value={draft.mbti ?? ""}
            maxLength={4}
            placeholder="MBTI (예: INFP)"
            autoCapitalize="characters"
            onChange={(event) => onMbtiChange(event.target.value)}
            aria-label="MBTI"
          />
        </div>
      </section>

      <div className="survey-sections">
        {questionBank.sections
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((section) => {
            const sectionQuestions = questions.filter(
              (question) => question.sectionId === section.id,
            );
            const sectionProgress = getProgress(
              sectionQuestions,
              draft.answers,
              draft.skipped,
            );

            return (
              <section className="survey-section" key={section.id}>
                <div className="survey-section__heading">
                  <div>
                    <span className="section-kicker">SECTION {String(section.order).padStart(2, "0")}</span>
                    <h2>{section.title}</h2>
                    {section.description && <p>{section.description}</p>}
                  </div>
                  <span className="section-count">
                    {sectionProgress.completed}/{sectionProgress.total}
                  </span>
                </div>

                <div className="question-list">
                  {sectionQuestions.map((question) => (
                    <QuestionField
                      key={question.id}
                      question={question}
                      answer={draft.answers[question.id]}
                      skipped={draft.skipped.includes(question.id)}
                      onChange={(value) => onAnswerChange(question.id, value)}
                      onSkippedChange={(skipped) => onSkippedChange(question.id, skipped)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
      </div>

      <section className="survey-complete-card">
        <div>
          <span className="section-kicker">NEXT STEP</span>
          <h2>{progress.percent === 100 ? "이제 스타일을 골라볼까요?" : "천천히 작성해도 좋아요."}</h2>
          <p>
            {progress.percent === 100
              ? "답변을 다 채웠어요. 소개서의 분위기를 선택해보세요."
              : "답변 또는 미작성으로 모든 질문을 채우면 다음 단계로 갈 수 있어요."}
          </p>
        </div>
        <button
          className="primary-button"
          type="button"
          disabled={progress.percent !== 100}
          onClick={onComplete}
        >
          <span>테마 선택하기</span>
          <span className="button-arrow" aria-hidden="true">↗</span>
        </button>
      </section>
    </main>
  );
}
