# It'sMe Pilot

It'sMe는 소개팅·썸 상대에게 나를 조금 더 깊게 소개하는 개인 소개서 파일럿입니다.

## Run locally

```bash
npm install
npm run dev
```

Other useful commands:

```bash
npm test           # core logic and share-payload tests
npm run typecheck  # TypeScript validation
npm run build      # production build
npm run export     # export the deployable static files to dist/
npm run preview    # serve the production build locally
```

## Pilot flow

서비스 소개 → JSON 질문 설문 → 자동 저장 → 테마 선택 → 결과 미리보기 → 최종 확인 → 공유 URL → 읽기 전용 결과 화면의 흐름을 제공합니다.

질문 데이터는 [`src/data/questions.json`](src/data/questions.json)에 있으며, 화면 컴포넌트와 분리되어 있습니다. `single_choice`, `multi_choice`, `short_text`(300자), `long_text`(500자)를 모두 포함한 샘플 문항은 최종 문항 확정 후 JSON만 교체할 수 있습니다.

## Data and sharing

작성 중인 데이터는 `localStorage`의 `itsme:draft:v1`에 저장됩니다. 서버 DB나 로그인은 사용하지 않습니다. 공유 시 답변과 테마를 LZ-String으로 압축해 `?data=` URL에 넣고, 상대방은 로그인 없이 읽기 전용으로 확인합니다. URL에 개인정보가 포함될 수 있으므로 파일럿 검증용 방식입니다.

카카오 JavaScript 키가 있으면 `.env`에 다음을 설정합니다.

```text
VITE_KAKAO_JS_KEY=your-javascript-key
```

키가 없거나 도메인이 등록되지 않은 환경에서는 Web Share API 또는 클립보드 복사로 fallback합니다. 배포 시에는 Vercel 정적 배포를 우선 추천하며, Kakao Developers에 JavaScript SDK 도메인과 Product Link 웹 도메인을 등록해야 합니다.

기술 선택과 보류 사항은 [`docs/TECHNICAL_DECISIONS.md`](docs/TECHNICAL_DECISIONS.md)에 기록했습니다.
