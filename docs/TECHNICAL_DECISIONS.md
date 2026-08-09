# 파일럿 기술 결정

## 선택한 스택

- **React + TypeScript + Vite**: 모바일 우선 화면을 빠르게 만들면서 질문 필드, 테마, 결과 문서를 컴포넌트로 분리하기 좋다. Vite의 정적 빌드는 Vercel·Netlify·Cloudflare Pages에 별도 서버 없이 배포할 수 있다.
- **React state + localStorage**: 파일럿에는 계정이나 DB가 없으므로 별도 상태관리 라이브러리를 추가하지 않았다. `src/lib/storage.ts`에서 저장 계층을 분리해 향후 API 저장소로 교체할 수 있다.
- **LZ-String + 버전형 payload**: 답변과 테마를 `?data=`에 넣기 전 URI-safe 문자열로 압축한다. `src/lib/shareCodec.ts`의 `version` 필드와 별도 함수 경계는 이후 랜덤 공유 ID/DB 방식으로 바꾸기 위한 임시 계층이다.
- **Vitest**: 진행률, 미작성, 결과 필터, 저장 파싱, 공유 인코딩/디코딩 같은 UI와 독립적인 핵심 로직을 빠르게 검증한다.

## 임시 결정

- 샘플 소개팅·썸 질문을 `src/data/questions.json`에 넣었다. 최종 문항이 정해지면 UI 코드를 바꾸지 않고 이 JSON을 교체한다.
- 이름은 선택 입력이며 비어 있으면 결과에서 `나`로 표시한다.
- 로컬 데이터는 브라우저가 지우거나 사용자가 직접 초기화하기 전까지 보관한다. 보관 기간은 후속 결정 사항이다.
- `VITE_KAKAO_JS_KEY`가 설정되면 Kakao JS SDK의 `Kakao.Share.sendDefault()`를 사용한다. 키가 없으면 Web Share API, 클립보드, 화면에 URL 노출 순서로 fallback한다.
- 파일럿 배포 후보는 Vercel 정적 배포를 우선 추천한다. 실제 도메인과 카카오 키 등록은 배포 단계에서 확정한다.

## 파일럿 한계

공유 데이터가 URL 자체에 들어가므로 URL이 길어질 수 있고, 링크 회수·만료·수정 권한을 제공하지 않는다. 민감한 개인정보를 정식 서비스 수준으로 보호하는 구조가 아니며, DB 기반 공유 ID 방식으로 전환하기 전의 검증용 구현이다.

카카오 공유는 JavaScript SDK 도메인과 Product Link 웹 도메인 등록이 필요하다. 관련 설정은 [Kakao Talk Share JavaScript 문서](https://developers.kakao.com/docs/en/kakaotalk-share/js-link)와 [보안 가이드](https://developers.kakao.com/docs/en/getting-started/security-guideline)를 따른다.
