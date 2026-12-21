// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
export function createStudentView() {
  return {
    renderIdentity({ me, devices, sessions }) {
      const root = document.createElement('div');

      const deviceStatus = {
        compliant: '보안 기준 충족',
        noncompliant: '보안 기준 미충족',
        unknown: '확인 불가'
      };

      const sessionStatus = {
        active: '활성',
        expired: '만료',
        revoked: '철회됨',
        unknown: '확인 불가'
      };

      const modes = {
        demo: '예제 자료',
        disconnected: '연결 없음',
        unknown: '확인 불가'
      };

      function add(parent, tag, value) {
        const node = document.createElement(tag);
        node.textContent = value;
        parent.appendChild(node);
        return node;
      }

      function valueOf(value) {
        return value ?? '확인 불가';
      }

      function deviceText(status) {
        return deviceStatus[status] ?? '확인 불가';
      }

      function sessionText(status) {
        return sessionStatus[status] ?? '확인 불가';
      }

      function section(title, input, renderData) {
        const box = document.createElement('section');
        add(box, 'h3', title);

        if (modes[input?.mode]) {
          add(box, 'p', modes[input.mode]);
        }

        if (input?.status === 'loading') {
          add(box, 'p', '불러오는 중');
        } else if (input?.status === 'error') {
          add(box, 'p',
            '연결 실패: ' + valueOf(input.error?.message));
        } else if (input?.status === 'ok') {
          renderData(box, input.data);
        } else {
          add(box, 'p', '확인 불가');
        }

        root.appendChild(box);
      }

      section('현재 로그인 정보', me, (box, data) => {
        add(box, 'p', '사용자: ' + valueOf(data?.user?.label));
        add(box, 'p', '사용자 ID: ' + valueOf(data?.user?.id));
        add(box, 'p', '현재 기기: ' + valueOf(data?.device?.label));
        add(box, 'p', '기기 ID: ' + valueOf(data?.device?.id));
        add(box, 'p', '기기 보안 상태: ' +
          deviceText(data?.device?.status));
        add(box, 'p', '세션 ID: ' + valueOf(data?.session?.id));
        add(box, 'p', '세션 상태: ' +
          sessionText(data?.session?.status));
      });

      section('등록 기기', devices, (box, data) => {
        if (!Array.isArray(data)) {
          add(box, 'p', '확인 불가');
          return;
        }

        if (data.length === 0) {
          add(box, 'p', '등록 기기 없음');
        }

        for (const device of data) {
          add(box, 'p',
            valueOf(device.label) + ' / ID: ' +
            valueOf(device.id) + ' / ' +
            deviceText(device.status));
        }
      });

      section('로그인 세션', sessions, (box, data) => {
        if (!Array.isArray(data)) {
          add(box, 'p', '확인 불가');
          return;
        }

        if (data.length === 0) {
          add(box, 'p', '로그인 세션 없음');
        }

        for (const session of data) {
          add(box, 'p',
            '세션 ID: ' + valueOf(session.id) + ' / ' +
            sessionText(session.status));
        }
      });

      return root;
    },
    renderDecision({ status, mode, data, error, appId }) {
      const root = document.createElement('section');

      function add(tag, text) {
        const node = document.createElement(tag);
        node.textContent = text;
        root.appendChild(node);
      }

      function valueOf(value) {
        return value ?? '확인 불가';
      }

      add('h3', '업무 앱 접근 판정');

      if (mode === 'demo') {
        add('p', '예제 자료');
      } else if (mode === 'disconnected') {
        add('p', '연결 없음');
      } else if (mode === 'unknown') {
        add('p', '연결 상태 확인 불가');
      }

      if (status === 'idle') {
        add('p', '앱을 골라 접속을 요청하세요.');
        return root;
      }

      if (status === 'loading') {
        add('p', '업무 앱 ID: ' + valueOf(appId));
        add('p', '판정 확인 중');
        return root;
      }

      if (status === 'error') {
        add('p', '업무 앱 ID: ' + valueOf(appId));
        add('p', '요청 실패: ' + valueOf(error?.message));
        add('p', '접근 거부 판정이 아닙니다.');
        return root;
      }

      if (status !== 'ok' || !data) {
        add('p', '판정 확인 불가(unknown)');
        return root;
      }

      const decisions = {
        allow: '접근 허용(allow)',
        deny: '접근 거부(deny)',
        challenge: '추가 확인 필요(challenge)',
        unknown: '판정 확인 불가(unknown)'
      };

      const code = data.decision;
      const known = Object.hasOwn(decisions, code);

      add('p', '업무 앱 ID: ' + valueOf(data.appId));
      add('p', '판정: ' + (
        known ? decisions[code] : decisions.unknown
      ));

      if (!known) {
        add('p', '원래 판정값: ' + valueOf(code));
      }

      add('p', '판정 이유: ' + valueOf(data.reason));
      add('p', '판정 시각: ' + valueOf(data.checkedAt));

      if (code === 'allow') {
        add('p', '정책상 접근 허용이며 실제 접속 성공을 보장하지 않습니다.');
      } else if (code === 'challenge') {
        add('p', '추가 인증 또는 확인이 필요합니다. 이 앱은 확인 절차를 대신 수행하지 않습니다.');
      }

      return root;
    },
    renderEvents() { return '학생 구현 대기: 본인 접속·XDR 기록을 연결하세요.'; },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
