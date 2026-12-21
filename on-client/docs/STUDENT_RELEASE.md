# 케셰브 학생 구현 최종 인수인계 보고서

## 1. 제품 및 릴리스 정보

- 제품: 케셰브 ZTNA & XDR 보안 Agent
- 제공 시작 틀: alekov-client-starter 0.2.21
- 학생 릴리스: T22 교육과정 제출 후보
- 작성일: 2026-12-21
- 저장소: https://github.com/dbtjzzang8/alekov-security-agent
- 재현 기준 커밋: bc4599285264e715a5361d7d894f9cbddc7143bf
- 학생 구현: on-client/student/extension.mjs
- 실행 안내: on-client/docs/STUDENT_RUNBOOK.md
- 인수인계: on-client/docs/STUDENT_RELEASE.md

본 릴리스는 교육과정 학생 구현 결과이며 운영 인증,
상용 제품 출시 또는 정식 v1.0 선언이 아니다.

최종 제출 커밋은 본 문서 추가 후 생성한다.
문서가 자기 자신의 커밋 해시를 포함할 수 없으므로
최종 제출 해시는 git rev-parse HEAD로 확인하고
별도 재현 기록 및 제출란에 기록한다.

## 2. 제품 구성 및 책임 범위

브라우저
  |
  +-- 제공 공통 UI: public/app.js
  |
  +-- 학생 표시 기능: student/extension.mjs
  |
로컬 서버: src/server.mjs
  |
  +-- 기존 보안 엔진: src/engine.mjs
  |     +-- SDP 연결 및 XDR 기록
  |
  +-- AI 연결: src/ai/
  |
  +-- 보안 조치: src/actions/
  |
  +-- 패키지 조회: src/vulnerabilities/

학생 구현은 전달받은 상태와 결과를 안전하게 표시한다.
서버 인증, 정책 판정, 권한 확인, AI 연결,
조치 실행 및 원천 결과 확인은 제공 코드의 책임이다.

학생 코드에서 직접 네트워크 요청이나 보안 조치를
추가 실행하지 않는다.

## 3. 지원 환경 및 실제 검증 환경

- Windows NT 10.0.26200.0
- Windows PowerShell 5.1.26100.10248
- Node.js 24.19.0
- npm 11.17.0
- Git 2.56.1.windows.2
- 브라우저: Chrome
- 서버 바인딩: 127.0.0.1
- 기본 포트: 5189
- 독립 재현 포트: 5192

package.json에는 외부 npm 의존성이 선언되지 않았다.
복제본에는 package-lock.json과 node_modules가 없었다.
따라서 이번 재현에서는 npm install을 실행하지 않았다.

제공 실행기는 Node.js 22~24 계열을 허용하지만
이번 검증에서 사용한 버전은 24.19.0이다.
다른 운영체제와 런타임은 검증하지 않았다.

## 4. 독립 환경 설치 및 실행

새 PowerShell에서 다음 절차를 수행한다.
기존 작업 폴더와 다른 비어 있는 경로를 사용한다.

    $dest = Join-Path $env:USERPROFILE "Documents\Keshev-Reproduction"
    git clone https://github.com/dbtjzzang8/alekov-security-agent.git $dest
    Set-Location $dest
    git checkout --detach <제출된 40자리 커밋>
    git rev-parse HEAD
    git status --short
    Set-Location .\on-client
    node --version
    npm --version
    npm run check

Node.js 24.19.0이 PATH에 등록되어 있어야 한다.
설치 경로는 PC마다 다를 수 있으며 특정 절대 경로를
제품 실행 조건으로 강제하지 않는다.

일반 실행:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\tools\start-alekov.ps1" -Port 5192

브라우저 주소:

    http://127.0.0.1:5192/

서버 응답 확인 메시지가 표시되면 브라우저를 연다.
서버 시작 성공은 실제 보안 연결 성공을 뜻하지 않는다.

종료는 실행 창에서 Ctrl+C를 누른다.

    Get-NetTCPConnection -LocalPort 5192 -State Listen -ErrorAction SilentlyContinue

리스닝이 없으면 종료된 상태다.

데모 재실행:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\tools\start-alekov.ps1" -Port 5192 -Demo

    curl.exe -s http://127.0.0.1:5192/api/me

데모 응답에서 mode=demo와 practice-user를 확인한다.
데모는 실제 계정 또는 보안 서버 연결이 아니다.

## 5. 단계별 개발 및 검증 이력

아래는 2026-12-21까지의 단계별 개발 기록이다.
이전 단계의 검증을 최종 커밋 전체의 통과 결과로
합산하거나 대체하지 않는다.

### T13 - 사용자, 기기, 세션

- 함수: renderIdentity
- 커밋: f6f51513ae5c75f1c325e916e5aa19f8b9e7f71e
- 구현: 로그인 정보, 등록 기기, 세션 및 연결 상태 표시
- 검증: 데모 사용자 및 미연결 오류 표시 확인
- 제한: 실제 SDP 계정 정보 조회 미검증

### T14 - 업무 앱 접근 판정

