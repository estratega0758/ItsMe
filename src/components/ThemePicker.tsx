import type { ThemeId } from "../types";

interface ThemeOption {
  id: ThemeId;
  name: string;
  subtitle: string;
  description: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "minimal",
    name: "Minimal",
    subtitle: "담백하고 단정하게",
    description: "여백과 차분한 타이포그래피",
  },
  {
    id: "editorial",
    name: "Editorial",
    subtitle: "한 편의 에세이처럼",
    description: "따뜻한 종이와 잡지의 리듬",
  },
  {
    id: "casual",
    name: "Casual",
    subtitle: "친근하고 유쾌하게",
    description: "둥근 모서리와 산뜻한 포인트",
  },
  {
    id: "dark",
    name: "Dark",
    subtitle: "선명하고 세련되게",
    description: "깊은 배경과 강한 대비",
  },
];

interface ThemePickerProps {
  selectedTheme: ThemeId;
  onSelect: (theme: ThemeId) => void;
  onBack: () => void;
}

export function ThemePicker({ selectedTheme, onSelect, onBack }: ThemePickerProps) {
  return (
    <main className="theme-screen page-shell">
      <header className="flow-topbar">
        <button className="back-button" type="button" onClick={onBack} aria-label="설문으로 돌아가기">
          ←
        </button>
        <span className="flow-label flow-label--center">STYLE / 02</span>
        <span className="flow-label">4 OPTIONS</span>
      </header>

      <section className="theme-intro">
        <p className="eyebrow">Your story, your tone</p>
        <h1>내 소개서의
          <br />
          <em>스타일</em>을 선택하세요.
        </h1>
        <p>내용은 그대로 두고, 나와 어울리는 분위기만 골라보세요.</p>
      </section>

      <div className="theme-grid" role="radiogroup" aria-label="소개서 테마">
        {THEME_OPTIONS.map((theme) => (
          <button
            type="button"
            key={theme.id}
            className={`theme-card theme-card--${theme.id} ${selectedTheme === theme.id ? "is-selected" : ""}`}
            role="radio"
            aria-checked={selectedTheme === theme.id}
            onClick={() => onSelect(theme.id)}
          >
            <span className="theme-card__visual" aria-hidden="true">
              <span className="theme-visual__line theme-visual__line--wide" />
              <span className="theme-visual__line" />
              <span className="theme-visual__line theme-visual__line--short" />
              <span className="theme-visual__block" />
            </span>
            <span className="theme-card__meta">
              <span>
                <strong>{theme.name}</strong>
                <small>{theme.subtitle}</small>
              </span>
              <span className="theme-card__check" aria-hidden="true">
                {selectedTheme === theme.id ? "✓" : ""}
              </span>
            </span>
            <span className="theme-card__description">{theme.description}</span>
          </button>
        ))}
      </div>

      <p className="theme-footnote">
        테마는 결과 화면에서 언제든 다시 바꿀 수 있어요.
      </p>
    </main>
  );
}
