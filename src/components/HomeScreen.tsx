import type { Progress } from "../types";
import { Brand } from "./Brand";

interface HomeScreenProps {
  hasDraft: boolean;
  progress: Progress;
  onStart: () => void;
  onRestart: () => void;
}

export function HomeScreen({ hasDraft, progress, onStart, onRestart }: HomeScreenProps) {
  return (
    <main className="home-screen page-shell">
      <header className="home-header">
        <Brand />
        <span className="pilot-label">PILOT 01</span>
      </header>

      <section className="hero-block" aria-labelledby="home-title">
        <p className="eyebrow">A softer way to introduce yourself</p>
        <h1 id="home-title">
          나를 한 번 돌아보고,
          <br />
          <em>나답게 소개해보세요.</em>
        </h1>
        <p className="hero-copy">
          가벼운 질문에 답하며 내 취향과 관계에 대한 생각을 천천히 돌아보고,
          <br className="desktop-only" /> 완성한 소개서로 지금의 나를 자연스럽게 전해보세요.
        </p>
        <p className="hero-meta">약 5분 · 총 30문항 · 대부분 객관식</p>

        <div className="hero-actions">
          <button className="primary-button hero-button" type="button" onClick={onStart}>
            <span>{hasDraft ? "이어서 작성하기" : "나를 소개하는 문서 만들기"}</span>
            <span className="button-arrow" aria-hidden="true">
              ↗
            </span>
          </button>

          {hasDraft && (
            <button className="secondary-button hero-button" type="button" onClick={onRestart}>
              처음부터 작성하기
            </button>
          )}
        </div>

        {hasDraft && (
          <div className="resume-hint" role="status">
            <span className="resume-dot" aria-hidden="true" />
            {progress.completed}/{progress.total}개 질문을 작성했어요 · 브라우저에 저장됨
          </div>
        )}
      </section>

      <section className="home-details" aria-label="서비스 안내">
        <article className="detail-card detail-card--warm">
          <span className="detail-number">01</span>
          <div>
            <h2>나답게, 천천히</h2>
            <p>한 페이지에 질문을 펼쳐두고 내 속도로 답해요.</p>
          </div>
        </article>
        <article className="detail-card detail-card--ink">
          <span className="detail-number">02</span>
          <div>
            <h2>완성되면, 가볍게</h2>
            <p>마음에 드는 테마를 골라 링크로 공유할 수 있어요.</p>
          </div>
        </article>
      </section>

      <footer className="privacy-note">
        <span className="lock-icon" aria-hidden="true">
          ◇
        </span>
        <p>
          작성한 내용은 현재 브라우저에 저장됩니다.
          <br />
          공유하면 작성한 내용이 링크를 통해 전달됩니다.
        </p>
      </footer>
    </main>
  );
}
