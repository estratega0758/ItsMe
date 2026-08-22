import type { AnswerValue, Question } from "../types";
import { MAX_MULTI_SELECT, normalizeAnswer } from "../lib/questionnaire";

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
  const normalizedAnswer = normalizeAnswer(question, answer);
  const selectedValues = Array.isArray(normalizedAnswer) ? normalizedAnswer : [];
  const maxSelections = Math.max(1, question.maxSelections ?? MAX_MULTI_SELECT);
  const scaleMin = question.scaleMin ?? 1;
  const scaleMax = Math.max(scaleMin, question.scaleMax ?? 5);
  const scaleValues = Array.from(
    { length: scaleMax - scaleMin + 1 },
    (_, index) => scaleMin + index,
  );
  const selectedScaleValue =
    question.type === "scale" && typeof normalizedAnswer === "string"
      ? normalizedAnswer
      : "";

  function toggleOption(option: string) {
    const isSelected = selectedValues.includes(option);
    if (!isSelected && selectedValues.length >= maxSelections) {
      return;
    }

    const next = isSelected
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
              className={`choice-button ${normalizedAnswer === option ? "is-selected" : ""}`}
              type="button"
              key={option}
              disabled={skipped}
              role="radio"
              aria-checked={normalizedAnswer === option}
              onClick={() => onChange(option)}
            >
              <span className="choice-marker" aria-hidden="true" />
              {option}
            </button>
          ))}
        </div>
      )}

      {question.type === "balance" && (
        <div className="choice-list choice-list--balance" role="radiogroup" aria-label={question.question}>
          {question.options?.map((option, index) => (
            <button
              className={`choice-button ${normalizedAnswer === option ? "is-selected" : ""}`}
              type="button"
              key={option}
              disabled={skipped}
              role="radio"
              aria-checked={normalizedAnswer === option}
              onClick={() => onChange(option)}
            >
              <span className="balance-option__label">{index === 0 ? "A" : "B"}</span>
              <span>{option}</span>
            </button>
          ))}
        </div>
      )}

      {question.type === "scale" && (
        <div className="scale-answer">
          <div className="scale-answer__labels">
            <span>{scaleMin} · {question.scaleMinLabel}</span>
            <span>{scaleMax} · {question.scaleMaxLabel}</span>
          </div>
          <div className="scale-answer__options" role="radiogroup" aria-label={question.question}>
            {scaleValues.map((value) => {
              const valueString = String(value);
              const isSelected = selectedScaleValue === valueString;
              return (
                <button
                  className={`scale-answer__option ${isSelected ? "is-selected" : ""}`}
                  type="button"
                  key={value}
                  disabled={skipped}
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onChange(valueString)}
                >
                  {value}
                </button>
              );
            })}
          </div>
          <p className="scale-answer__hint">
            {selectedScaleValue ? `선택한 점수: ${selectedScaleValue}` : "직감으로 골라보세요"}
          </p>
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
                disabled={skipped || (!isSelected && selectedValues.length >= maxSelections)}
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