- 함수: renderDecision
- 커밋: c00136bff50046dfe1e8b51290cedfa528734945
- 구현: allow, deny, challenge, unknown 및 오류 구분
- 검증: 모의 검사 8/8, 데모 판정 화면 확인
- 제한: 실제 접근 정책 판정 및 키보드 검증 미완료

### T15 - 보안 기록

- 함수: renderEvents
- 커밋: dff95abc98c70affd925c45509776a8197b6aa4a
- 구현: 최신순 정렬, 필터, 사건 상세, 근거 및 규칙
- 검증: 모의 검사 14/14, 데모 event-01 상세 확인
- 제한: 실제 XDR 기록 및 브라우저 복합 필터 미검증

### T16 - 상태, 알림, 진단 정보

- 함수: renderStatus, renderEvents
- 커밋: a040f36769fdaad7a852aacf2fd785d987541b1f
- 구현: 기기, 세션, 알림, 제한된 도움정보 복사
- 검증: 모의 검사 20/20, 데모 상태 및 알림 확인
- 제한: 실제 브라우저 클립보드와 오류 복구 미검증

### T17 - AI 연결 상태

- 함수: renderAiConnection, renderExplanation
- 커밋: ac613b6141b21208b40e83c44bb3d77ed701b56c
- 구현: AI 연결 점검과 사건 설명 성공 구분
- 검증: 모의 검사 31/31
- 실제 연결 점검: verified, 모델 1개
- 점검 시각: 2026-12-21T07:43:35.146Z
- 제한: 당시 사건 설명은 실행하지 않음
- 최종 문구 변경 후 전체 모의 검사 재실행 기록 없음

### T18 - AI 사건 설명

- 함수: renderExplanation
- 커밋: 7d9540057cffb5a3d044e46b05d1f7f776bc4d70
- 구현: 사건 ID, 근거, 규칙, 현재 상태, 조치 제안 연결
- 검증: 모의 검사 29/29, 제공 코드의 응답 세대 관리 검토
- 제한: 실제 AI 설명 및 지연 응답 실환경 시험 미실행

### T19 - 조치 준비 및 결과

- 함수: renderAction
- 커밋: d9d8cbedee55e1c26309cc32b092d25349cf42bf
- 구현: 준비, 집행 중, 접수, 효과 확인, 실패, 불명 구분
- 검증: 모의 검사 34/34, 제공 조치 계약 검토
- 제한: 실제 조치 집행 및 원천 효과 확인 미실행
- ACK는 조치 성공이 아니며 화면 취소는 롤백이 아니다.

### T20 - 설치 패키지 및 취약점

- 함수: renderVulnerabilities
- 커밋: fe578949aa1da406c5dfaf0d05974304a0dfe038
- 구현: 정확한 버전, 조회 상태, 취약점 식별자 표시
- 검증: 모의 검사 30/30, PROJECT_NOT_CONFIGURED 표시
- 실제 화면 확인: 2026-12-21T08:24:32.745Z
- 교육과정 20단계 통과 확인
- 제한: 실제 OSV 조회 및 설치 패키지 대조 미검증
- 취약점 미발견은 안전 보장이 아니다.

### T21 - 실행 및 장애 복구 문서

- 파일: docs/STUDENT_RUNBOOK.md
- 최초 커밋: abe74db53a2c215023041dcc2098a44443b58e9f
- 보완 커밋: bc4599285264e715a5361d7d894f9cbddc7143bf
- 구현: 실행 환경, 구조, API, 오류 진단 및 복구 안내
- 검증: 신규 PowerShell에서 실행 및 미연결 화면 확인
- 최초 평가: 5/6 통과, 장애 안내 항목 보완
- 보완: 제공 연결 및 AI 설정 문서에 맞춰 장애 안내 수정
- 제한: 보완 후 공식 평가 결과는 본 기록에서 확인하지 못함

단계별 정확한 Git 기록은 다음 명령으로 확인한다.

    git log --format="%H %aI %s"

모의 검사는 개발 당시 실행 기록이며 최종 복제본에서
전체 검사를 다시 실행했다는 의미가 아니다.
모의 검사 원본 로그 전체는 저장소에 포함되지 않았다.

## 6. T22 독립 재현 실제 결과

기준 커밋:
bc4599285264e715a5361d7d894f9cbddc7143bf

복제 폴더:
C:\Users\Administrator\Documents\ALEPH-T22-Reproduction-20261221-175021

이 경로는 실제 검증 증적이며 실행 필수 경로가 아니다.

| 검증 항목 | 시각(KST) | 결과 및 근거 |
|---|---|---|
| GitHub 독립 복제 | 17:50:22 | 커밋 일치, 추적 파일 77개, 깨끗한 작업 트리 |
| 런타임 확인 | 17:50:39 | Node 24.19.0, npm 11.17.0 |
| 문법 검사 | 17:50:39 | npm run check 통과 |
| 학생 함수 확인 | 17:50:39 | 학생 표시 함수 8개 확인 |
| 일반 실행 | 17:52:12 | 5192 주소의 보호 현황 화면 확인 |
| 미연결 처리 | 17:52:12 | 사용자, 기기, 세션 연결 실패 표시 |
| 종료 | 2026-12-21 | 5192 포트 리스닝 해제 확인 |
| 데모 재실행 | 17:55:27 | API ok=true, mode=demo |
| 데모 사용자 | 17:55:27 | practice-user |
| 데모 기기 | 17:55:27 | practice-pc, unknown |
| 데모 세션 | 17:55:27 | practice-session, active |
| 프로세스 확인 | 2026-12-21 | PID 19628, 복제본 server.mjs, --demo |

