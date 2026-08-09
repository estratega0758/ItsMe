import type { Progress } from "../types";
import { Brand } from "./Brand";

interface HomeScreenProps {
  hasDraft: boolean;
  progress: Progress;
  onStart: () => void;
}

export function HomeScreen({ hasDraft, progress, onStart }: HomeScreenProps) {
  return (
    <main className="home-screen page-shell">
      <header className="home-header">
        <Brand />
        <span className="pilot-label">PILOT 01</span>
      </header>

      <section className="hero-block" aria-labelledby="home-title">
        <p className="eyebrow">A softer way to introduce yourself</p>
        <h1 id="home-title">
          나를 조금 더 잘 설명하는
          <br />
          <em>소개서</em>를 만들어보세요.
        </h1>
        <p className="hero-copy">
          정해진 질문에 천천히 답하며, 평범한 프로필보다 조금 더 깊은
          <br className="desktop-only" /> 나의 사용설명서를 완성해요.
        </p>

        <button className="primary-button hero-button" type="button" onClick={onStart}>
          <span>{hasDraft ? "이어서 작성하기" : "나를 소개하는 문서 만들기"}</span>
          <span className="button-arrow" aria-hidden="true">
            ↗
          </span>
        </button>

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
