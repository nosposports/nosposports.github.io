# 노스포스포츠(nospo.kr) 작업 인수인계







새 Claude 세션이 이 파일부터 읽고 이어서 작업한다. 사용자와는 **한국어**로 대화한다.



마지막 갱신: 2026-11-22







## 한 줄 요약



결과 스포일러 없이 공식 유튜브 하이라이트를 보는 웹사이트. 점수·승패·썸네일·영상 길이를 숨기고,



세트 버튼은 항상 같은 개수(LoL 5개)로 보여 몇 세트까지 갔는지도 모르게 한다.







## 저장소 2개



| 저장소 | 하는 일 | 배포 |



| --- | --- | --- |



| `nosposports/nosposports.github.io` (이 저장소) | 사이트 소스 (React 18 + Vite) | push → Actions `deploy-site` → GitHub Pages → nospo.kr |



| `changyongone-star/nospo-data` | 경기 데이터 수집 (`scripts/update.mjs`) | Actions `update-highlights`가 `matches.json` 갱신 |







- 사이트는 `https://raw.githubusercontent.com/changyongone-star/nospo-data/main/matches.json`을 읽는다 (60초 캐시).



- 저장소 루트의 `index-*.js/css` 등은 예전 빌드 잔재 — 무시 (Pages는 Actions 산출물 `dist-web`만 배포).







## 사이트 구조 (이 저장소)



- 빌드: `npm run build` = `vite build -c vite.web.config.ts` + `node scripts-prerender.mjs`



  - root `web/`, 산출 `dist-web/`. 프리렌더는 playwright로 각 경로의 `index.html`·`sitemap.xml`·`404.html` 생성.



  - 페이지 경로를 추가하면 `scripts-prerender.mjs`의 `ROUTES`에도 넣는다.



- `web/` 사이트 껍데기: `Shell.tsx`(머리글·메뉴·바닥글·페이지 메타), `nav.ts`·`Link.tsx`(경로 라우팅),



  `SideInfo.tsx`(오른쪽 '방금 올라온 하이라이트'), `InstallBar.tsx`(홈 화면에 추가), `leaguePages.ts`(리그 소개 페이지),



  `pages/`(리그 안내·팀 소개·가이드·FAQ·소개·문의·개인정보), `AdSlot.tsx`·`adsense.ts`(광고), `public/`(CNAME, ads.txt, robots, 아이콘, manifest, sw.js)



- `src/` 앱 본체: `App.tsx`(화면 전환, `?r=` 라운드 보기, `__recent2` = 모든 리그 최근 이틀), `screens/Onboarding.tsx`(첫 화면: 종목→리그→팀),



  `screens/MatchList.tsx`(목록·날짜·달력), `data/catalog.ts`(종목·리그·팀, `live` 여부), `lib/api.ts`(데이터 읽기)



- 라이브 리그: LCK·월즈(lol), KBO, KBL, K리그1, 프리미어리그, 라리가. 배구는 채널 못 찾아 '준비 중'. (2026-11-22 재조사: 이번 시즌 KBSN·SBS Sports 유튜브에 경기별 하이라이트 없음, KOVO(`UC-QIqPAffXGJVgy_tnn145w`)는 쇼츠와 여러 경기를 묶은 일일 매거진 '스페셜V'뿐, 구단 채널은 우리카드만 경기별 [H/L]을 올리고 제목에 결과가 들어감 → 여전히 불가) NBA는 2026-11-18 '준비 중'으로 내림(수집은 계속, `catalog.ts`의 live만 끔 — 준비 중 리그 경기는 `api.ts`에서 걸러냄).







## 데이터 수집 (nospo-data)



- 채널: LCK, TVING(KBO·KBL), 쿠팡플레이 스포츠(프리미어리그·K리그1·라리가), NBA(풀게임 하이라이트만), SPOTV(`UCtm_QoN2SIxwCE-59shX7Qg`: 여자프로농구·세리에A·챔피언스리그)



- 제목 파서로 대진·라운드만 뽑고 원본 제목은 저장 안 함. RSS 실패 시 YouTube Data API(Secret `YT_API_KEY`).



- `checkEmbeddable`로 외부 재생 막힌 영상 제외 (NBA는 대부분 막혀 있음).



