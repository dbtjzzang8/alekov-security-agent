# 케셰브 보안 Agent — 학생용 실행 설명서

## 1. 프로젝트 개요

- 프로젝트명: 케셰브 ZTNA & XDR 보안 Agent
- 시작 틀: 0.2.21
- 문서 버전: 1.0
- 작성일: 2026-12-21
- 구현 기준: fe578949aa1da406c5dfaf0d05974304a0dfe038
- 저장소: https://github.com/dbtjzzang8/alekov-security-agent

사용자·기기·세션, 업무 앱 접근 판정, 보안 기록,
AI 사건 설명, 승인형 조치 상태 및 패키지 취약점
조회 결과를 표시하는 보안 Agent 학생 구현이다.

실제 접근 제어와 보안 조치 집행은 제공 서버가 담당한다.
독립적인 상용 XDR 제품을 구현한 것은 아니다.

## 2. 실행 환경

| 항목 | 확인값 |
|---|---|
| Windows NT | 10.0.26200.0 |
| PowerShell | 5.1.26100.10248 |
| Node.js | 24.19.0 |
| npm | 11.17.0 |
| Git | 2.56.1.windows.2 |
| 시작 틀 | 0.2.21 |
| 실행 도구 지원 Node.js | 22~24 |
| 기본 포트 | 5189 |
| 실습 포트 | 5190 |
| 외부 npm 의존성 | 없음 |
| package-lock.json | 없음 |

기본 PATH의 Node.js 26.15.0은 실행 도구 지원 범위 밖이다.
기존 Node.js를 삭제하지 않고 현재 PowerShell에서만
휴대용 Node.js 24를 우선 사용한다.

외부 npm 의존성이 없으므로 npm install 및 npm ci는
기본 실행의 필수 절차가 아니다.

## 3. 주요 폴더 구조

    케셰프방어전/
      on-client/
        README.md
        package.json
        .env.example
        docs/
          STUDENT_RUNBOOK.md
          IMPLEMENTATION_CONTRACT.md
          STUDENT_LAUNCH_GUIDE.md
          CONNECTION_TROUBLESHOOT.md
        public/
          index.html
          app.js
        student/
          extension.mjs
          engine-adapter.mjs
        src/
          server.mjs
          engine.mjs
          engine/
          connection/
          ai/
          actions/
          vulnerabilities/
        tools/
          start-alekov.ps1

전체 파일 목록은 git ls-files로 확인한다.

## 4. 실행 절차

### 4.1 작업 폴더

    C:\Users\Administrator\AppData\Local\ALEPH\Workbench\projects\케셰프방어전\on-client

다른 PC에서는 실제 저장소 위치에 맞게 경로를 변경한다.

### 4.2 새 PowerShell 환경 준비

    Set-Location "$env:LOCALAPPDATA\ALEPH\Workbench\projects\케셰프방어전\on-client"
    $env:Path = "C:\Tools\Node24\node-v24.19.0-win-x64;$env:Path"
    node --version
    npm --version
    npm run check

기대 버전은 Node.js v24.19.0과 npm 11.17.0이다.
npm run check는 문법 검사이며 기능 전체의 검증은 아니다.

### 4.3 일반 실행

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\tools\start-alekov.ps1" -Port 5190

브라우저 주소:

    http://127.0.0.1:5190/

정상 시작 신호는 실행 도구의 서버 시작 안내와
브라우저의 로컬 앱 화면 표시다.

로컬 서버 시작 성공은 SDP 또는 AI 연결 성공을 의미하지 않는다.

### 4.4 예제 실행

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\tools\start-alekov.ps1" -Port 5190 -Demo

또는 package.json에 정의된 npm run demo를 사용한다.

예제 데이터는 실제 회사 서버 및 실제 보안 사건이 아니다.

### 4.5 종료 및 재실행

1. 실행 PowerShell 창에서 Ctrl+C를 누른다.
2. 해당 앱이 종료됐는지 확인한다.
3. 새 PowerShell에서 4.2의 환경 준비를 수행한다.
4. 4.3의 실행 명령을 다시 실행한다.
5. 브라우저에서 지정한 포트로 접속한다.

