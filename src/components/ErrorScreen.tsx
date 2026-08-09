import { Brand } from "./Brand";

interface ErrorScreenProps {
  onHome: () => void;
}

export function ErrorScreen({ onHome }: ErrorScreenProps) {
  return (
    <main className="error-screen page-shell">
      <Brand />
      <div className="error-illustration" aria-hidden="true">
        <span>?</span>
      </div>
      <p className="eyebrow">SHARE LINK ERROR</p>
      <h1>소개서를 불러올 수 없습니다.</h1>
      <p className="error-copy">
        공유 데이터가 손상되었거나 오래된 링크일 수 있어요.
        <br />
        공유한 사람에게 새로운 링크를 요청해주세요.
      </p>
      <button className="secondary-button" type="button" onClick={onHome}>
        홈으로 돌아가기
        <span aria-hidden="true">↗</span>
      </button>
    </main>
  );
}