- 실행 방식: 한 번 돌면 약 40분 동안 10분마다 갱신하고 끝에 다음 실행을 스스로 예약(체인).



  30분 예약(schedule)은 체인이 끊겼을 때 살리는 보조. 체인이 멈췄으면 Actions에서 `Run workflow` 한 번.



- LoL은 시리즈 중에는 `ready:false`(목록에 '준비 중'), 매치 하이라이트가 올라오거나 마지막 영상 후 6시간 지나면 열림.



- 최근 경기가 0건이면 먼저 채널에 실제로 새 영상이 있는지 본다 (A매치 휴식기·시즌 휴식이면 정상).



- 실행마다 첫 라운드(약 40분 간격)는 `BACKFILL=1`: API로 채널당 50개까지 더 읽어 RSS(15개)에서 밀려난 영상을 채우고,



  최근 3일 영상의 재생 가능 여부를 다시 확인한다 (올라온 뒤에 국가 제한이 걸리는 NBA 영상이 있었음).



- `status.json`(약 1시간마다 갱신): `checkedAt`, 리그별 마지막 경기 날짜, 채널별 수집 결과·오류. 갱신이 살아 있는지 볼 때 이 파일부터 본다.



- 예약 작업 '노스포 주간 점검'(매주 월 19:43 KST, 클라우드)이 status.json·matches.json을 읽고 이상이 있으면 사용자에게 알린다.



- 사이트는 matches.json을 못 받으면 한 번 재시도 후 "경기 목록을 불러오지 못했어요 / 다시 시도"를 보여준다 (예전 내장 목록 대체는 없앰).







## 작업 환경과 올리는 방법



### Claude Code(사용자 PC)에서 작업할 때 — 권장



- 사용자 맥: Node는 `~/.local/node/bin`, GitHub CLI는 `~/.local/bin/gh`(로그인됨, workflow 권한 포함). 셸 PATH에는 없으니 명령 앞에 `PATH=$HOME/.local/node/bin:$PATH`.



- 두 저장소를 클론해서 작업하고 **git push로 올린다** (브라우저 업로드 불필요).



  `git clone https://github.com/nosposports/nosposports.github.io` / `git clone https://github.com/changyongone-star/nospo-data`



- push 전: `npm ci` 후 `npm run build`가 끝까지 통과해야 한다 (빌드+프리렌더, playwright chromium 필요: `npx playwright install chromium`).



  또는 `tools/precheck.sh <바꾼 파일들>`(GitHub 현재본 + 바꾼 파일만으로 빌드).



- push 후: 2~3분 뒤 `curl -s "https://nospo.kr/version.txt?t=$(date +%s)"`가 `git rev-parse HEAD`와 같은지 확인.



- 커밋 메시지는 한국어로 짧게. main에 바로 push (사용자 1인 프로젝트).







### 클라우드 세션(Cowork)에서 작업할 때



- 이 세션 도구에는 GitHub 쓰기 권한이 없다. **사용자 PC의 크롬(Claude in Chrome)에서 GitHub 웹 업로드**로 올린다.



  - 크롬은 GitHub `changyongone-star` 계정에 로그인돼 있어야 함 (조직 `nosposports` 소유자).



  - 업로드: `https://github.com/<저장소>/upload/main/<폴더>` → 파일 입력에 업로드 → `Commit changes` 클릭.



  - 커밋 클릭 뒤 **페이지 이동이 끝날 때까지 기다린 다음** 다음 업로드로 넘어간다 (너무 빨리 넘어가면 커밋이 사라진 적 있음).



  - 같은 폴더 파일은 한 번에, 폴더가 다르면 폴더별로 커밋.



- **올리기 전**: `tools/precheck.sh <바꾼 파일들>` — GitHub 현재본 + 바꾼 파일로 실제 배포와 똑같이 빌드·프리렌더. 실패하면 올리지 않는다.



  (2026-11-09: 로컬에만 있던 코드가 섞여 올라가 배포가 이틀간 연속 실패한 사고가 있었음)



- **올린 후**: 2~3분 뒤 `https://nospo.kr/version.txt?t=<아무 숫자>`(캐시 회피)가 GitHub 최신 커밋 번호와 같은지 확인하고, 바뀐 화면을 실제로 열어 본다.



  파일이 GitHub에 올라간 것만으로 "반영됐다"고 말하지 않는다.



- 샌드박스에서는 youtube.com·nospo.kr 접속이 안 될 수 있다 → 크롬으로 확인. raw.githubusercontent.com은 된다.