포트 충돌 시 다른 프로그램을 임의로 종료하지 않는다.
다른 포트를 지정하고 접속 주소도 동일하게 변경한다.

AI 연결이 필요한 경우 npm start 대신 실행 도구를 사용한다.
npm start에서는 NATIVE_HOST_DISABLED가 발생할 수 있다.


## 5. 시스템 구성도

    사용자 브라우저
        |
    public/app.js (제공 UI)
        |
        +-- student/extension.mjs (학생 화면)
        |
        +-- HTTP API
              |
          src/server.mjs
              |
              +-- src/engine.mjs
              |     +-- 접근 제어 및 XDR 시스템
              |
              +-- src/connection/ (계정 연결)
              |
              +-- src/ai/
              |     +-- CLCO AI 게이트웨이
              |
              +-- src/actions/ (조치 처리)
              |
              +-- src/vulnerabilities/
                    +-- OSV 공개 취약점 DB

브라우저는 로컬 서버에 요청하고 제공 UI는 응답을
학생 함수에 전달한다. 학생 함수는 결과를 표시한다.

외부 시스템 연결은 인증 및 운영 설정에 따라 결정된다.
위 구성도는 논리적 관계이며 실제 연결 성공을 의미하지 않는다.

## 6. 제공 코드와 학생 구현 경계

| 구분 | 경로 | 역할 |
|---|---|---|
| 제공 | public/index.html | 공통 화면 |
| 제공 | public/app.js | API 요청 및 상태 관리 |
| 제공 | src/server.mjs | HTTP API |
| 제공 | src/engine.mjs | 엔진 계약 |
| 제공 | src/connection/ | 계정 연결 |
| 제공 | src/ai/ | AI 요청 처리 |
| 제공 | src/actions/ | 조치 처리 |
| 제공 | src/vulnerabilities/ | OSV 조회 |
| 제공 | student/engine-adapter.mjs | 연결 어댑터 시작 틀 |
| 제공 | tools/start-alekov.ps1 | 실행 도구 |
| 학생 | student/extension.mjs | 13~20단계 화면 |
| 학생 | docs/STUDENT_RUNBOOK.md | 21단계 실행 설명서 |

## 7. 학생 구현 함수

| 단계 | 함수 | 기능 |
|---|---|---|
| 13 | renderIdentity | 사용자·기기·세션 |
| 14 | renderDecision | 업무 앱 접근 판정 |
| 15 | renderEvents | 보안 기록 및 필터 |
| 16 | renderStatus | 상태·알림·진단 |
| 17 | renderAiConnection | AI 연결 점검 |
| 18 | renderExplanation | 사건 설명 및 근거 |
| 19 | renderAction | 승인 및 조치 상태 |
| 20 | renderVulnerabilities | 설치 버전 및 취약점 |

학생 화면은 createElement와 textContent를 사용한다.
학생 함수는 외부 API를 직접 호출하지 않는다.
AI 연결 성공과 사건 설명 성공을 구분한다.
조치 제안과 실제 집행 결과를 구분한다.
조회 실패와 취약점 미발견을 구분한다.
일부 조회 실패에서도 수신한 취약점 정보를 보존한다.


## 8. 주요 API 및 상태 계약

| API | 기능 |
|---|---|
| GET /api/me | 로그인 정보 |
| GET /api/apps | 업무 앱 목록 |
| POST /api/access | 접근 판정 |
| GET /api/events | 보안 기록 |
| GET /api/devices | 등록 기기 |
| GET /api/sessions | 현재 세션 |
| GET /api/diagnostics | 진단 정보 |
| POST /api/ai/check | AI 연결 점검 |
| POST /api/ai/explain | 사건 설명 |
| POST /api/actions/prepare | 조치 준비 |
| POST /api/actions/execute | 조치 집행 요청 |
| POST /api/actions/result | 원천 결과 재조회 |
| GET /api/vulnerabilities | 패키지 조회 |
| GET /api/pc/status | 로컬 PC 상태 |