학생 소스 SHA256:
30797C1588D33407B189092B744FC1F4F5C7B78EB67993F1A83A2DB093E105E7

실행 안내 문서 SHA256:
08DABCC9D6180A2DF2D8FDF7F9230756A47D2080ED7C5C7221B7559B823A6E39

증적 종류: 사용자 PowerShell 실행 출력,
브라우저 캡처, HTTP API 응답, 프로세스 명령행.

5192 일반 실행 화면은 주소창을 포함하여 확인했다.
데모는 5192 API 응답과 프로세스 경로로 확인했다.
5189 주소가 표시된 기존 데모 캡처는 독립 복제본의
기능 검증 증거로 사용하지 않는다.

## 7. 백업 및 복구

백업 대상은 학생 소스, 제공 소스, 실행 문서,
Git 커밋 기록 및 검증 증적이다.

소스 백업 예시:

    git bundle create Keshev-source.bundle --all
    git bundle verify Keshev-source.bundle

백업 파일은 프로젝트 외부의 안전한 위치에 보관한다.

복구 예시:

    git clone Keshev-source.bundle Keshev-Restored
    Set-Location Keshev-Restored
    git checkout --detach <보존된 커밋>
    git rev-parse HEAD
    Set-Location .\on-client
    npm run check

GitHub에서도 동일 커밋을 다시 복제할 수 있다.

Git 백업은 미추적 파일, 브라우저 상태,
서버 원천 데이터, 외부 계정, 인증서, 토큰,
로컬 인증 저장소를 자동으로 복구하지 않는다.

비밀정보는 소스 저장소에 포함하지 않는다.
새 PC의 인증과 외부 연결은 승인된 절차에 따라
사용자 및 운영 담당자가 별도로 구성한다.

이번 독립 GitHub 복제는 소스 복구 가능성의 증거다.
git bundle 생성 및 복원은 안내 절차이며 미실행이다.
외부 서비스 데이터의 백업 및 복구도 미검증이다.

## 8. 장애 대응

- 서버가 열리지 않음: Node 버전, 실행 경로, 포트 확인
- 포트 충돌: 다른 포트 지정, 기존 프로세스 강제 종료 금지
- 보안 서버 미연결: 연결 어댑터와 운영자 설정 확인
- AI 승인 실패: 계정 연결과 AI 앱 연결을 구분
- 시간 초과: 자동 재전송하지 않고 상태 및 오류 확인
- 조치 결과 불명: 원천 결과만 재조회
- 패키지 조회 미설정: 프로젝트 연결 설정 확인
- 진단 정보: 허용된 도움정보만 확인 후 복사

세부 오류 코드 및 버튼별 복구 절차는
STUDENT_RUNBOOK.md를 참조한다.

## 9. 알려진 제한 및 미검증 항목

1. 실제 SDP/XDR 연결은 이번 독립 재현에서 미검증이다.
2. 실제 AI 사건 설명과 유료 요청은 실행하지 않았다.
3. 실제 보안 조치 집행 및 효과 확인은 실행하지 않았다.
4. 실제 OSV 조회와 설치 패키지 대조는 미검증이다.
5. API meta.starterVersion은 0.1.0으로 응답했으나
   package.json의 버전은 0.2.21이다.
   제공 코드의 버전 표기를 임의 변경하지 않았다.
6. 장시간 운영, 부하, 타 운영체제, 전체 접근성,
   실제 장애 복구 및 보안 침투 시험은 미검증이다.
7. 이번 문서 작성 전 재현은 T21 기준 커밋에서 수행했다.
   최종 제출 커밋의 재현은 문서 커밋 후 별도로 수행한다.

## 10. 최종 제출 및 인수인계 기준

최종 문서 추가 후 기존 학생 코드와 제공 코드가
변경되지 않았는지 Git diff로 확인한다.

최종 커밋을 원격 저장소에 반영한 후
새로운 독립 폴더에서 해당 커밋을 다시 복제한다.

최종 검증 항목:

- 최종 제출 커밋과 복제본 HEAD 일치
- 작업 트리 청결
- 학생 소스 SHA256 일치
- Node 버전 및 문법 검사
- 일반 모드 실행 및 브라우저 표시
- 종료 및 데모 재실행
- 데모 응답과 실제 연결의 구분

최종 실행 증적은 제출 커밋과 함께 별도 기록한다.
검증하지 않은 항목을 PASS로 기록하지 않는다.

AI는 문서 및 코드 작성과 모의 검사 설계를 지원했다.
사용자는 실제 PowerShell 출력과 화면을 확인했다.
공식 교육과정 평가는 별도 평가이며 운영 인증이 아니다.

최종 제출은 사용자가 직접 수행한다.