## 사용자와 정한 규칙



- 화면을 바꾸는 작업은 **예상 화면(스크린샷)을 먼저 보여주고**, 사용자가 "올려줘/적용해줘"라고 하면 올린다.



- 공식 팀 로고 사용 금지(상표) → 팀 색 이니셜 배지 사용.



- 결과를 암시하는 정보(점수·승패·썸네일·영상 길이·"역전" 같은 문구) 금지.



- 사이트에 사용자 본명·아이디 노출 금지.



- 토스(앱인토스) 관련 내용은 언급하지 않는다 — 이 프로젝트와 무관.



- 영구 삭제·결제·계정 설정 변경은 실행 전에 사용자 확인.







## 외부 서비스 (값은 공개 정보만)



- 도메인: 가비아 nospo.kr (A 레코드 GitHub Pages 4개, www CNAME), HTTPS 강제.



- 애드센스: 게시자 `ca-pub-2882245715696743`, `ads.txt` 등록, **사이트 검토 중**(2026-11-10 접수, 최대 4주).



- 방문 통계: Google 태그 `GTM-MJX72LFL` → GA4. 검색 등록: Google Search Console(HTML 파일), 네이버(메타 태그) 완료.



- 문의 메일: ekonoscope@gmail.com (2026-12-25: 예전 econoscope는 오타였음, 구글 계정과 같게 고침)







## 최근 결정 (2026-11-15~17)



- **재생 가림막(썸네일·제목을 덮는 오버레이)은 하지 않는다.** 유튜브 정책 위반:



  RMF "You must not display overlays ... in front of any part of a YouTube embedded player",



  Developer Policies 가이드 "video metadata such as thumbnail and title must be visible ... and unmodified".



  지금 방식(세트를 누르기 전에는 플레이어 자체를 띄우지 않음)은 유지.



- 반영됨: 경기 화면에서 오른쪽 '방금 올라온 하이라이트'를 누르면 그 목록으로 이동(버그 수정),



  배속 재생 시 끝부분 멈춤을 배속만큼 일찍.



- **보류(사용자가 '하지마')**: 영상 하나인 경기 바로 재생, 첫 화면 '새 경기 확인 중…/최근 7일 경기 N개'.



  코드는 `drafts/hero-onetap/`에 보관. 사용자가 다시 요청하기 전엔 올리지 않는다.



- 미결정: 자막 자동 끄기(문서에 없는 플레이어 명령 일부 사용)가 정책상 애매 — 뺄지 사용자 결정 대기.



- 비용: 쓴 만큼 카드 결제되는 서비스(Cloudflare Workers 등)는 쓰지 않는다. 지금 구성은 전부 무료 한도 초과 시 멈추는 구조.



- 애드센스: 2026-11-09 제출 → **2026-11-22 거절, 사유 '가치가 별로 없는 콘텐츠'** (ads.txt는 승인됨, 다른 정책 위반 없음).



  대응으로 경기별 페이지를 승인 전에 먼저 공개함(아래). 색인된 뒤(1~2주) 재검토 요청 예정.



- 방문(GA4, 11/10~16): 활성 사용자 32명(대부분 미국 데이터센터 봇 추정), 한국 6명, 구글 검색 유입 14세션.



- 사용자는 긴 글이 가득한 페이지를 싫어함 → 콘텐츠 보강은 짧게, 디자인을 해치지 않게.







## 애드센스 재심사 준비 (2026-12-22 배포)



- 주소는 모두 `/`로 끝나게 통일(`web/nav.ts`의 `withSlash`·`siteUrl`). 전에는 canonical·sitemap이 넘어가는 주소를 가리켜 색인 경고가 왔다.



- 경기별 페이지와 NBA는 승인 전까지 `noindex` + sitemap 제외. 되돌릴 때는 `web/seo.ts`와 `scripts-prerender.mjs`의 `INDEX_MATCHES`를 둘 다 바꾼다.



- 읽을거리 `/stories/`: 글은 `web/stories.json`에만 추가하면 목록·프리렌더·sitemap에 들어간다. `note`를 채우면 '운영자 한마디'가 나온다.



- 첫 화면은 포털형 `web/pages/Home.tsx`(최근 경기 → 읽을거리 → 리그별). 파란 박스는 없앴다. 종목·팀 고르기와 내 경기 목록은 `/?my=1`(메뉴 "내 팀").



