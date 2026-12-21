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
    renderVulnerabilities({ status, mode, data, error } = {}) {
      const root = document.createElement('section');

      const add = (tag, text) => {
        const node = document.createElement(tag);
        node.textContent = text;
        root.appendChild(node);
        return node;
      };

      add('h3', '설치 패키지 및 OSV 취약점 조회');

      if (mode === 'demo') {
        add('p', '예제 데이터(demo) · 실제 조회 결과 아님');
      }

      if (status === 'idle') {
        add('p', '조회 전(idle)');
        add('p', '설치 패키지 조회를 직접 실행하세요.');
        return root;
      }

      if (status === 'loading') {
        add('p', '조회 중(loading)');
        add('p', '이전 조회 결과는 현재 결과가 아닙니다.');
        return root;
      }

      if (status === 'error') {
        add('p', '조회 실패(error)');

        if (typeof error?.message === 'string') {
          add('p', '오류 메시지: ' + error.message);
        }

        add('p', '조회 실패는 취약점이 없다는 뜻이 아닙니다.');
        add('p', '필요하면 설치 패키지 조회를 직접 다시 실행하세요.');
        return root;
      }

      if (status !== 'ok' || !data) {
        add('p', '조회 응답 확인 불가');
        return root;
      }

      const scanLabels = {
        complete: '모두 조회(complete)',
        partial: '일부 조회 실패(partial)',
        not_checked: '아직 조회하지 않음(not_checked)',
        not_configured: '조회 대상 프로젝트 설정 필요(not_configured)',
        unverifiable: 'lock 파일 확인 불가(unverifiable)'
      };

      add('p', '전체 조회 상태: ' +
        (Object.hasOwn(scanLabels, data.status)
          ? scanLabels[data.status]
          : '확인 불가'));

      switch (data.status) {
        case 'complete':
          add('p', '설정된 조회 범위의 패키지 조회가 완료되었습니다.');
          break;

        case 'partial':
          add('p', '일부 조회에 실패했습니다. 전체 결과를 확인할 수 없습니다.');
          break;

        case 'not_checked':
          add('p', '승인된 공개 조회 대상이 없거나 아직 조회하지 않은 상태입니다.');
          break;

        case 'not_configured':
          add('p', '운영자의 조회 대상 프로젝트 설정이 필요합니다.');
          break;

        case 'unverifiable':
          add('p', 'lock 파일을 확인할 수 없어 설치 버전 대조 결과를 확정할 수 없습니다.');
          break;
      }

      const hasValue = value =>
        (typeof value === 'string' && value.trim().length > 0) ||
        (typeof value === 'number' && Number.isFinite(value));

      const field = (parent, label, value) => {
        if (!hasValue(value)) return;

        const node = document.createElement('p');
        node.textContent = label + ': ' + String(value);
        parent.appendChild(node);
      };

      add('h4', '조회 기준 및 확인 정보');

      add('p', 'package-lock.json과 설치된 node_modules 메타데이터를 대조한 서버 결과입니다.');

      field(root, 'Lock 파일 버전(lockfileVersion)', data.lockfileVersion);
      field(root, 'Lock 파일 해시(lockfileHash)', data.lockfileHash);
      field(root, '전체 확인 시각(checkedAt)', data.checkedAt);

      const packageLabels = {
        known_vulnerabilities: '알려진 취약점 있음(known_vulnerabilities)',
        none_found: '조회 범위에서 알려진 취약점 없음(none_found)',
        unverifiable: '조회 확인 불가(unverifiable)'
      };

      add('h4', '설치 패키지별 조회 결과');

      if (!Array.isArray(data.packages)) {
        add('p', '패키지 목록 확인 불가');
      } else if (data.packages.length === 0) {
        add('p', '표시할 패키지 조회 결과가 없습니다.');
        add('p', '빈 목록은 취약점이 없다는 뜻이 아닙니다.');
      } else {
        const table = document.createElement('table');
        const caption = document.createElement('caption');
        caption.textContent = '설치 패키지 및 OSV 조회 결과';
        table.appendChild(caption);

        const head = document.createElement('thead');
        const header = document.createElement('tr');

        for (const label of [
          '패키지 이름',
          '정확한 설치 버전',
          '조회 상태',
          '조회 출처',
          '확인 시각',
          '취약점 정보'
        ]) {
          const th = document.createElement('th');
          th.setAttribute('scope', 'col');
          th.textContent = label;
          header.appendChild(th);
        }

        head.appendChild(header);
        table.appendChild(head);

        const body = document.createElement('tbody');

        for (const pkg of data.packages) {
          if (!pkg || typeof pkg !== 'object') continue;

          const row = document.createElement('tr');

          const cell = value => {
            const td = document.createElement('td');
            td.textContent = hasValue(value) ? String(value) : '확인 불가';
            row.appendChild(td);
            return td;
          };

          const exactVersion =
            typeof pkg.version === 'string' &&
            /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(pkg.version);

          if (typeof pkg.name === 'string' && pkg.name.trim()) {
            row.setAttribute('data-student-package-name', pkg.name);
          }

          if (exactVersion) {
            row.setAttribute('data-student-package-version', pkg.version);
          }

          cell(pkg.name);

          cell(exactVersion
            ? pkg.version
            : '정확한 설치 버전 확인 불가');

          cell(Object.hasOwn(packageLabels, pkg.status)
            ? packageLabels[pkg.status]
            : '조회 상태 확인 불가');

          cell(pkg.source);
          cell(pkg.checkedAt);

          const vulnerabilityCell = cell('');

          const vulnerabilities = Array.isArray(pkg.vulnerabilities)
            ? pkg.vulnerabilities
            : [];

          if (pkg.status === 'unverifiable') {
            field(
              vulnerabilityCell,
              '조회 결과',
              vulnerabilities.length > 0
                ? '일부 확인·전체 조회 확인 불가'
                : '조회 확인 불가'
            );
          }

          if (vulnerabilities.length > 0) {
            const list = document.createElement('ul');

            for (const vulnerability of vulnerabilities) {
              if (!vulnerability ||
                  typeof vulnerability !== 'object') continue;

              const item = document.createElement('li');

              field(item, '취약점 ID', vulnerability.id);
              field(item, '수정 시각(modified)', vulnerability.modified);

              list.appendChild(item);
            }

            vulnerabilityCell.appendChild(list);

          } else if (pkg.status === 'none_found') {
            field(
              vulnerabilityCell,
              '조회 결과',
              '조회 범위에서 알려진 취약점이 발견되지 않았습니다.'
            );

          } else if (pkg.status === 'known_vulnerabilities') {
            field(
              vulnerabilityCell,
              '조회 결과',
              '알려진 취약점이 있으나 상세 정보는 확인할 수 없습니다.'
            );

          } else if (pkg.status !== 'unverifiable') {
            field(
              vulnerabilityCell,
              '조회 결과',
              '취약점 정보 확인 불가'
            );
          }

          body.appendChild(row);
        }

        table.appendChild(body);
        root.appendChild(table);
      }

      add('p', 'OSV는 알려진 취약점 데이터베이스입니다.');
      add('p', '조회 결과가 없더라도 패키지나 앱 전체의 안전성을 보장하지 않습니다.');

      return root;
    },
    renderAiConnection({ status, mode, data, error, checkedAt, explanationAccepted }) {
      const root = document.createElement('section');
      const add = (tag, text) => {
        const node = document.createElement(tag);
        node.textContent = text;
        root.appendChild(node);
        return node;
      };

      add('h3', 'AI 연결 점검');

      const modes = {
        demo: '예제 데이터(demo) · 실제 연결 아님',
        connected: '연결됨',
        disconnected: '연결 없음',
        unknown: '연결 상태 확인 불가'
      };

      add('p', '기존 보안 연결 상태(mode): ' + (Object.hasOwn(modes, mode) ? modes[mode] : modes.unknown));

      if (status === 'idle') {
        add('p', 'AI 연결 점검 전');
      } else if (status === 'loading') {
        add('p', 'AI 연결 점검 중');
      } else if (status === 'ok') {
        if (data?.transportChecked !== true ||
            !['test', 'verified'].includes(data.audienceAuthorization) ||
            !Number.isInteger(data.modelCount) ||
            data.modelCount < 0) {
          add('p', 'AI 연결 점검 결과 확인 불가');
        } else {
          add('p', data.audienceAuthorization === 'test'
            ? '시험 연결 점검(test)'
            : '앱 권한 확인 후 점검(verified)');

          add('p', '응답 모델 수: ' + data.modelCount);
          add('p', '점검 시각: ' +
            (typeof checkedAt === 'string' &&
             Number.isFinite(Date.parse(checkedAt))
              ? checkedAt : '확인 불가'));

          if (data.audienceAuthorization === 'test') {
            add('p', '시험 연결이며 실제 앱 이용 권한 확인과 다릅니다.');
          }

          add('p', '모델 목록 응답은 사건 설명 실행 결과가 아닙니다.');
        }
      } else if (status === 'error') {
        add('p', 'AI 연결 점검 실패 또는 확인 불가');

        const messages = {
          ON_AI_PROVISIONING_PENDING: '앱 이용 권한 준비 중입니다. 학생의 잘못이 아니며 담당자 확인이 필요합니다.',
          WB_CLCO_AUTH_REQUIRED: '인증 실패: 계정 연결을 다시 확인하세요.',
          WB_CLCO_ACCESS_BLOCKED: '접근 제한: 담당자에게 앱 이용 권한을 확인하세요.',
          WB_CLCO_COHORT_BUDGET_EXHAUSTED: '반의 AI 사용량이 소진됐습니다. 담당자에게 확인하세요.',
          WB_CLCO_LIMIT_REACHED: 'AI 이용 한도에 도달했습니다. 담당자에게 확인하세요.',
          WB_CLCO_SESSION_CLOSED: '현재 AI 이용 시간이 아닙니다. 이용 시간을 확인하세요.',
          WB_CLCO_RATE_LIMITED: '요청 제한: 잠시 뒤 직접 다시 점검하세요.',
          WB_CLCO_TIMEOUT: 'AI 응답 시간 초과',
          REQUEST_TIMEOUT: '서버 응답 시간 초과',
          ENGINE_TIMEOUT: '엔진 응답 시간 초과',
          TIMEOUT: 'AI 응답 시간 초과',
          NETWORK_ERROR: '네트워크 통신 실패',
          WB_CLCO_CANCELLED: '취소됨. 이전 결과는 현재 결과가 아닙니다.',
          CANCELLED: '취소됨. 이전 결과는 현재 결과가 아닙니다.',
          REQUEST_CANCELLED: '취소됨. 이전 결과는 현재 결과가 아닙니다.',
          MODEL_NOT_CONFIGURED: '사용할 모델이 없습니다. 담당자에게 확인하세요.',
          ON_AI_MODEL_LIST_EMPTY: '허용된 AI 모델이 없습니다. 담당자에게 모델 허용 설정을 확인하세요.',
          ON_AI_AUTHORIZATION_CHANGED: 'AI 이용 권한이 변경됐습니다. 담당자에게 확인하세요.',
          NATIVE_HOST_DISABLED: '실행 도구(start-alekov.ps1)로 앱을 시작했는지 확인하세요.',
          SUBJECT_SCOPE_UNVERIFIED: '현재 계정과 프로젝트의 연결을 확인할 수 없습니다.',
          AI_REQUEST_UNVERIFIED: 'AI 연결 또는 응답 확인 불가. 담당자에게 확인하세요.'
        };

        const code = Object.hasOwn(messages, error?.code)
          ? error.code : 'AI_REQUEST_UNVERIFIED';

        add('p', '오류 코드: ' + code);
        add('p', '오류 메시지: ' + messages[code]);

        const safeMessages = new Set(Object.values(messages));

        if (typeof error?.message === 'string' &&
            safeMessages.has(error.message) &&
            error.message !== messages[code]) {
          add('p', error.message);
        }

        add('p', '이전 점검 결과는 현재 결과가 아닙니다.');
      } else {
        add('p', 'AI 연결 점검 상태 확인 불가');
      }

      add('p', '사건 설명은 아직 실행하지 않았습니다.');
      add('p', '다시 점검하려면 현재 API 연결 점검 버튼을 직접 누르세요.');

      return root;
    },
    renderExplanation({ event, explanation, checkedAt }) {
      const root = document.createElement('section');

      const add = (tag, text) => {
        const node = document.createElement(tag);
        node.textContent = text;
        root.appendChild(node);
        return node;
      };

      add('h3', 'AI 사건 설명(참고용)');

      if (explanation?.status !== 'error' && event == null) {
        add('p', '보안 기록에서 기록을 먼저 고르세요.');
        return root;
      }

      if (explanation?.status === 'idle') {
        add('p', '사건 설명은 아직 실행하지 않았습니다.');
      } else if (explanation?.status === 'loading') {
        add('p', '선택한 사건의 AI 설명을 요청하는 중입니다.');
      } else if (explanation?.status === 'ok') {
        if (typeof event?.id !== 'string' ||
            !event.id ||
            typeof explanation.data?.summary !== 'string' ||
            !explanation.data.summary.trim()) {
          add('p', '사건 설명 결과 확인 불가');
          add('p', '기존 보안 기록은 그대로 유지됩니다.');
          return root;
        }

        const data = explanation.data;

        const reject = (reason) => {
          add('p', 'AI 설명 사용 불가: ' + reason);
          add('p', '기존 보안 기록은 그대로 유지됩니다.');
          return root;
        };

        if (!Array.isArray(event.evidence) ||
            event.evidence.length === 0 ||
            !Array.isArray(data.evidenceIds) ||
            data.evidenceIds.length === 0) {
          return reject('근거 부족: 인용할 사건 근거가 없습니다.');
        }

        const evidenceMap = new Map();

        for (const item of event.evidence) {
          if (typeof item?.id !== 'string' ||
              !item.id ||
              typeof item.text !== 'string' ||
              !item.text.trim() ||
              evidenceMap.has(item.id)) {
            return reject('원본 사건 근거 확인 불가');
          }

          evidenceMap.set(item.id, item.text);
        }

        const citedIds = new Set(data.evidenceIds);

        if (citedIds.size !== data.evidenceIds.length) {
          return reject('중복된 근거 ID가 있습니다.');
        }

        if (data.evidenceIds.some(id => !evidenceMap.has(id))) {
          return reject('근거 불일치: 현재 사건에 존재하지 않는 근거 ID가 포함되어 있습니다.');
        }

        if (citedIds.size !== evidenceMap.size) {
          return reject('근거 부족: 현재 사건의 근거가 모두 인용되지 않았습니다.');
        }

        if (data.executed !== false) {
          return reject('조치 실행 여부가 올바르지 않습니다. 이미 실행했다고 응답한 설명은 사용할 수 없습니다.');
        }

        if (data.requiresHumanConfirmation !== true) {
          return reject('사람 확인이 필요한 조치 제안인지 확인할 수 없습니다.');
        }

        if (!Array.isArray(data.proposals) ||
            !Array.isArray(event.supportedActions)) {
          return reject('조치 제안 또는 지원 조치 정보 확인 불가');
        }

        for (const proposal of data.proposals) {
          if (typeof proposal?.action !== 'string' ||
              !event.supportedActions.includes(proposal.action)) {
            return reject('현재 사건에서 지원하지 않는 조치가 포함되어 있습니다.');
          }

          if (typeof proposal.reason !== 'string' ||
              !proposal.reason.trim()) {
            return reject('조치 제안 이유 확인 불가');
          }

          if (!Array.isArray(proposal.evidenceIds) ||
              proposal.evidenceIds.length === 0 ||
              new Set(proposal.evidenceIds).size !== proposal.evidenceIds.length ||
              proposal.evidenceIds.some(id => !evidenceMap.has(id))) {
            return reject('조치 제안의 근거가 현재 사건과 일치하지 않습니다.');
          }
        }

        root.setAttribute('data-student-explanation-event', event.id);

        add('p', '사건 ID: ' + event.id);
        add('h4', 'AI 요약(참고용)');
        add('p', explanation.data.summary);

        add('h4', '인용한 사건 근거');

        const evidenceList = document.createElement('ul');

        for (const id of data.evidenceIds) {
          const item = document.createElement('li');
          item.textContent = id + ' — ' + evidenceMap.get(id);
          evidenceList.appendChild(item);
        }

        root.appendChild(evidenceList);

        add('h4', '현재 사건의 적용 규칙');

        if (!Array.isArray(event.rules)) {
          add('p', '규칙 정보 확인 불가');
        } else if (event.rules.length === 0) {
          add('p', '제공된 규칙 없음');
        } else {
          const ruleList = document.createElement('ul');

          for (const rule of event.rules) {
            const item = document.createElement('li');
            item.textContent =
              typeof rule?.id === 'string' &&
              typeof rule?.text === 'string'
                ? rule.id + ' — ' + rule.text
                : '규칙 정보 확인 불가';

            ruleList.appendChild(item);
          }

          root.appendChild(ruleList);
        }

        add('h4', '확인되지 않은 현재 상태');

        const stateLabels = {
          access: '접속',
          session: '세션',
          device: '기기'
        };

        const unknownList = document.createElement('ul');

        for (const [key, label] of Object.entries(stateLabels)) {
          const value = event.state?.[key];

          if (value === 'unknown' || value == null) {
            const item = document.createElement('li');

            item.textContent = label +
              (value === 'unknown'
                ? ': 확인 불가(unknown)'
                : ': 확인 불가(자료 없음)');

            unknownList.appendChild(item);
          }
        }

        if (unknownList.childElementCount === 0) {
          add('p', '없음');
        } else {
          root.appendChild(unknownList);
        }

        add('p', '확인 불가 상태는 정상 또는 안전을 의미하지 않습니다.');
        add('p', 'AI 설명은 참고용이며 원본 보안 기록과 구분됩니다.');

        if (explanation.mode === 'demo') {
          add('p', '예제 설명(demo) · 실제 AI 호출 결과 아님');
        }

        add('h4', 'AI 조치 제안(미실행)');

        if (data.proposals.length === 0) {
          if (event.supportedActions.length === 0) {
            add('p', '연동 시스템이 지원하는 조치가 없어 제안이 없습니다(정상).');
          } else {
            add('p', 'AI가 현재 사건에 대해 제안한 조치가 없습니다.');
          }
        } else {
          for (const proposal of data.proposals) {
            add('h5', '제안 조치: ' + proposal.action);
            add('p', '제안 이유: ' + proposal.reason);
            add('p', '근거 ID: ' + proposal.evidenceIds.join(', '));
            add('p', '사람 확인이 필요하며 실행되지 않았습니다.');
          }
        }

        add('p', '실행 상태: 미실행(executed: false)');
        add('p', '사람 확인 필요(requiresHumanConfirmation: true)');
        add('p', 'AI 설명과 제안만으로 보안 조치가 실행되지는 않습니다.');
      } else if (explanation?.status === 'error') {
        const messages = {
          ON_AI_PROVISIONING_PENDING: '앱 이용 권한 준비 중입니다. 담당자에게 확인하세요.',
          WB_CLCO_AUTH_REQUIRED: '인증 실패: 계정 연결을 다시 확인하세요.',
          WB_CLCO_ACCESS_BLOCKED: '접근 제한: 담당자에게 확인하세요.',
          WB_CLCO_COHORT_BUDGET_EXHAUSTED: '반의 AI 사용량이 소진됐습니다.',
          WB_CLCO_LIMIT_REACHED: 'AI 이용 한도에 도달했습니다.',
          WB_CLCO_SESSION_CLOSED: '현재 AI 이용 시간이 아닙니다.',
          WB_CLCO_RATE_LIMITED: '요청 제한: 잠시 뒤 직접 다시 요청하세요.',
          WB_CLCO_TIMEOUT: 'AI 응답 시간 초과',
          REQUEST_TIMEOUT: '서버 응답 시간 초과',
          ENGINE_TIMEOUT: '엔진 응답 시간 초과',
          TIMEOUT: 'AI 응답 시간 초과',
          NETWORK_ERROR: '네트워크 통신 실패',
          WB_CLCO_CANCELLED: '사건 설명 요청을 취소했습니다.',
          REQUEST_CANCELLED: '사건 설명 요청을 취소했습니다.',
          CANCELLED: '사건 설명 요청을 취소했습니다.',
          MODEL_NOT_CONFIGURED: '사용할 모델이 없습니다.',
          ON_AI_MODEL_LIST_EMPTY: '허용된 AI 모델이 없습니다.',
          ON_AI_AUTHORIZATION_CHANGED: 'AI 이용 권한이 변경됐습니다.',
          SUBJECT_SCOPE_UNVERIFIED: '현재 계정과 사건의 연결을 확인할 수 없습니다.',
          ON_AI_INVALID_INPUT: '근거 부족 또는 사건 정보 확인 불가: 설명에 필요한 사건 근거와 규칙을 확인할 수 없습니다.',
          ON_AI_INVALID_OUTPUT: 'AI 설명 사용 불가: 응답 형식, 근거 ID 또는 조치 정보가 현재 기록과 일치하지 않습니다.',
          NATIVE_HOST_DISABLED: '앱 실행 도구를 확인하세요.',
          AI_REQUEST_UNVERIFIED: 'AI 설명 결과를 확인할 수 없습니다.'
        };

        const error = explanation.error;
        const code = Object.hasOwn(messages, error?.code)
          ? error.code : 'AI_REQUEST_UNVERIFIED';

        add('p', '사건 설명 실패 또는 확인 불가');
        add('p', '오류 코드: ' + code);
        add('p', '오류 메시지: ' + messages[code]);
        add('p', '기존 보안 기록은 그대로 유지됩니다.');
        add('p', '이전 설명 결과는 현재 결과가 아닙니다.');
        add('p', '다시 요청하려면 사용자가 직접 실행하세요.');
      } else {
        add('p', '사건 설명 상태 확인 불가');
        add('p', '기존 보안 기록은 그대로 유지됩니다.');
      }

      return root;
    },
    renderAction({
      status, event, actionId, target, receipt,
      observation, message, confirmationExpiresAt, error
    } = {}) {
      const root = document.createElement('section');

      const add = (tag, text) => {
        const node = document.createElement(tag);
        node.textContent = text;
        root.appendChild(node);
        return node;
      };

      add('h3', '보안 조치 요청 및 처리 결과');

      const hasValue = value =>
        (typeof value === 'string' && value.trim().length > 0) ||
        (typeof value === 'number' && Number.isFinite(value));

      const mismatched =
        (receipt?.eventId != null &&
          receipt.eventId !== event?.id) ||
        (receipt?.actionId != null &&
          receipt.actionId !== actionId);

      if (mismatched) {
        add('p', '결과 불명(unknown): 현재 사건 또는 조치와 요청 정보가 일치하지 않습니다.');
        add('p', '이 응답을 현재 조치의 효과로 인정하지 않습니다.');
        add('p', '연동 시스템 결과만 재조회하세요.');
        return root;
      }

      const confirmed =
        status === 'succeeded' &&
        receipt?.superseded !== true &&
        observation?.effectApplied === true &&
        typeof observation.observedAt === 'string' &&
        Number.isFinite(Date.parse(observation.observedAt)) &&
        typeof receipt?.receiptId === 'string' &&
        receipt.receiptId.trim().length > 0;

      const field = (label, value) => {
        if (hasValue(value)) {
          add('p', label + ': ' + String(value));
        }
      };

      const labels = {
        idle: '아직 미실행(idle)',
        loading: '조치 준비 또는 결과 조회 중(loading)',
        prepared: '준비됨·미실행(prepared)',
        executing: '서버에 전달 중(executing)',
        pending: '서버 접수·처리 중(pending)',
        succeeded: confirmed
          ? '효과 확인(succeeded)'
          : '결과 불명(unknown)',
        denied: '연동 시스템 거절(denied)',
        failed: '연동 시스템 처리 실패(failed)',
        unknown: '결과 불명(unknown)',
        expired: '확인 기한 지남(expired)',
        error: '요청 처리 안 됨(error)'
      };

      add('p', Object.hasOwn(labels, status)
        ? labels[status]
        : '조치 상태 확인 불가');

      switch (status) {
        case 'idle':
          add('p', 'AI 조치 제안은 실제 집행 결과가 아닙니다.');
          break;

        case 'loading':
          add('p', '현재 결과가 확인되지 않았습니다.');
          break;

        case 'prepared':
          add('p', '사람의 확인이 필요합니다. 아직 집행되지 않았습니다.');
          add('p', '제공 화면에서 대상과 조치를 확인하세요.');
          break;

        case 'executing':
          add('p', '서버에 요청을 전달하고 있습니다. 결과는 아직 확인되지 않았습니다.');
          break;

        case 'pending':
          add('p', '서버가 요청을 접수했습니다(ACK). 실제 효과는 아직 확인되지 않았습니다.');
          break;

        case 'succeeded':
          if (confirmed) {
            add('p', 'effectApplied: true');
          } else {
            add('p', '효과 관측이 확인되지 않았습니다.');
            add('p', '성공 또는 효과 없음으로 판단하지 마세요.');
            add('p', '연동 시스템 결과만 재조회하세요.');
          }
          break;

        case 'denied':
        case 'failed':
          add('p', '연동 시스템의 처리 결과를 확인하세요.');
          break;

        case 'unknown':
          add('p', '성공 또는 효과 없음으로 판단하지 마세요.');
          add('p', '제공 화면의 연동 시스템 결과만 재조회를 이용하세요.');
          break;

        case 'expired':
          add('p', '이번 확인 기한이 만료되었습니다. 다시 준비하세요.');
          break;

        case 'error':
          add('p', '오류 원인을 확인하세요.');
          break;
      }

      if (Array.isArray(event?.supportedActions) &&
          event.supportedActions.length === 0) {
        add('p', '연동 시스템이 지원하는 조치가 없습니다. 조치 준비 버튼이 없는 것이 정상입니다.');
      }

      const actionMessages = {
        ACTION_UNSUPPORTED: '미지원: 현재 원천의 조치 연결·권한을 확인할 수 없습니다.',
        ACTION_DENIED: '거절: 현재 원천 정책이 이 조치를 허용하지 않습니다.',
        ACTION_CONFIRMATION_EXPIRED: '확인 기한 만료: 조치를 다시 준비하고 대상을 확인하세요.',
        ACTION_CONFIRMATION_INVALID: '조치 확인 정보가 유효하지 않습니다. 다시 준비하세요.',
        ACTION_SCOPE_CHANGED: '사용자·프로젝트·세션 또는 원천 권한이 변경됐습니다. 현재 기록에서 다시 준비하세요.',
        ACTION_SCOPE_UNVERIFIED: '현재 사용자와 조치 권한을 확인할 수 없습니다.',
        SUBJECT_SCOPE_UNVERIFIED: '현재 사용자·프로젝트·세션을 확인할 수 없습니다.',
        ACTION_SNAPSHOT_CHANGED: '사건 대상·근거·상태가 변경됐습니다. 현재 사건으로 다시 준비하세요.',
        ACTION_EVENT_UNAVAILABLE: '현재 본인 사건을 확인할 수 없습니다.',
        ACTION_TIMEOUT: '결과 불명(unknown): 이미 전달된 조치의 효과가 없다고 판단하지 마세요. 결과만 직접 재조회하세요.',
        ACTION_STORE_FAILED: '조치 기록 확인 불가. 자동 집행하지 말고 결과만 직접 조회하세요.',
        ACTION_RESULT_UNVERIFIED: '결과 확인 불가: 성공이나 효과 없음으로 판단하지 마세요.'
      };

      if (error || status === 'error') {
        const code = Object.hasOwn(actionMessages, error?.code)
          ? error.code
          : 'ACTION_RESULT_UNVERIFIED';

        add('p', '오류 코드: ' + code);

        const safeMessage =
          error?.message === actionMessages[code]
            ? error.message
            : actionMessages[code];

        add('p', '오류 메시지: ' + safeMessage);
      }

      if (status === 'denied' || status === 'failed') {
        const safeMessages = Object.values(actionMessages);

        if (typeof message === 'string' &&
            safeMessages.includes(message)) {
          add('p', '처리 사유: ' + message);
        } else if (!error) {
          add('p', '처리 사유: 확인 가능한 상세 사유가 없습니다.');
        }
      }

      if (status === 'idle' &&
          message === '조치 화면을 취소했습니다. 이미 전달된 효과는 별도로 확인해야 합니다.') {
        add('p', message);
      }

      add('h4', '현재 사건 및 조치 요청 정보');

      if (typeof event?.id === 'string' && event.id.trim()) {
        root.setAttribute('data-student-action-event', event.id);
        field('사건 ID(event.id)', event.id);
      }

      if (Array.isArray(event?.evidence)) {
        for (const item of event.evidence) {
          field('근거 ID', item?.id);
        }
      }

      field('조치 ID(actionId)', actionId);
      field('실제 대상 ID(target.id)', target?.id);
      field('대상 세대(generation)', target?.generation);

      if (typeof receipt?.requestId === 'string' &&
          receipt.requestId.trim()) {
        root.setAttribute(
          'data-student-action-request',
          receipt.requestId
        );
        field('요청 ID(requestId)', receipt.requestId);
      }

      field('처리 영수증 ID(receiptId)', receipt?.receiptId);
      field('처리 결과 버전(version)', receipt?.version);

      if (receipt?.replayed === true) {
        add('p', '기존 요청의 재전달 응답(replayed: true). 새로운 집행으로 판단하지 않습니다.');
      }

      if (receipt?.superseded === true) {
        add('p', '이전 조회 결과(superseded)는 최신 결과를 대신하지 않습니다.');
      }

      if (status === 'prepared' || status === 'expired') {
        field('사람 확인 기한(confirmationExpiresAt)',
          confirmationExpiresAt);

        if (!hasValue(confirmationExpiresAt)) {
          add('p', '사람 확인 기한 확인 불가');
        }
      }

      if (confirmed) {
        field('효과 관측 시각(observedAt)',
          observation.observedAt);
      }

      add('p', '조치 화면 취소는 이미 전달된 조치 효과를 되돌리지 않습니다.');

      return root;
    },
  };
}
