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
    renderEvents({ status, mode, data, error }) {
      const root = document.createElement('section');

      function add(parent, tag, text) {
        const node = document.createElement(tag);
        node.textContent = text;
        parent.appendChild(node);
        return node;
      }

      add(root, 'h3', '본인 접속 기록 및 XDR 경보');
      add(root, 'p',
        '조회 범위: 본인의 최근 기록 최대 40건. ' +
        '전체 직원 기록이나 실시간 위협 탐지 결과가 아닙니다. ' +
        'XDR 경보는 서버에 저장된 기록입니다.');

      if (mode === 'demo') {
        add(root, 'p', '예제 자료');
      } else if (mode === 'disconnected') {
        add(root, 'p', '연결 없음');
      } else if (mode === 'unknown') {
        add(root, 'p', '연결 상태 확인 불가');
      }

      if (status === 'loading') {
        add(root, 'p', '기록을 불러오는 중');
        return root;
      }

      if (status === 'error') {
        if (error?.code === 'CONTRACT_MISMATCH') {
          add(root, 'p', '확인 불가(CONTRACT_MISMATCH)');
        }
        add(root, 'p',
          '기록을 불러오지 못했습니다: ' +
          (error?.message ?? '오류 상세 확인 불가'));
        return root;
      }

      if (status !== 'ok' || !Array.isArray(data)) {
        add(root, 'p', '기록 확인 불가');
        return root;
      }

      if (data.length === 0) {
        add(root, 'p', '표시할 기록이 없습니다');
        return root;
      }

      const events = [...data].sort(
        (a, b) => Date.parse(b.at) - Date.parse(a.at)
      );

      const kinds = {
        access: '접속 기록',
        xdr: 'XDR 경보'
      };

      const accessLabels = {
        allowed: '접속 허용',
        denied: '접속 거부',
        unknown: '확인 불가'
      };

      const filters = document.createElement('div');
      root.appendChild(filters);

      function makeFilter(name, values, labels = {}) {
        const label = document.createElement('label');
        add(label, 'span', name + ' ');

        const select = document.createElement('select');
        select.setAttribute('aria-label', name);

        const all = add(select, 'option', '전체');
        all.value = 'all';

        for (const value of new Set(values)) {
          if (value == null || value === '') continue;

          const option = add(select, 'option',
            Object.hasOwn(labels, value) ?
              labels[value] + '(' + value + ')' : value);

          option.value = value;
        }

        select.value = 'all';
        label.appendChild(select);
        filters.appendChild(label);
        return select;
      }

      const kindFilter = makeFilter(
        '기록 종류', events.map(e => e.kind), kinds
      );

      const appFilter = makeFilter(
        '업무 앱', events.map(e => e.appId)
      );

      const accessFilter = makeFilter(
        '접속 상태', events.map(e => e.state.access), accessLabels
      );

      const count = add(root, 'p', '');
      count.setAttribute('aria-live', 'polite');

      const list = document.createElement('ul');
      root.appendChild(list);

      const detail = document.createElement('div');
      detail.setAttribute('aria-live', 'polite');
      root.appendChild(detail);

      const sessionLabels = {
        active: '활성',
        expired: '만료',
        revoked: '철회됨',
        unknown: '확인 불가'
      };

      const deviceLabels = {
        compliant: '보안 기준 충족',
        noncompliant: '보안 기준 미충족',
        unknown: '확인 불가'
      };

      function stateText(labels, value) {
        const raw = value ?? 'unknown';
        const label = Object.hasOwn(labels, raw)
          ? labels[raw] : '확인 불가';
        return label + '(' + raw + ')';
      }

      function renderEntries(parent, title, entries) {
        add(parent, 'h4', title);

        if (entries.length === 0) {
          add(parent, 'p', '없음');
          return;
        }

        const items = document.createElement('ul');
        parent.appendChild(items);

        for (const entry of entries) {
          add(items, 'li', entry.id + ': ' + entry.text);
        }
      }

      function renderDetail(event) {
        detail.replaceChildren();

        const box = document.createElement('section');
        box.setAttribute('data-student-event-detail', event.id);
        detail.appendChild(box);

        add(box, 'h3', '기록 상세');
        add(box, 'p', '기록 ID: ' + event.id);
        add(box, 'p', '업무 앱: ' +
          (event.appId || '앱 확인 불가'));

        renderEntries(box, '근거', event.evidence);
        renderEntries(box, '규칙', event.rules);

        add(box, 'h4', '접속 상태');
        add(box, 'p', stateText(
          accessLabels, event.state.access));

        add(box, 'h4', '세션 상태');
        add(box, 'p', stateText(
          sessionLabels, event.state.session));

        add(box, 'h4', '기기 상태');
        add(box, 'p', stateText(
          deviceLabels, event.state.device));

        if (Array.isArray(event.supportedActions) &&
            event.supportedActions.length > 0) {

          add(box, 'h4', '미지원 조치');

          add(box, 'p',
            '조치 실행 연결은 준비 중입니다. 아직 지원하지 않는 조치입니다.');

          for (const action of event.supportedActions) {
            const button = add(
              box, 'button', action + ' 미지원'
            );

            button.type = 'button';
            button.disabled = true;
          }
        }
      }

      function renderList() {
        detail.replaceChildren();
        list.replaceChildren();

        const filtered = events.filter(event =>
          (kindFilter.value === 'all' ||
            event.kind === kindFilter.value) &&
          (appFilter.value === 'all' ||
            event.appId === appFilter.value) &&
          (accessFilter.value === 'all' ||
            event.state.access === accessFilter.value)
        );

        count.textContent =
          '표시 기록: ' + filtered.length +
          '건 / 받은 기록: ' + events.length + '건';

        if (filtered.length === 0) {
          add(list, 'li', '필터 조건에 해당하는 기록이 없습니다');
          return;
        }

        for (const event of filtered) {
          const row = document.createElement('li');

          row.setAttribute('data-student-event-id', event.id);

          add(row, 'p', '기록 ID: ' + event.id);
          add(row, 'p', '시각: ' + event.at);
          add(row, 'p', '종류: ' +
            (kinds[event.kind] ?? '확인 불가') +
            '(' + event.kind + ')');
          add(row, 'p', '업무 앱: ' +
            (event.appId || '앱 확인 불가'));
          add(row, 'p', '요약: ' + event.summary);

          const button = add(row, 'button',
            event.id + ' 상세');

          button.type = 'button';
          button.addEventListener('click', () => {
            renderDetail(event);
          });

          list.appendChild(row);
        }
      }

      for (const filter of [kindFilter, appFilter, accessFilter]) {
        filter.addEventListener('change', renderList);
      }

      renderList();
      return root;
    },
    renderStatus({ devices, sessions, notifications, diagnostics, mode }) {
      const root = document.createElement('section');

      function add(parent, tag, text) {
        const node = document.createElement(tag);
        node.textContent = text;
        parent.appendChild(node);
        return node;
      }

      function valueOf(value) {
        return value ?? '확인 불가';
      }

      const modeLabels = {
        connected: '연결됨',
        demo: '예제 자료 - 실제 연결 아님',
        disconnected: '연결 없음',
        unknown: '연결 상태 확인 불가'
      };

      const deviceLabels = {
        compliant: '보안 기준 충족',
        noncompliant: '보안 기준 미충족',
        unknown: '확인 불가'
      };

      const sessionLabels = {
        active: '활성',
        expired: '만료',
        revoked: '철회됨',
        unknown: '확인 불가'
      };

      function stateText(labels, value) {
        const raw = value ?? 'unknown';
        const label = Object.hasOwn(labels, raw)
          ? labels[raw] : '확인 불가';

        return label + '(' + raw + ')';
      }

      function retryNotice(box) {
        add(box, 'p',
          '다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요.');
      }

      function showError(box, title, error) {
        add(box, 'p',
          title + ' 조회 실패: ' +
          valueOf(error?.message));

        add(box, 'p',
          '오류 코드: ' + valueOf(error?.code));

        if (['TIMEOUT', 'REQUEST_TIMEOUT', 'ENGINE_TIMEOUT']
          .includes(error?.code)) {
          add(box, 'p', '서버 응답 시간 초과');
        }

        if (error?.code === 'CONTRACT_MISMATCH') {
          add(box, 'p', '응답 형식 확인 불가');
        }

        retryNotice(box);
      }

      function resourceSection(title, resource, renderData) {
        const box = document.createElement('section');
        root.appendChild(box);

        add(box, 'h3', title);

        if (resource?.mode &&
            Object.hasOwn(modeLabels, resource.mode)) {
          add(box, 'p', modeLabels[resource.mode]);
        }

        switch (resource?.status) {
          case 'loading':
            add(box, 'p', title + ' 불러오는 중');
            break;

          case 'error':
            showError(box, title, resource.error);
            break;

          case 'ok':
            renderData(box, resource.data);
            break;

          case 'idle':
            add(box, 'p', title + ' 조회 전');
            break;

          default:
            add(box, 'p', title + ' 확인 불가');
        }

        return box;
      }

      add(root, 'h3', '보안 상태 및 연결 점검');

      add(root, 'p',
        Object.hasOwn(modeLabels, mode)
          ? modeLabels[mode]
          : '연결 상태 확인 불가');

      resourceSection('등록 기기', devices, (box, data) => {
        add(box, 'p',
          '조회 범위: 본인 명의로 등록되고 회수되지 않은 기기 최대 100개.');

        if (!Array.isArray(data)) {
          add(box, 'p', '기기 목록 확인 불가');
          return;
        }

        if (data.length === 0) {
          add(box, 'p', '등록된 기기가 없음');
          return;
        }

        const list = document.createElement('ul');
        box.appendChild(list);

        for (const device of data) {
          add(list, 'li',
            '기기: ' + valueOf(device.label) +
            ' / 상태: ' +
            stateText(deviceLabels, device.status));
        }
      });

      add(root, 'p',
        '세션 조회 범위: 현재 검증된 연결 한 개이며 과거 세션 전체 목록이 아닙니다.');

      resourceSection('현재 세션', sessions, (box, data) => {
        if (!Array.isArray(data)) {
          add(box, 'p', '세션 목록 확인 불가');
          return;
        }

        if (data.length === 0) {
          add(box, 'p', '현재 연결 없음');
          return;
        }

        const list = document.createElement('ul');
        box.appendChild(list);

        for (const session of data) {
          add(list, 'li',
            '세션 ID: ' + valueOf(session.id) +
            ' / 상태: ' +
            stateText(sessionLabels, session.status));
        }
      });

      const notificationBox = document.createElement('section');
      root.appendChild(notificationBox);

      add(notificationBox, 'h3', '알림');

      if (!Array.isArray(notifications)) {
        add(notificationBox, 'p', '알림 확인 불가');
      } else if (notifications.length === 0) {
        add(notificationBox, 'p', '주의할 알림이 없습니다.');
      } else {
        const list = document.createElement('ul');
        notificationBox.appendChild(list);

        for (const notification of notifications) {
          const item = document.createElement('li');
          list.appendChild(item);

          add(item, 'p',
            '자료(resource): ' +
            valueOf(notification.resource));

          add(item, 'p',
            '코드(code): ' +
            valueOf(notification.code));

          add(item, 'p',
            '내용(message): ' +
            valueOf(notification.message));
        }
      }

      let helpText = '';

      const diagnosticBox = resourceSection(
        '진단 정보', diagnostics, (box, data) => {

          if (!data ||
              typeof data !== 'object' ||
              Array.isArray(data) ||
              Object.keys(data).length === 0) {
            add(box, 'p', '표시할 진단 정보가 없습니다.');
            return;
          }

          function safeValue(value) {
            if (typeof value !== 'string' ||
                value.length > 160 ||
                !/^[A-Za-z0-9._:+ -]+$/.test(value)) {
              return '확인 불가';
            }

            if (/(password|passwd|secret|token|api.?key|authorization|bearer|sk-)/i.test(value)) {
              return '확인 불가';
            }

            return value;
          }

          const fields = [
            ['requestId', safeValue(data.requestId)],
            ['component', safeValue(data.component)],
            ['version', safeValue(data.version)],
            ['checkedAt', safeValue(data.checkedAt)],
            ['engine.mode', safeValue(data.engine?.mode)],
            ['engine.code', safeValue(data.engine?.code)]
          ];

          for (const [key, value] of fields) {
            add(box, 'p', key + ': ' + value);
          }

          helpText = fields.map(
            ([key, value]) => key + ': ' + value
          ).join('\n');
        }
      );

      add(diagnosticBox, 'p',
        '담당자에게 도움을 요청할 때 사용하는 진단 정보입니다.');

      const copyButton = add(
        diagnosticBox, 'button', '도움정보 복사'
      );

      copyButton.type = 'button';
      copyButton.disabled = !helpText;

      const copyStatus = add(diagnosticBox, 'p', '');
      copyStatus.setAttribute('aria-live', 'polite');

      copyButton.addEventListener('click', async () => {
        if (!helpText) return;

        try {
          await navigator.clipboard.writeText(helpText);

          copyStatus.textContent =
            '도움정보를 클립보드에 복사했습니다.';
        } catch {
          copyStatus.textContent =
            '복사 실패: 표시된 진단 정보를 직접 선택하여 Ctrl+C로 복사하세요.';
        }
      });

      return root;
    },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