- 첫 화면에서 토너먼트는 단계 이름만 보여준다(대진이 앞 단계 결과를 드러냄). 빅매치 카드는 넣지 않음.



- 준비 중 리그(NBA·MLB·배구 등)는 화면에서 숨김. `catalog.ts`의 `live`를 true로 바꾸면 메뉴·안내·팀 고르기에 다시 나온다(`LIVE_SPORTS`·`LIVE_PAGES`). 새 리그는 `web/seo.ts`·`scripts-prerender.mjs`의 `NOINDEX_PAGES`와 `LEAGUES`도 같이 고친다.



- 흰 바탕/어두운 바탕(머리글 버튼, 기본은 어두운 바탕, `nospo.theme`에 저장): 흰 바탕 색은 `scripts-light-css.mjs`가 빌드 때 `web/light.css`로 자동 생성한다(깃에 안 올림). 기존 CSS의 어두운 색을 표로 바꾼다. 새 스타일은 web.css 끝의 색 변수(--card, --text, --sub, --line …)를 쓸 것.



- 첫 화면은 사용자가 준 시안대로 카드형(오늘의 무스포일러 픽 + 종목 탭, 읽을거리 한 편, 리그별 카드). 이번엔 사용자가 종목 이모티콘을 넣기로 했다. 오른쪽 칸은 첫 화면에서만 내 팀 빠른 필터·추천 읽을거리.



- 첫 화면 종목 버튼과 가운데 "노스포 요령" 글 카드는 사용자 요청으로 뺐다(2026-12-22). 첫 화면 = 제목 + 무스포일러 픽(넓은 화면 2열 카드 6개) + 리그별 카드. 오른쪽: 내 팀 경기, 추천 읽을거리.

- 오른쪽 "내 팀 경기"(`web/MyQuick.tsx`): 고른 팀의 최근 경기 4개. 팀으로 고른 경우 토너먼트는 넣지 않는다(내 팀이 결승에 있다는 것 자체가 스포). 좁은 화면에선 첫 화면 본문에 나온다.



- 중복 정리(2026-12-22): 첫 화면 리그 카드는 픽에 나온 경기를 뺀다. 리그 페이지엔 "바로 보기"(몰래 내 팀 추가) 버튼 대신 목록 "더 보기". 오른쪽 "이렇게 봐요" 삭제. 내 팀 화면 제목 "내 팀 경기", /?r=__recent2는 "모든 리그 최근 경기". 맨 아래 리그 링크 줄 삭제. 리그 안내·팀 소개 페이지 합치기는 애드센스 재심사 뒤로 미룸.


- 머리글 검색(`web/Search.tsx`): 리그·경기. 토너먼트는 팀 이름으로 찾지 않는다(스포).



- 토너먼트 대진 가리기 규칙은 `web/rows.ts`의 `hidesPairing` 하나로 첫 화면·리그 페이지·오른쪽 목록이 같이 쓴다. 새 대회 이름이 생기면 여기에 추가.



- 첫 화면·리그 페이지는 미리 그릴 때 데이터를 `<script id="snap-…">`로 함께 넣고(`web/snapshot.tsx`), 앱이 그걸로 먼저 그려 깜빡이지 않는다. 프리렌더는 목록이 그려질 때까지 기다린다.



- 사용자 취향: 이모티콘·그라데이션·둥근 상자 쌓기·긴 줄글은 "AI 티"가 나서 싫어함. 선으로 나누고, 글은 표와 짧은 문단으로 쓴다.







## 남은 일



1. 애드센스 승인 후: 좌·우·하단 광고 단위와 인피드 광고 단위를 사용자가 만들고 ID를 주면 켠다



   → 인피드는 `drafts/feed-ad/README.md` 참고.



