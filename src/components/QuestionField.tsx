import type { AnswerValue, Question } from "../types";

interface QuestionFieldProps {
  question: Question;
  answer: AnswerValue | undefined;
  skipped: boolean;
  onChange: (value: AnswerValue) => void;
  onSkippedChange: (skipped: boolean) => void;
}

export function QuestionField({
  question,
  answer,
  skipped,
  onChange,
  onSkippedChange,
}: QuestionFieldProps) {
  const textValue = typeof answer === "string" ? answer : "";
  const selectedValues = Array.isArray(answer) ? answer : [];

  function toggleOption(option: string) {
    const next = selectedValues.includes(option)
      ? selectedValues.filter((value) => value !== option)
      : [...selectedValues, option];
    onChange(next);
  }

  return (
    <article className={`question-card ${skipped ? "question-card--skipped" : ""}`}>
      <div className="question-card__heading">
        <span className="question-index">Q{String(question.order).padStart(2, "0")}</span>
        <h3>{question.question}</h3>
      </div>

      {question.helper && <p className="question-helper">{question.helper}</p>}

      {question.type === "single_choice" && (
        <div className="choice-list" role="radiogroup" aria-label={question.question}>
          {question.options?.map((option) => (
            <button
              className={`choice-button ${answer === option ? "is-selected" : ""}`}
              type="button"
              key={option}
              disabled={skipped}
              role="radio"
              aria-checked={answer === option}
              onClick={() => onChange(option)}
            >
              <span className="choice-marker" aria-hidden="true" />
              {option}
            </button>
          ))}
        </div>
      )}

      {question.type === "multi_choice" && (
        <div className="choice-list choice-list--multi" aria-label={question.question}>
          {question.options?.map((option) => {
            const isSelected = selectedValues.includes(option);
            return (
              <button
                className={`choice-button ${isSelected ? "is-selected" : ""}`}
                type="button"
                key={option}
                disabled={skipped}
                aria-pressed={isSelected}
                onClick={() => toggleOption(option)}
              >
                <span className="choice-marker" aria-hidden="true" />
                {option}
              </button>
            );
          })}
        </div>
      )}

      {(question.type === "short_text" || question.type === "long_text") && (
        <div className="text-answer">
          <textarea
            value={textValue}
            disabled={skipped}
            maxLength={question.maxLength}
            rows={question.type === "long_text" ? 5 : 3}
            placeholder={question.placeholder}
            onChange={(event) => onChange(event.target.value)}
            aria-label={question.question}
          />
          <div className="text-answer__footer">
            <span>{question.type === "long_text" ? "조금 더 자세히 적어도 좋아요" : "짧고 솔직하게 적어보세요"}</span>
            <strong>
              {Array.from(textValue).length} / {question.maxLength}
            </strong>
          </div>
        </div>
      )}

      <label className="skip-toggle">
        <input
          type="checkbox"
          checked={skipped}
          onChange={(event) => onSkippedChange(event.target.checked)}
        />
        <span className="skip-toggle__box" aria-hidden="true">
          {skipped ? "✓" : ""}
        </span>
        <span>이 질문은 미작성할게요</span>
      </label>
    </article>
  );
}