성공 응답은 ok, data, meta를 사용한다.
실패 응답은 ok=false, error, meta를 사용한다.

연결 상태는 connected, demo, disconnected를 구분한다.
접근 판정은 allow, deny, challenge, unknown을 구분한다.

실제 SDP 연결은 src/engine/sdp-host.mjs를 포함한
제공 엔진 연결 기능과 승인된 인증 설정이 필요하다.

## 9. 화면 확인 순서

| 메뉴 | 버튼 또는 영역 | 확인 내용 |
|---|---|---|
| 보호 현황 | 사용자·기기·세션 | 로그인 및 연결 상태 |
| 보호 현황 | 도움정보 불러오기 | 진단 정보 |
| 보호 현황 | 도움정보 복사 | 학생 진단 정보 복사 |
| 보호 현황 | 계정 연결 시작 | 계정 연결 |
| 보호 현황 | 로그인 확인 완료 | 로그인 확인 |
| 보호 현황 | AI 연결 시작 | AI 앱 연결 |
| 보호 현황 | 승인했으며 연결 확인 | 승인 상태 |
| 보호 현황 | 현재 API 연결 점검 | 모델 목록 확인 |
| 보호 현황 | 설치 패키지 조회 | 취약점 조회 상태 |
| 보호 현황 | 패키지 조회 취소 | 요청 취소 |
| 업무 앱 | 접근 판정 영역 | 허용·거부·추가 확인 |
| 보안 기록 | 다시 불러오기 | 기록 갱신 |
| 보안 기록 | 사건 상세 | 근거 및 규칙 |
| 보안 기록 | 원천 결과만 재조회 | 조치 결과 확인 |

실제 계정 승인 및 AI 요청은 사용자가 직접 수행한다.
재현 검사에서 실제 보안 조치를 집행하지 않는다.

## 10. 장애 확인 및 복구

| 오류 또는 상황 | 확인 및 복구 방법 |
|---|---|
| Node.js 버전 불일치 | node --version 확인 후 Node.js 24 경로 적용 |
| 포트 사용 중 | 다른 프로그램을 유지하고 다른 포트 지정 |
| 서버 시작 실패 | 실행 폴더, Node.js 버전, 실행 창 오류 확인 |
| ENGINE_NOT_CONNECTED | 기존 서버 및 연결 어댑터 확인 |
| NATIVE_HOST_DISABLED | npm start 대신 start-alekov.ps1 사용 |
| 실행 도구에서도 연결 불가 | 시작 틀 0.2.21 및 제공 업데이트 안내 확인 |
| WB_CLCO_AUTH_REQUIRED | 로그인 및 승인 상태 확인 |
| WB_CLCO_ACCESS_BLOCKED | 담당자에게 앱 권한 확인 |
| ON_AI_MODEL_LIST_EMPTY | 모델 목록 점검 결과 확인 |
| TIMEOUT | 성공으로 처리하지 않고 수동 재조회 |
| NETWORK_ERROR | 네트워크 확인 후 수동 재시도 |
| CANCELLED | 취소된 요청을 성공으로 표시하지 않음 |
| ACTION_CONFIRMATION_EXPIRED | 조치 준비부터 다시 확인 |
| ACTION_RESULT_UNVERIFIED | 원천 결과만 재조회, 중복 집행 금지 |
| PROJECT_NOT_CONFIGURED | 운영자의 조회 대상 설정 필요 |
| CONTRACT_MISMATCH | 응답 계약 확인, 확인 불가 상태 유지 |

오류 해결을 위해 인증이나 권한 검증을 우회하지 않는다.

## 11. 검증 기록

### 11.1 이전 단계 모의 테스트

| 단계 | 결과 |
|---|---|
| 14 | 8/8 PASS |
| 15 | 14/14 PASS |
| 16 | 20/20 PASS |
| 17 | 31/31 PASS, 최종 문구 수정 전 검사 |
| 18 | 29/29 PASS |
| 19 | 34/34 PASS |
| 20 | 30/30 PASS |