2. ~~경기별 페이지~~ — 2026-11-22 공개. 주소 `/<리그>/<팀A>-vs-<팀B>-<MMDD>` (예: `/lck/gen-vs-blg-1115`, 한글 팀은 `/epl/뉴캐슬-vs-아스날-1122`).



   - 코드: `web/pages/MatchPage.tsx`, `web/matchPages.ts`(주소 규칙·단계 설명·팀 소개 글 `TEAM_INFO`). 프리렌더 주소 규칙은 `scripts-prerender.mjs`에 같은 규칙으로 복제돼 있음 — 바꾸면 둘 다.



   - 빌드 때 matches.json을 받아 경기 페이지를 프리렌더하고 sitemap에 넣는다. `deploy-site`가 매일 05:00 KST에 다시 돌아 새 경기 페이지를 만든다.



   - 관련 경기 목록은 **이 경기보다 먼저 열린 경기만** (나중 경기가 보이면 누가 올라갔는지 드러남).



   - 팀 소개가 없는 팀(새 팀·이름 표기가 다른 팀)은 `TEAM_INFO`에 추가.



   - 미해결: 오른쪽 '방금 올라온 하이라이트'가 모든 페이지에 떠서, 예전 경기 페이지에서도 이후 경기(예: 결승 진출 팀)가 보임 — 사용자 결정 대기.



3. 첫 화면 파란 박스 개편 — 시안 A~E 제시함, 사용자 선택 대기. (빅매치 크게 띄우는 전면 개편안은 사용자가 거절함. 2026-11-22 파란 박스 아래 '이번 주 빅매치' 카드 시안도 거절 — 첫 화면 빅매치는 다시 제안하지 않는다)



4. 애널리틱스에서 본인 방문 제외 설정 (제안만 함).




## 2026-12-22 LCK 로스터·국기
- `web/rosters.ts`: 2027 LCK 주전·감독 (공식 발표 기준, jjang.gg·lol-stove 대조). LCK 페이지 표와 팀 소개 페이지가 여기서 읽는다. 시즌 중 바뀌면 이 파일만 고친다.
- 읽을거리 `lck-2027-stove` (스토브리그 이적 정리, 태그 '스토브리그'). 결과·순위는 넣지 않는다.
- 프리미어리그=잉글랜드, 라리가=스페인 국기를 SVG로 (`Home.tsx`의 `FLAGS`). 윈도우는 국기 이모지가 글자로 보여서 이모지 대신 그림.

## 2026-12-25 SPOTV 리그·다시 올 이유
- SPOTV 공식 채널에서 WKBL(5분)·세리에A(3분, 라운드 있는 것만)·챔피언스리그(3분)를 수집 (`parseSpotv`). 제목에 결과 없음, 한국에서 퍼가기 재생 됨 확인.
  - 챔피언스리그: 2~6월 영상은 리그 이름을 '챔피언스리그 녹아웃'으로 붙여 사이트가 대진을 가린다(`hidesPairing`의 '녹아웃'). 7~1월은 '리그 페이즈'.
  - 챔피언스리그도 같은 날 공개 (수집이 12월 경기 9개를 모아 와서). 메뉴 이름 'UCL'.
  - 유로파·컨퍼런스·SPFL·BWF·골프는 안 넣음. MLB는 3월 개막 때 제목 형식 확인 후 검토.
- 메뉴는 짧은 이름(`leaguePages.ts`의 `short`): LCK·KBO·KBL·K리그1·EPL·라리가·세리에A·WKBL.
- 첫 화면 NEW/봤어요 (`web/visits.ts`): 지난 방문 때 목록(`nospo.seenRows`, 3시간 지나면 새로 잡음)에 없던 경기 = NEW, 앱 시청 기록(`nospo.watched`)이 있으면 봤어요. 미리 그린 목록으로는 비교하지 않음(처음 온 사람에게 NEW가 붙던 문제). 같은 탭에서는 sessionStorage로 NEW 유지.

## 2026-12-25 점검 3회
- 읽을거리 3편 추가: `ucl-format`, `wkbl-first`, `italy-derbies` (모두 16편).
- `MyQuick`: 리그와 그 리그 팀을 함께 고르면 팀 경기만 (내 팀 경기 화면 `fetchMatches`와 같은 규칙).
- 읽을거리 리그 표시는 `leaguePages.ts`의 `short`(없으면 name).
- nospo-data: 연도 없는 날짜(12/30)가 1월 초 업로드면 작년으로 보정. 챔피언스리그 제목의 단계 이름(16강 1차전 등)은 stage로 떼고 리그 이름을 '챔피언스리그 녹아웃 …'으로.
- 검색형 읽을거리 2편: `epl-no-spoiler`, `lck-replay-no-spoiler` (모두 18편). 네이버 서치어드바이저는 사용자가 직접 등록 중 — 확인용 `naver….html` 파일을 받으면 `web/public/`에 넣고 올린다 (searchadvisor.naver.com은 크롬 도구로 열 수 없음).
