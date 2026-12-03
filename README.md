# 시스템프로그래밍 기말 대비 (ssp)

숭실대 소프트웨어학부 시스템프로그래밍 기말을 혼자 준비하려고 만든 학습 웹앱이다. 강의 → 핵심 노트 → 스테이지 → 오답 노트 → 모의고사 순서로 공부하고, 객관식 N제·코드 실습·따라하기·실습 드릴로 반복 훈련한다.

- 운영: https://ssp.simplyimg.com (입장 비밀번호 필요)
- 템플릿: 같은 구조로 다른 과목 사이트를 만드는 [`DWL21/study-site-template`](https://github.com/DWL21/study-site-template)
- 설계 문서: [`docs/DESIGN.md`](docs/DESIGN.md)

> **이 저장소에는 소스 코드만 있다.** 강의 원고·문제·실습·따라하기(콘텐츠)와 강의 자료(`ref/`)는 git 에 없고, 콘텐츠는 Cloudflare R2 에 올려 입장한 사용자에게만 내려준다.

## 기능
| 기능 | 설명 |
| --- | --- |
| 강의 | 한 장씩 넘기는 슬라이드(비유·시험 함정·OX 체크·꼬리 질문) |
| 핵심 노트 | 강의 한 장 요약 |
| 스테이지 | 객관식 5문제씩 + 강의 끝 주관식 스테이지. "모두 고르시오" 지원. 60% 이상이면 다음, 별 1~3개 |
| 서술형 채점 | Codex(GPT)가 모범답안·채점 기준으로 10점 만점 채점, 7점 이상 정답 |
| 오답 노트 | 틀린 문제 모음, 두 번 연속 맞히면 졸업 |
| 모의고사 | 실제 시험 구성(객관식 n + 주관식 m), 시간 제한, 제출 후 일괄 채점 |
| 객관식 N제 | 즉시 채점, 약점·빈출 주제 가중 출제, 같은 유형 연속 출제 방지, 계산 문제는 숫자를 바꿔 무한 출제, "모르겠음"(오답으로 복습), "넘어가기"(다시 안 냄, 기록·되돌리기), 꼬리 질문 |
| 오답 복습 간격 | 틀리면 바로가 아니라 몇 문제 뒤, 맞힐 때마다 간격이 로그 스케일로 넓어짐(약 4 → 12 → 36 → 108문제, 로그정규로 매번 조금씩 다름), 4번 연달아 맞히면 졸업. 날짜가 아니라 푼 문제 수 기준 |
| 실습 모드 | VS Code 같은 화면(Monaco)에서 C·셸 코드를 짜고 서버의 일회용 Docker 에서 실행·채점, 모범 풀이 파일 |
| 따라하기 | 강의 핵심 코드를 단계별 설명과 함께 한 글자씩: 따라 쓰기 → 빈칸 → 외워 쓰기, 다 치면 실제 실행 |
| 실습 드릴 | 제출하면 바로 다음 문제, 실행·Codex 채점은 백그라운드. 모르는 개념을 겨냥한 문제가 재생목록에 들어가고, 재생목록은 직접 편집 |
| 동기화 | 입장 비밀번호 하나로 여러 기기 진도를 자동으로 합침 |

## 구조
| 경로 | 내용 |
| --- | --- |
| `web/` | Vite + React 19 + TypeScript → Cloudflare Pages `ssp-study` |
| `web/src/content.ts` | 콘텐츠 로더: 입장 뒤 `/api/content` 에서 받아 실행, 오프라인이면 마지막 사본 |
| `web/src/drill/` | N제 엔진(`engine.ts`), 복습 간격(`srs.ts`), 계산 생성기 틀(`genkit.ts`), 실습 드릴(`labdrill.ts`), 개념 태그(`concepts.ts`) |
| `web/src/data/` | 콘텐츠 형식(`types.ts`, `labTypes.ts`, `followTypes.ts`)과 콘텐츠에서 파생한 목록 |
| `worker/` | Hono Worker `ssp-study-api` (`ssp.simplyimg.com/api/*`): 동기화, 콘텐츠, 꼬리 질문, 채점, 실행기 프록시, 실습 드릴 |
| `runner/` | 실습 코드 실행기: Node 서버 + 일회용 Docker(gcc·bash, 네트워크 없음) + 설치 스크립트 |
| `scripts/configure.mjs` | `site.config.json` → `worker/wrangler.toml`, `worker/schema.sql` |
| `scripts/content.mjs` | `content/` → 타입 검사 → ESM 한 파일로 묶기 → R2 업로드(+원본 백업) |
| `scripts/verify-labs.mts`, `verify-follow.mts` | 실습 모범 풀이·따라하기 코드를 실행기로 검증 |
| `content/` (git 제외) | 강의 `units/NN-id.ts`, 보강 객관식 `extraMc.ts`, 실습 `labs.ts`·`labsShell.ts`, 따라하기 `follow.ts`, 계산 생성기 `gens.ts` |
| `ref/` (git 제외) | 강의 PDF·녹취 |

## 로컬 개발
```bash
# 콘텐츠: 새 컴퓨터면 R2 백업에서 복원 (wrangler 로그인 필요)
node scripts/content.mjs --pull-src

node scripts/configure.mjs
cd worker && npm ci
printf 'SYNC_KEY=local-dev-key\nCODEX_PROXY_URL=http://127.0.0.1:8086/ask\nCODEX_PROXY_SECRET=local\nRUNNER_URL=http://127.0.0.1:8087/run\nRUNNER_SECRET=local\n' > .dev.vars
npx wrangler d1 execute comhwal-cbt --local --file=schema.sql
cd .. && node scripts/content.mjs --local          # 로컬 R2 에 콘텐츠
cd worker && npx wrangler dev                       # :8787
cd ../web && npm ci && npm run dev                  # :5181, 비밀번호 local-dev-key
```
- 콘텐츠를 고치면 `node scripts/content.mjs --local` 후 새로고침.
- 실습 실행기를 로컬에서: `docker build -t study-c-runner runner && RUNNER_SECRET=local RUNNER_WORK_ROOT=/tmp/ssp-runner node runner/server.mjs`

## 배포
```bash
node scripts/content.mjs --remote                   # 콘텐츠 → R2 (원본 TS 백업 포함)
cd worker && npx wrangler d1 execute comhwal-cbt --remote --file=schema.sql -y && npx wrangler deploy
cd ../web && npm run build && npx wrangler pages deploy dist --project-name ssp-study --branch main
```
- 콘텐츠만 바꿨으면 첫 줄만 하면 된다(앱 재배포 불필요).
- `main` 에 push 하면 `.github/workflows/deploy.yml` 이 바뀐 부분(Worker·Pages)을 배포한다(저장소 시크릿 `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
- 비밀값은 Worker secret 으로만(값은 git 제외 파일에): `SYNC_KEY`(`.sync-key`), `CODEX_PROXY_SECRET`, `RUNNER_SECRET`(`.runner-secret`).
- 실행기 설치: `HOST=<ssh 호스트> RUNNER_SECRET=$(cat .runner-secret) ./runner/install.sh` (템플릿 저장소 README 참고).