모의 테스트는 학생 화면 구현 검사이며
실제 회사 서버 또는 공식 채점 서버의 실행 결과가 아니다.

### 11.2 실제 환경 및 화면 확인

| 항목 | 결과 |
|---|---|
| Node.js 24.19.0 | 버전 및 이전 실행 확인 |
| 시작 틀 0.2.21 | package.json 확인 |
| 브라우저 포트 5190 | 이전 접속 확인 |
| 예제 사용자 및 접근 판정 | 이전 화면 확인 |
| 예제 보안 기록 상세 | 이전 화면 확인 |
| 기본 실행 연결 없음 | 실제 화면 확인 |
| AI 앱 연결 | 이전 실제 연결 확인 |
| AI 모델 목록 | 이전 실제 점검에서 1개 확인 |
| OSV 프로젝트 미설정 | 실제 화면 확인 |
| OSV 조회 시각 | 제공·학생 화면 일치 확인 |
| 20단계 공식 판정 | 포털 통과 표시 확인 |
| 21단계 새 PowerShell 재현 | PASS: 5191 포트 실행 및 브라우저 확인 |

### 11.3 미확인 및 지원 범위

- 실제 회사 SDP 및 XDR 연결은 미확인이다.
- 실제 AI 사건 설명 생성은 미확인이다.
- 실제 보안 조치 집행 및 효과는 미확인이다.
- 실제 OSV 조회 및 설치 버전 대조는 미확인이다.
- 현재 프로젝트에는 package-lock.json이 없다.
- 취소 후 지연 응답 차단의 실제 실행은 미확인이다.
- 실제 브라우저 진단 복사 및 전체 키보드 조작은 미확인이다.
- Node.js 22와 23의 실제 실행은 미확인이다.
- Node.js 26은 실행 도구 지원 범위 밖이다.
- Windows 외 운영체제는 미검증이다.
- 설치형 앱과 수료용 독립 실행 도구는 미검증이다.
- 상용 보안 제품 수준의 운영 적합성은 미검증이다.

## 12. 보안 및 제출

비밀번호, 토큰, API 키, 개인 인증서 및 비밀 설정값은
문서와 Git 커밋, 화면 캡처에 포함하지 않는다.

.env.example은 비밀 없는 설정 견본이다.

21단계는 신규 학생 문서만 작성하며 기존 학생 코드,
제공 서버, 인증 설정 및 Git 기록을 변경하지 않는다.

제출 시 저장소 주소와 해당 단계의 40자리 커밋을 사용한다.

공식 AI 판정은 제출 커밋의 원문 검토이며
실제 실행 검증과 구분한다.

## 13. 참고 원문

- README.md
- package.json
- docs/IMPLEMENTATION_CONTRACT.md
- docs/STUDENT_LAUNCH_GUIDE.md
- docs/CONNECTION_TROUBLESHOOT.md
- docs/AI_SETUP_GUIDE.md
- docs/SDP_HOST_CONNECTION.md
- tools/start-alekov.ps1
- public/index.html
- public/app.js
- src/server.mjs
- src/engine.mjs
- student/extension.mjs


## 14. 21단계 최종 재현 결과

- 검증일: 2026-12-21
- Node.js: v24.19.0
- npm: 11.17.0
- npm run check: PASS
- 실행 도구 시작: PASS
- 브라우저 주소: http://127.0.0.1:5191/
- 서버 응답 및 학생 화면 표시: PASS
- ENGINE_NOT_CONNECTED 오류 표시: PASS
- 수동 재시도 안내: PASS
- 계정 연결 확인: 완료
- AI 앱 승인: 기존 승인 기한 만료
- 실제 SDP 및 XDR 연결: 미연결

기존 포트와의 충돌을 피하기 위해 실행 명령의
-Port 값을 5191로 변경하여 재현했다.

실제 AI 요청 및 보안 조치는 실행하지 않았다.
이번 검증은 실행 설명서의 재현성을 확인한 것이다.
