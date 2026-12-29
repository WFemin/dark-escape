(function () {
  function lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  // ==================== SURVIVOR'S CODEX (GUIDEBOOK DATA) ====================
  const CODEX_DATA = {
    rules: {
      title: '제 1장 · 생존의 법칙',
      pages: [
        [
          {
            ico: '🏃',
            name: '기본 규칙 & FPS 조작',
            tag: '필수 수칙',
            tagClass: 'rule-tag',
            rows: [
              '<strong>시점 & 이동:</strong> 1인칭 FPS 시점으로 진행되며, 마우스로 시점을 360° 직접 회전해 조준 및 방향 전환을 합니다. (설정에서 코너 자동 전환 켜기 가능)',
              '<strong>조작:</strong> <kbd>W A S D</kbd> / <kbd>방향키</kbd> 좌우 이동 · <kbd>Space</kbd> 점프 · <kbd>S / ↓ / C</kbd> 슬라이딩 · <kbd>Shift</kbd> 달리기 · <kbd>좌클릭</kbd> 사격 · <kbd>ESC</kbd> 일시정지'
            ]
          },
          {
            ico: '🗺️',
            name: '구역 & 공허 주의',
            tag: '지형 정보',
            tagClass: 'rule-tag',
            rows: [
              '<strong>다양한 구역:</strong> 대저택·백룸·지옥 구역과 좁은 1·2·3갈래 복도가 무한히 이어집니다. (자세한 내용은 구역 탭 참고)',
              '<strong>노란 화살표:</strong> 갈림길 바닥의 노란 선과 화살표가 안전한 진행 방향을 안내합니다.',
              '<strong>⚠️ 낭떨어지 / 공허:</strong> 화살표가 없는 빈 길이나 좁아지는 통로 옆 바닥이 끝난 절벽으로 들어가면 즉시 <strong>공허에 빠지며</strong> 게임 오버됩니다.'
            ]
          }
        ],
        [
          {
            ico: '❤️',
            name: '체력 & 스태미나',
            tag: '생존 게이지',
            tagClass: 'rule-tag',
            rows: [
              '<strong>체력 (좌측 링):</strong> 피격 시 감소하며 0이 되면 사망합니다. 체력이 38 이하로 떨어지면 심장 박동 소리와 붉은 테두리가 쿵쿵거리며 경고합니다.',
              '<strong>스태미나 (우측 링):</strong> 달리기 시 소모되며 바닥나면 숨을 헐떡이고 일정량 회복 전까지 달릴 수 없습니다.'
            ]
          },
          {
            ico: '🏆',
            name: '점수 & 최고 기록',
            tag: '승부 기록',
            tagClass: 'rule-tag',
            rows: [
              '<strong>점수 계산:</strong> 생존 시간, 달리기, 갈림길 돌파, 아이템 획득, 방해 방어, 장애물 파괴 및 몬스터 처치로 누적됩니다.',
              '<strong>최고 기록:</strong> 우측 상단 현재 시간·점수 아래에 최고 시간과 최고 점수가 반투명으로 표시됩니다.'
            ]
          }
        ]
      ]
    },
    zones: {
      title: '제 2장 · 구역 (맵) 도감',
      pages: [
        [
          {
            ico: '🏚️',
            name: '대저택 (The Mansion)',
            tag: '기본 구역',
            tagClass: 'rule-tag',
            rows: [
              '<strong>분위기:</strong> 어둡고 습한 폐쇄 복도와 붉은 비상등이 깜빡이는 기본 공포 구역입니다.',
              '<strong>지형 특징:</strong> 넓은 직진 복도와 좁은 1·2·3갈래 통로, 그리고 좌·전·우 갈림길이 번갈아 등장합니다.',
              '<strong>주의사항:</strong> 구덩이·돌뿌리·좁은 통로 장애물과 방해 몬스터들이 어둠 속에서 튀어나옵니다.'
            ]
          },
          {
            ico: '🟨',
            name: '백룸 (The Backrooms)',
            tag: '넓은 구역',
            tagClass: 'rule-tag',
            rows: [
              '<strong>분위기:</strong> 누런 벽지와 눅눅한 카펫, 깜빡이는 천장 형광등이 끝없이 이어지는 기괴한 넓은 홀입니다.',
              '<strong>지형 특징:</strong> 시야가 넓지만 중앙 곳곳에 기둥이 배치되어 있어 시점을 돌려 피해야 합니다.',
              '<strong>주의사항:</strong> 다음 구역이 좁아질 때 양옆 붉은 경계선 밖으로 나가면 공허에 빠집니다.'
            ]
          }
        ],
        [
          {
            ico: '🔥',
            name: '지옥 (Hell)',
            tag: '고위험 구역',
            tagClass: '',
            rows: [
              '<strong>분위기:</strong> 검붉은 화산암 벽과 붉은 안개, 용암의 뜨거운 주황빛이 일렁이는 지옥 구역입니다.',
              '<strong>특이점:</strong> <strong>지옥 악마</strong>가 오직 이 구역에서만 출현하며, 바닥·벽·천장에서 다양한 용암 함정이 쏟아집니다.'
            ]
          },
          {
            ico: '🌋',
            name: '지옥의 용암 함정',
            tag: '바주카만 파괴 가능',
            tagClass: '',
            rows: [
              '<strong>함정 종류:</strong> 바닥 용암 웅덩이, 벽에서 흘러 퍼지는 용암, 천장 마그마 주머니 예고 후 떨어지는 용암, 천장→바닥 용암 폭포가 있습니다.',
              '<strong>공략:</strong> 용암 폭포 장애물은 권총으로는 부술 수 없으며 오직 <strong>바주카</strong>로만 파괴할 수 있습니다. 밟으면 최초 피해 후 화염 도트 데미지를 입습니다.'
            ]
          }
        ]
      ]
    },
    monsters: {
      title: '제 3장 · 어둠의 괴물 도감',
      pages: [
        [
          {
            ico: '👹',
            name: '어둠의 추격자 (Chaser)',
            tag: '불사 · 최상위 위협',
            tagClass: '',
            rows: [
              '<strong>특이점:</strong> 총과 바주카로도 죽일 수 없습니다. 오직 <strong>얼음 조각</strong>으로만 잠시 얼릴 수 있으며 시간이 지날수록 점점 빨라집니다.',
              '<strong>무빙 특징:</strong> 플레이어가 지나온 모든 코너를 따라 추격하며, 다가올수록 윙윙거리는 소리가 점점 커집니다.',
              '<strong>방해 스킬:</strong> 시야 방해(어두운 장막+비명), 길 변형(왜곡음+길 축소), 공포의 시선(기력 감소), 그리고 아주 드물게 피해는 없지만 화면을 덮치는 <strong>갑툭튀</strong>를 사용합니다.'
            ]
          },
          {
            ico: '👻',
            name: '스크리머 망령 (Screamer)',
            tag: '방해 몬스터',
            tagClass: '',
            rows: [
              '<strong>능력 & 효과:</strong> 충돌 시 날카로운 비명을 질러 <strong>체력 피해(-15) + 스태미나 대폭 감소(-28) + 뒤로 밀려짐</strong>을 유발합니다.',
              '<strong>특이점:</strong> 공중에 떠 있어서 슬라이딩·점프로 피하기 어렵고 옆으로 피하거나 사격으로 처치해야 합니다.',
              '<strong>무빙 특징:</strong> 한 레인 중앙에 부유하며 위아래로 천천히 흔들립니다.'
            ]
          }
        ],
        [
          {
            ico: '🕷️',
            name: '그림자 크롤러 (Crawler)',
            tag: '방해 몬스터',
            tagClass: '',
            rows: [
              '<strong>능력 & 효과:</strong> 접촉 시 독액으로 <strong>체력 피해(-18) + 3초간 이동 속도 저하</strong> 디버프를 겁니다.',
              '<strong>특이점:</strong> 체구가 낮아 바닥에 붙어 있으므로 <strong>점프</strong>로 뛰어넘거나 총·바주카로 제거할 수 있습니다.',
              '<strong>무빙 특징:</strong> 바닥을 기어다니며 낮은 높이로 빠르게 꿈틀거립니다.'
            ]
          },
          {
            ico: '🎭',
            name: '저주받은 마리오네트 (Stalker)',
            tag: '방해 몬스터',
            tagClass: '',
            rows: [
              '<strong>능력 & 효과:</strong> 부딪히면 <strong>체력 피해(-22)와 함께 1.8초간 시야가 흔들리는 어지럼증</strong>을 일으킵니다.',
              '<strong>특이점:</strong> 키가 크고 섬뜩한 가면을 썼으며, 가만히 있지 않아 총으로 조준할 때 움직임을 예측해야 합니다.',
              '<strong>무빙 특징:</strong> 좌우 레인을 가로지르며 주기적으로 왔다 갔다 왕복 이동합니다.'
            ]
          }
        ],
        [
          {
            ico: '😈',
            name: '지옥 악마 (Hell Demon)',
            tag: '지옥 구역 전용',
            tagClass: '',
            rows: [
              '<strong>등장 조건:</strong> <strong>오직 지옥 구역에서만</strong> 등장하는 강력한 악마입니다.',
              '<strong>능력 & 내구도:</strong> 충돌 시 <strong>지옥불 저주</strong>로 체력 피해(-18), 3초 화염 화상, 스태미나(-20)를 빼앗습니다. 권총 <strong>2발</strong> 또는 바주카 <strong>1발</strong>로 처치 가능합니다.',
              '<strong>무빙 특징:</strong> 날개를 펄럭이며 플레이어가 가까워지면 레인을 따라 빠르게 추적 접근합니다.'
            ]
          },
          {
            ico: '☣️',
            name: '요원 (Hazmat Agent)',
            tag: '백룸 구역 전용',
            tagClass: '',
            rows: [
              '<strong>등장 조건:</strong> 노란 방호복과 방독면을 쓴 채 <strong>오직 백룸 구역에서만</strong> 등장합니다.',
              '<strong>능력 & 효과:</strong> 충돌 시 <strong>독가스</strong>를 퍼뜨려 화면을 녹색으로 물들이며 <strong>콜록콜록 기침, 이동 속도 감속, 지속적인 스태미나 감소</strong>와 아주 미세한 체력 감소를 유발합니다.',
              '<strong>무빙 특징:</strong> 백룸 기둥 사이를 순찰하듯 좌우로 이동하며 길을 가로막습니다.'
            ]
          }
        ]
      ]
    },
    items: {
      title: '제 4장 · 생존 아이템 도감',
      pages: [
        [
          {
            ico: '⚡',
            name: '스태미나 & ❤️ 하트',
            tag: '즉시 회복',
            tagClass: 'item-tag',
            rows: [
              '<strong>스태미나 (초록/노랑 번개):</strong> 고갈된 달리기 게이지를 즉시 +45 회복하고 탈진 상태를 해제합니다.',
              '<strong>하트 (붉은 심장):</strong> 깎인 체력을 즉시 +30 회복합니다.'
            ]
          },
          {
            ico: '⏱️',
            name: '보라색 시계',
            tag: '시간 감속 (6초)',
            tagClass: 'item-tag',
            rows: [
              '<strong>효과:</strong> <strong>나를 제외한 모든 것</strong>(추격 괴물, 방해 몬스터, 방해 빈도)의 속도가 극도로 느려집니다.',
              '<strong>규칙:</strong> 효과는 중첩되지 않으며, 지속 중 다시 먹으면 상단 중앙 원형 게이지가 처음부터 다시 시작됩니다.'
            ]
          }
        ],
        [
          {
            ico: '🛡️',
            name: '파란색 방패 & ❄️ 얼음 조각',
            tag: '완전 방어 / 빙결',
            tagClass: 'item-tag',
            rows: [
              '<strong>파란 방패:</strong> <strong>장애물 충돌, 방해 몬스터 접촉, 괴물 방해 스킬</strong>을 1회 무효화하여 체력 대신 방패가 소모됩니다. (중복 불가)',
              '<strong>하늘색 얼음 조각:</strong> 뒤쫓아오는 괴물만 5.5초간 빙결시켜 거리를 벌립니다. (상단 중앙 원형 게이지 표시)'
            ]
          },
          {
            ico: '🔫',
            name: '총 & 🚀 바주카',
            tag: '충전형 무기',
            tagClass: 'item-tag',
            rows: [
              '<strong>권총:</strong> 여러 개 획득 시 탄약이 누적 장전(+2발)되며 좌클릭으로 장애물/몬스터 1개를 제거합니다. 다 쓰면 버리는 모션을 취합니다.',
              '<strong>바주카:</strong> 초록색 런처 형태(더 낮은 확률)로 등장하며 착탄 반경 내 모든 장애물과 방해 괴물을 폭발로 일괄 제거합니다.'
            ]
          }
        ]
      ]
    }
  };

  class HorrorRunnerGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.engine = new window.Engine3D(this.canvas);
      this.track = new window.TrackManager();
      this.hud = new window.HorrorHUD();
      this.audio = window.HorrorAudio;

      this.lobbyScreen = document.getElementById('lobby-screen');
      this.pauseScreen = document.getElementById('pause-screen');
      this.goScreen = document.getElementById('gameover-screen');
      this.goReason = document.getElementById('gameover-reason');
      this.goTime = document.getElementById('go-time');
      this.goScore = document.getElementById('go-score');
      this.goKills = document.getElementById('go-kills');

      // Guidebook modal elements
      this.guideModal = document.getElementById('guide-modal');
      this.bookTitle = document.getElementById('book-chapter-title');
      this.bookPageNum = document.getElementById('book-page-num');
      this.bookContent = document.getElementById('book-content');
      this.bookDots = document.getElementById('book-dots');
      this.btnPrevPage = document.getElementById('btn-page-prev');
      this.btnNextPage = document.getElementById('btn-page-next');
      this.guideTab = 'rules';
      this.guidePage = 0;

      // Settings modal elements & persisted settings
      this.settingsModal = document.getElementById('settings-modal');
      this.settings = this._loadSettings();
      this.records = this._loadRecords();

      this.mode = 'lobby'; // 'lobby' | 'playing' | 'paused' | 'gameover'
      this.keys = {};
      this.time = 0;
      this.lobbyScroll = 0;
      this.pointerLocked = false;

      this.state = null;
      this.lastFrame = performance.now();

      this._applySettingsToUI();
      this._bindEvents();
      this._renderGuidebook();
      this._loop(this.lastFrame);
    }

    _loadSettings() {
      const defaults = { bgm: true, sfx: true, brightness: 1.25, autoTurn: false };
      try {
        const raw = localStorage.getItem('darkEscapeSettings');
        if (raw) return { ...defaults, ...JSON.parse(raw) };
      } catch (_) {}
      return defaults;
    }

    _saveSettings() {
      try {
        localStorage.setItem('darkEscapeSettings', JSON.stringify(this.settings));
      } catch (_) {}
    }

    _loadRecords() {
      const defaults = { bestTime: 0, bestScore: 0 };
      try {
        const raw = localStorage.getItem('darkEscapeBest');
        if (raw) return { ...defaults, ...JSON.parse(raw) };
      } catch (_) {}
      return defaults;
    }

    _saveRecords() {
      try {
        localStorage.setItem('darkEscapeBest', JSON.stringify(this.records));
      } catch (_) {}
    }

    _applySettingsToUI() {
      const elBgm = document.getElementById('set-bgm');
      const elSfx = document.getElementById('set-sfx');
      const elBri = document.getElementById('set-brightness');
      const elBriVal = document.getElementById('set-brightness-val');
      const elAuto = document.getElementById('set-autoturn');

      elBgm.checked = this.settings.bgm;
      elSfx.checked = this.settings.sfx;
      elBri.value = String(this.settings.brightness);
      elBriVal.textContent = `${Math.round(this.settings.brightness * 100)}%`;
      elAuto.checked = this.settings.autoTurn;

      this.audio.setBgmEnabled(this.settings.bgm);
      this.audio.setSfxEnabled(this.settings.sfx);
    }

    _requestPointerLock() {
      if (this.canvas.requestPointerLock) {
        try {
          const p = this.canvas.requestPointerLock();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
    }

    _exitPointerLock() {
      if (document.pointerLockElement && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (_) {}
      }
    }

    _bindEvents() {
      document.addEventListener('pointerlockchange', () => {
        this.pointerLocked = (document.pointerLockElement === this.canvas);
        if (!this.pointerLocked && this.mode === 'playing') {
          this.pauseGame();
        }
      });

      document.addEventListener('mousemove', (e) => {
        if (this.mode !== 'playing' || !this.pointerLocked || !this.state) return;
        const sens = 0.0023;
        // Full 360° free FPS mouse yaw!
        this.state.playerYaw += e.movementX * sens;
        this.state.aimPitch = Math.max(-0.55, Math.min(0.55, this.state.aimPitch - e.movementY * sens));
      });

      window.addEventListener('keydown', (e) => {
        this.keys[e.code] = true;

        if (e.code === 'Escape') {
          if (!this.guideModal.classList.contains('hidden')) {
            this.guideModal.classList.add('hidden');
            return;
          }
          if (!this.settingsModal.classList.contains('hidden')) {
            this.settingsModal.classList.add('hidden');
            return;
          }
          if (this.mode === 'playing') {
            this.pauseGame();
          } else if (this.mode === 'paused') {
            this.resumeGame();
          } else if (this.mode === 'gameover') {
            this.returnToLobby();
          }
          return;
        }

        if (e.code === 'Enter') {
          if (!this.guideModal.classList.contains('hidden') || !this.settingsModal.classList.contains('hidden')) {
            return;
          }
          if (this.mode === 'lobby' || this.mode === 'gameover') {
            e.preventDefault();
            this.audio.init();
            this.startGame();
            return;
          }
          if (this.mode === 'paused') {
            e.preventDefault();
            this.resumeGame();
            return;
          }
        }

        if (this.mode === 'playing') {
          if (e.code === 'Space') {
            e.preventDefault();
            this._tryJump();
          }
          if (e.code === 'KeyS' || e.code === 'ArrowDown' || e.code === 'KeyC' || e.code === 'ControlLeft') {
            this._trySlide();
          }
          if (e.code === 'KeyQ' || e.code === 'Digit1' || e.code === 'Digit2') {
            this._toggleWeapon();
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      this.canvas.addEventListener('mousedown', (e) => {
        if (this.mode !== 'playing') return;
        this.audio.init();
        if (!this.pointerLocked) {
          this._requestPointerLock();
        }
        if (e.button === 0) {
          this._tryShoot();
        } else if (e.button === 2) {
          this._toggleWeapon();
        }
      });

      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      // Lobby Play
      document.getElementById('btn-play').addEventListener('click', () => {
        this.audio.init();
        this.startGame();
      });

      // Settings modal (Gear button)
      document.getElementById('btn-settings').addEventListener('click', () => {
        this.guideModal.classList.add('hidden');
        this.settingsModal.classList.remove('hidden');
      });
      document.getElementById('btn-settings-close').addEventListener('click', () => {
        this.settingsModal.classList.add('hidden');
      });

      document.getElementById('set-bgm').addEventListener('change', (e) => {
        this.settings.bgm = e.target.checked;
        this.audio.setBgmEnabled(this.settings.bgm);
        this._saveSettings();
      });
      document.getElementById('set-sfx').addEventListener('change', (e) => {
        this.settings.sfx = e.target.checked;
        this.audio.setSfxEnabled(this.settings.sfx);
        this._saveSettings();
      });
      document.getElementById('set-brightness').addEventListener('input', (e) => {
        this.settings.brightness = parseFloat(e.target.value);
        document.getElementById('set-brightness-val').textContent = `${Math.round(this.settings.brightness * 100)}%`;
        this._saveSettings();
      });
      document.getElementById('set-autoturn').addEventListener('change', (e) => {
        this.settings.autoTurn = e.target.checked;
        this._saveSettings();
      });

      // Guidebook modal (?)
      document.getElementById('btn-guide').addEventListener('click', () => {
        this.settingsModal.classList.add('hidden');
        this.guideModal.classList.remove('hidden');
        this._renderGuidebook();
      });
      document.getElementById('btn-guide-close').addEventListener('click', () => {
        this.guideModal.classList.add('hidden');
      });
      document.querySelectorAll('.book-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.guideTab = btn.dataset.tab;
          this.guidePage = 0;
          this._renderGuidebook();
        });
      });
      this.btnPrevPage.addEventListener('click', () => {
        if (this.guidePage > 0) {
          this.guidePage--;
          this._renderGuidebook();
        }
      });
      this.btnNextPage.addEventListener('click', () => {
        const total = CODEX_DATA[this.guideTab].pages.length;
        if (this.guidePage < total - 1) {
          this.guidePage++;
          this._renderGuidebook();
        }
      });

      // Pause buttons
      document.getElementById('btn-resume').addEventListener('click', () => {
        this.resumeGame();
      });
      document.getElementById('btn-pause-retry').addEventListener('click', () => {
        this.audio.init();
        this.startGame();
      });
      document.getElementById('btn-pause-lobby').addEventListener('click', () => {
        this.returnToLobby();
      });

      // Game Over buttons
      document.getElementById('btn-retry').addEventListener('click', () => {
        this.audio.init();
        this.startGame();
      });
      document.getElementById('btn-lobby').addEventListener('click', () => {
        this.returnToLobby();
      });
    }

    _renderGuidebook() {
      const chap = CODEX_DATA[this.guideTab];
      const total = chap.pages.length;
      this.guidePage = Math.max(0, Math.min(total - 1, this.guidePage));

      document.querySelectorAll('.book-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tab === this.guideTab);
      });

      this.bookTitle.textContent = chap.title;
      this.bookPageNum.textContent = `${this.guidePage + 1} / ${total} 페이지`;

      const entries = chap.pages[this.guidePage];
      this.bookContent.innerHTML = entries.map((item) => `
        <div class="codex-card">
          <div class="codex-title">
            <span class="codex-ico">${item.ico}</span>
            <span>${item.name}</span>
            <span class="codex-tag ${item.tagClass}">${item.tag}</span>
          </div>
          ${item.rows.map((r) => `<div class="codex-row">${r}</div>`).join('')}
        </div>
      `).join('');

      this.btnPrevPage.disabled = this.guidePage === 0;
      this.btnNextPage.disabled = this.guidePage >= total - 1;

      this.bookDots.innerHTML = '';
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('div');
        dot.className = 'book-dot' + (i === this.guidePage ? ' active' : '');
        this.bookDots.appendChild(dot);
      }
    }

    pauseGame() {
      if (this.mode !== 'playing') return;
      this.mode = 'paused';
      this.keys = {};
      this.audio.setPaused(true);
      this._exitPointerLock();
      this.pauseScreen.classList.remove('hidden');
    }

    resumeGame() {
      if (this.mode !== 'paused') return;
      this.mode = 'playing';
      this.pauseScreen.classList.add('hidden');
      this.audio.setPaused(false);
      this._requestPointerLock();
    }

    returnToLobby() {
      this.mode = 'lobby';
      this.keys = {};
      this._exitPointerLock();
      this.audio.setPaused(true);
      this.pauseScreen.classList.add('hidden');
      this.goScreen.classList.add('hidden');
      this.lobbyScreen.classList.remove('hidden');
      this.hud.setVisible(false);
    }

    startGame() {
      const rootSeg = this.track.reset();
      const startW = rootSeg.localToWorld(4.0, 0, 0);
      this.state = {
        elapsed: 0,
        score: 0,
        kills: 0,
        bestTime: this.records.bestTime,
        bestScore: this.records.bestScore,

        hp: 100,
        maxHp: 100,
        stamina: 100,
        maxStamina: 100,
        sprintExhausted: false,
        sprinting: false,
        pantTimer: 0,
        lowHpBeatTimer: 0,
        lowHpBeatBump: 0,
        lowHpGlow: 0,

        seg: rootSeg,
        wx: startW[0],
        wz: startW[2],
        s: 4.0,
        u: 0,
        subLaneLock: null,
        y: 0,
        vy: 0,
        slideTimer: 0,
        slideCooldown: 0,
        staggerTimer: 0,
        slowDebuffTimer: 0,
        dizzyTimer: 0,
        invulnTimer: 0,
        fireTimer: 0,
        fireTickTimer: 0,
        lavaCooldown: 0,
        gasTimer: 0,
        gasTickTimer: 0,
        coughTimer: 0,
        devourTimer: 0,
        devourDuration: 0.95,

        playerYaw: 0,
        aimPitch: -0.02,
        shakeTimer: 0,
        shakeAmp: 0,
        bobPhase: 0,
        lastStepPhase: 0,

        trail: [],
        chaserDist: 16.5,
        chaserFrozen: false,
        caughtByChaser: false,
        interferenceTimer: 7.5,

        clockTimer: 0,
        clockMax: 6.0,
        iceTimer: 0,
        iceMax: 5.5,
        hasShield: false,
        visionStacks: [],

        pistolAmmo: 0,
        bazookaAmmo: 0,
        activeWeapon: 'none',
        shootCooldown: 0,
        recoilTimer: 0,
        discardWeapon: null,
        discardTimer: 0,
        muzzleFlashTimer: 0,

        rockets: [],
        explosions: [],
        sparks: [],

        forkHint: '',
        pointerLocked: false
      };

      for (let d = 22; d >= 0; d -= 0.5) {
        this.state.trail.push({
          pos: [0, 0, -4.0 + d],
          yaw: 0
        });
      }

      this.mode = 'playing';
      this.lobbyScreen.classList.add('hidden');
      this.pauseScreen.classList.add('hidden');
      this.goScreen.classList.add('hidden');
      this.guideModal.classList.add('hidden');
      this.settingsModal.classList.add('hidden');
      this.hud.setVisible(true);
      this.audio.setPaused(false);
      this._requestPointerLock();
    }

    _tryJump() {
      const st = this.state;
      if (!st || st.y > 0.05) return;
      st.vy = 8.8;
      st.slideTimer = 0;
      this.audio.playJump();
    }

    _trySlide() {
      const st = this.state;
      if (!st || st.slideTimer > 0.1 || st.slideCooldown > 0) return;
      if (st.y > 0.35) {
        st.vy = Math.min(st.vy, -10);
      }
      st.slideTimer = 0.68;
      st.slideCooldown = 0.38;
      this.audio.playSlide();
    }

    _toggleWeapon() {
      const st = this.state;
      if (!st) return;
      if (st.activeWeapon === 'bazooka' && st.pistolAmmo > 0) {
        st.activeWeapon = 'pistol';
      } else if (st.activeWeapon === 'pistol' && st.bazookaAmmo > 0) {
        st.activeWeapon = 'bazooka';
      }
    }

    _getAimDirection() {
      const st = this.state;
      const yaw = st.playerYaw;
      const cp = Math.cos(st.aimPitch);
      return [
        Math.sin(yaw) * cp,
        Math.sin(st.aimPitch),
        -Math.cos(yaw) * cp
      ];
    }

    _tryShoot() {
      const st = this.state;
      if (!st || st.shootCooldown > 0) return;

      const eyePos = [st.wx, st.y + (st.slideTimer > 0 ? 0.62 : 1.62), st.wz];
      const lookDir = this._getAimDirection();

      if (st.activeWeapon === 'bazooka' && st.bazookaAmmo > 0) {
        st.bazookaAmmo--;
        st.shootCooldown = 0.38;
        st.recoilTimer = 0.3;
        st.muzzleFlashTimer = 0.12;
        this.audio.playBazookaFire();
        this.hud.triggerShootFace();

        st.rockets.push({
          pos: [eyePos[0] + lookDir[0] * 0.8, eyePos[1] - 0.1 + lookDir[1] * 0.8, eyePos[2] + lookDir[2] * 0.8],
          dir: lookDir,
          life: 0.65
        });

        if (st.bazookaAmmo <= 0) {
          st.discardWeapon = 'bazooka';
          st.discardTimer = 0.55;
          st.activeWeapon = st.pistolAmmo > 0 ? 'pistol' : 'none';
          this.audio.playWeaponDiscard();
        }
        return;
      }

      if (st.activeWeapon === 'pistol' && st.pistolAmmo > 0) {
        st.pistolAmmo--;
        st.shootCooldown = 0.22;
        st.recoilTimer = 0.18;
        st.muzzleFlashTimer = 0.08;
        this.audio.playPistolShot();
        this.hud.triggerShootFace();

        this._firePistolHitscan(eyePos, lookDir);

        if (st.pistolAmmo <= 0) {
          st.discardWeapon = 'pistol';
          st.discardTimer = 0.45;
          st.activeWeapon = st.bazookaAmmo > 0 ? 'bazooka' : 'none';
          this.audio.playWeaponDiscard();
        }
      }
    }

    _firePistolHitscan(origin, dir) {
      const st = this.state;
      const visible = this.track.collectVisibleSegments(st.seg, 5);
      let bestTarget = null;
      let bestDist = 38.0;
      let bestKind = null;
      let bestPos = null;
      let bestHeadshot = false;

      const raySphere = (worldPos, hitRadius) => {
        const dx = worldPos[0] - origin[0];
        const dy = worldPos[1] - origin[1];
        const dz = worldPos[2] - origin[2];
        const fwdDist = dx * dir[0] + dy * dir[1] + dz * dir[2];
        if (fwdDist < 0.35 || fwdDist > bestDist) return null;
        const px = dx - dir[0] * fwdDist;
        const py = dy - dir[1] * fwdDist;
        const pz = dz - dir[2] * fwdDist;
        const perp = Math.hypot(px, py, pz);
        return perp <= hitRadius ? fwdDist : null;
      };

      for (const seg of visible) {
        if (seg.type === 'void') continue;
        // Obstacles (rockRoot, slideBarrier — NO headshot/bodyshot hitmarker; Lava Curtains require Bazooka!)
        for (const o of seg.obstacles) {
          if (!o.alive || o.kind === 'pit') continue;
          const yCenter = o.kind === 'rockRoot' ? 0.65 : 1.9;
          const wp = seg.localToWorld(o.s, o.u, yCenter);
          const d = raySphere(wp, 1.35);
          if (d !== null) {
            bestDist = d;
            bestTarget = o;
            bestKind = 'obstacle';
            bestPos = wp;
            bestHeadshot = false;
          }
        }

        // Obstacle Monsters with separate Head & Body hitboxes!
        for (const m of seg.monsters) {
          if (!m.alive) continue;
          let headPos, headRad, bodyPos, bodyRad;
          if (m.kind === 'crawler') {
            const bob = Math.abs(Math.sin(this.time * 9 + m.phase)) * 0.08;
            headPos = seg.localToWorld(m.s - 0.42, m.u, 0.44 + bob);
            headRad = 0.36;
            bodyPos = seg.localToWorld(m.s, m.u, 0.34 + bob);
            bodyRad = 0.64;
          } else if (m.kind === 'stalker') {
            headPos = seg.localToWorld(m.s, m.u, 2.08);
            headRad = 0.42;
            bodyPos = seg.localToWorld(m.s, m.u, 1.25);
            bodyRad = 0.62;
          } else if (m.kind === 'demon') {
            const bob = Math.sin(this.time * 5.2 + m.phase) * 0.12;
            headPos = seg.localToWorld(m.s, m.u, 2.24 + bob);
            headRad = 0.46;
            bodyPos = seg.localToWorld(m.s, m.u, 1.34 + bob);
            bodyRad = 0.72;
          } else if (m.kind === 'agent') {
            const bob = Math.abs(Math.sin(this.time * 7.5 + m.phase)) * 0.08;
            headPos = seg.localToWorld(m.s, m.u, 2.04 + bob);
            headRad = 0.42;
            bodyPos = seg.localToWorld(m.s, m.u, 1.24 + bob);
            bodyRad = 0.65;
          } else {
            // screamer
            const bob = Math.sin(this.time * 4.5 + m.phase) * 0.16;
            headPos = seg.localToWorld(m.s, m.u, 1.92 + bob);
            headRad = 0.45;
            bodyPos = seg.localToWorld(m.s, m.u, 1.12 + bob);
            bodyRad = 0.68;
          }

          const hd = raySphere(headPos, headRad);
          if (hd !== null) {
            bestDist = hd;
            bestTarget = m;
            bestKind = 'monster';
            bestPos = headPos;
            bestHeadshot = true;
            continue;
          }
          const bd = raySphere(bodyPos, bodyRad);
          if (bd !== null) {
            bestDist = bd;
            bestTarget = m;
            bestKind = 'monster';
            bestPos = bodyPos;
            bestHeadshot = false;
          }
        }
      }

      if (!bestTarget) return;

      if (bestKind === 'obstacle') {
        bestTarget.alive = false;
        st.kills++;
        st.score += 120;
        this.hud.addScorePopup('+120 장애물 파괴!');
        this._spawnSparks(bestPos, [0.85, 0.65, 0.35], 12);
        return;
      }

      // Monster hit! (CoD Hitmarker + Headshot / Bodyshot scoring + Demon takes 2 Pistol shots)
      this.hud.triggerHitmarker(bestHeadshot);
      if (bestHeadshot) {
        this.audio.playHeadshot();
      } else {
        this.audio.playBodyHit();
      }

      bestTarget.hp = (bestTarget.hp || 1) - 1;
      bestTarget.hitFlash = 0.16;

      if (bestTarget.hp > 0) {
        // Demon survived 1st Pistol shot!
        const hitPts = bestHeadshot ? 160 : 80;
        st.score += hitPts;
        this.hud.addScorePopup(bestHeadshot ? `+${hitPts} 🎯 헤드샷 명중! (1발 남음)` : `+${hitPts} 바디샷 명중!`);
        this._spawnSparks(bestPos, bestHeadshot ? [1.0, 0.15, 0.25] : [1.0, 0.55, 0.2], 10);
      } else {
        bestTarget.alive = false;
        st.kills++;
        const baseKill = bestTarget.kind === 'demon' ? 220 : (bestTarget.kind === 'agent' ? 200 : 180);
        const pts = bestHeadshot ? baseKill + 140 : baseKill;
        st.score += pts;
        const label = bestTarget.kind === 'demon'
          ? '지옥 악마'
          : (bestTarget.kind === 'agent' ? '백룸 요원' : '몬스터');
        this.hud.addScorePopup(bestHeadshot ? `+${pts} 🎯 ${label} 헤드샷 처치!` : `+${pts} ${label} 처치!`);
        this.audio.playMonsterKill();
        this._spawnSparks(bestPos, bestHeadshot ? [1.0, 0.12, 0.22] : [1.0, 0.35, 0.35], 16);
      }
    }

    _detonateBazooka(centerPos) {
      const st = this.state;
      const blastRadius = 8.6;
      this.audio.playExplosion();
      st.shakeTimer = 0.4;
      st.shakeAmp = 0.28;
      st.explosions.push({
        pos: [...centerPos],
        radius: blastRadius,
        life: 0.45,
        maxLife: 0.45
      });
      this._spawnSparks(centerPos, [1.0, 0.55, 0.15], 26);

      const visible = this.track.collectVisibleSegments(st.seg, 5);
      let hitCount = 0;

      for (const seg of visible) {
        if (seg.type === 'void') continue;
        for (const o of seg.obstacles) {
          if (!o.alive || o.kind === 'pit') continue;
          const op = seg.localToWorld(o.s, o.u, 0.8);
          const dist = Math.hypot(op[0] - centerPos[0], op[1] - centerPos[1], op[2] - centerPos[2]);
          if (dist <= blastRadius) {
            o.alive = false;
            hitCount++;
            st.kills++;
          }
        }
        for (const m of seg.monsters) {
          if (!m.alive) continue;
          const mp = seg.localToWorld(m.s, m.u, 1.0);
          const dist = Math.hypot(mp[0] - centerPos[0], mp[1] - centerPos[1], mp[2] - centerPos[2]);
          if (dist <= blastRadius) {
            m.alive = false;
            hitCount++;
            st.kills++;
          }
        }
        if (seg.lavaHazards) {
          for (const lh of seg.lavaHazards) {
            if (!lh.alive || lh.kind !== 'lavaCurtain') continue;
            const lp = seg.localToWorld(lh.s, lh.u, 1.8);
            const dist = Math.hypot(lp[0] - centerPos[0], lp[1] - centerPos[1], lp[2] - centerPos[2]);
            if (dist <= blastRadius) {
              lh.alive = false;
              hitCount++;
              st.kills++;
            }
          }
        }
      }

      if (hitCount > 0) {
        const pts = hitCount * 180 + (hitCount >= 2 ? 250 : 0);
        st.score += pts;
        this.hud.addScorePopup(`+${pts} 💥 바주카 x${hitCount} 제거!`);
      }
    }

    _spawnSparks(pos, col, count) {
      for (let i = 0; i < count; i++) {
        this.state.sparks.push({
          pos: [pos[0], pos[1], pos[2]],
          vel: [
            (Math.random() - 0.5) * 9,
            Math.random() * 6 + 1,
            (Math.random() - 0.5) * 9
          ],
          col,
          life: 0.35 + Math.random() * 0.25
        });
      }
    }

    _loop(now) {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
      this.lastFrame = now;

      if (this.mode === 'lobby') {
        this.time += rawDt;
        this._updateLobby(rawDt);
        this._renderLobby();
      } else if (this.mode === 'playing') {
        this.time += rawDt;
        this._updatePlaying(rawDt);
        this._renderPlaying();
      } else if (this.mode === 'dying') {
        this.time += rawDt;
        this._updateDying(rawDt);
        this._renderPlaying();
      } else if (this.mode === 'paused' || this.mode === 'gameover') {
        this._renderPlaying();
      }

      requestAnimationFrame((t) => this._loop(t));
    }

    // ==================== LOBBY SCENE ====================
    _updateLobby(dt) {
      this.lobbyScroll = (this.lobbyScroll + dt * 13.5) % 8.0;
    }

    _renderLobby() {
      const eng = this.engine;
      const t = this.time;

      const eye = [3.05, 2.05 + Math.sin(t * 9) * 0.03, 3.2];
      const target = [-0.2, 1.45, -1.6];
      const flashPos = [0.2, 1.5, -0.5];
      const flashDir = [0, -0.05, -1];
      const flicker = Math.sin(t * 14) > -0.7 ? 1.0 : 0.72;

      eng.beginFrame(
        eye,
        target,
        [0, 1, 0],
        58,
        [0.03, 0.015, 0.04],
        0.068,
        flashPos,
        flashDir,
        [flicker, flicker * 0.96, flicker],
        0.16,
        this.settings.brightness
      );

      const hw = 4.5;
      const H = 4.4;
      for (let i = -3; i <= 7; i++) {
        const z = -i * 8.0 + this.lobbyScroll;
        eng.drawBox(0, -0.15, z, hw * 2, 0.3, 8.0, 0, [0.16, 0.14, 0.13], 0, true);
        eng.drawBox(0, H + 0.15, z, hw * 2 + 0.4, 0.3, 8.0, 0, [0.1, 0.09, 0.11], 0, true);
        eng.drawBox(-hw - 0.2, H / 2, z, 0.4, H, 8.0, 0, [0.24, 0.21, 0.18], 0, true);
        eng.drawBox(hw + 0.2, H / 2, z, 0.4, H, 8.0, 0, [0.24, 0.21, 0.18], 0, true);
        eng.drawBox(-hw + 0.15, H / 2, z, 0.35, H, 0.4, 0, [0.14, 0.12, 0.14], 0, true);
        eng.drawBox(hw - 0.15, H / 2, z, 0.35, H, 0.4, 0, [0.14, 0.12, 0.14], 0, true);
        const em = Math.sin(t * 11 + i) > -0.5 ? 0.85 : 0.15;
        eng.drawBox(-hw + 0.25, H - 0.85, z, 0.12, 0.25, 0.22, 0, [0.95, 0.18, 0.15], em, false);
        eng.drawBox(hw - 0.25, H - 0.85, z, 0.12, 0.25, 0.22, 0, [0.95, 0.18, 0.15], em, false);
      }

      this._drawLobbyRunner(t);

      const mBob = Math.abs(Math.sin(t * 8.2)) * 0.18;
      const mTilt = Math.sin(t * 8.2) * 0.07;
      eng.drawMesh(
        eng.meshes.chaserMonster,
        Math.sin(t * 4.1) * 0.18,
        mBob,
        2.3,
        0.12,
        Math.PI,
        mTilt,
        1.1, 1.1, 1.1,
        [1, 1, 1],
        0.05,
        false
      );
    }

    _drawLobbyRunner(t) {
      const eng = this.engine;
      const stride = Math.sin(t * 13.5);
      const bob = Math.abs(stride) * 0.12;
      const rx = 0;
      const rz = -1.7;

      // Running legs & torso (running forward along -Z)
      eng.drawBox(rx - 0.17, 0.45 + Math.max(0, stride) * 0.16, rz + stride * 0.26, 0.22, 0.82, 0.24, 0, [0.16, 0.18, 0.26], 0, false, stride * 0.65, 0);
      eng.drawBox(rx + 0.17, 0.45 + Math.max(0, -stride) * 0.16, rz - stride * 0.26, 0.22, 0.82, 0.24, 0, [0.16, 0.18, 0.26], 0, false, -stride * 0.65, 0);
      eng.drawBox(rx, 1.24 + bob, rz, 0.62, 0.78, 0.34, 0, [0.22, 0.34, 0.48], 0, false, -0.18, 0);
      eng.drawBox(rx - 0.42, 1.22 + bob, rz - stride * 0.24, 0.18, 0.62, 0.18, 0, [0.22, 0.34, 0.48], 0, false, -stride * 0.8, 0.1);
      eng.drawBox(rx + 0.42, 1.22 + bob, rz + stride * 0.24, 0.18, 0.62, 0.18, 0, [0.22, 0.34, 0.48], 0, false, stride * 0.8, -0.1);

      // Head turned RIGHT & BACK (+X, +Z) over right shoulder to check the pursuing monster!
      // In Mat4.compose(ry): local +Z maps to (sin(ry), 0, cos(ry)), local +X maps to (cos(ry), 0, -sin(ry))
      const glanceYaw = 0.72 + Math.sin(t * 2.6) * 0.22;
      const hx = rx + 0.03;
      const hy = 1.85 + bob;
      const hz = rz - 0.02;

      // Head & Hair
      eng.drawBox(hx, hy, hz, 0.42, 0.44, 0.42, glanceYaw, [0.92, 0.78, 0.68], 0.05, false, 0.04, 0);
      eng.drawBox(hx, hy + 0.19, hz, 0.45, 0.16, 0.45, glanceYaw, [0.1, 0.08, 0.14], 0, false);

      // Basis vectors of head's rotated local +Z (face normal) and local +X (face right)
      const fNx = Math.sin(glanceYaw), fNz = Math.cos(glanceYaw);
      const rNx = Math.cos(glanceYaw), rNz = -Math.sin(glanceYaw);

      // Eyes flush on the turned face surface (+0.215 along face normal)
      const eyeD = 0.218;
      const eyeSep = 0.095;
      [-eyeSep, eyeSep].forEach((sideOffset) => {
        const sx = hx + fNx * eyeD + rNx * sideOffset;
        const sz = hz + fNz * eyeD + rNz * sideOffset;
        // White sclera
        eng.drawBox(sx, hy + 0.03, sz, 0.09, 0.075, 0.02, glanceYaw, [1, 1, 1], 0.65, false);
        // Dark scared pupil looking slightly toward monster
        const px = sx + fNx * 0.012 + rNx * 0.01;
        const pz = sz + fNz * 0.012 + rNz * 0.01;
        eng.drawBox(px, hy + 0.03, pz, 0.042, 0.048, 0.018, glanceYaw, [0.06, 0.05, 0.08], 0, false);
      });

      // Gasping scared mouth flush on face
      const mx = hx + fNx * eyeD;
      const mz = hz + fNz * eyeD;
      eng.drawBox(mx, hy - 0.1, mz, 0.09, 0.065, 0.02, glanceYaw, [0.22, 0.06, 0.08], 0, false);
    }

    // ==================== MAIN GAMEPLAY UPDATE ====================
    _updatePlaying(dt) {
      const st = this.state;
      st.elapsed += dt;
      st.pointerLocked = this.pointerLocked;

      // Decay timers
      if (st.slideTimer > 0) st.slideTimer = Math.max(0, st.slideTimer - dt);
      else if (st.slideCooldown > 0) st.slideCooldown = Math.max(0, st.slideCooldown - dt);
      if (st.staggerTimer > 0) st.staggerTimer = Math.max(0, st.staggerTimer - dt);
      if (st.slowDebuffTimer > 0) st.slowDebuffTimer = Math.max(0, st.slowDebuffTimer - dt);
      if (st.dizzyTimer > 0) st.dizzyTimer = Math.max(0, st.dizzyTimer - dt);
      if (st.invulnTimer > 0) st.invulnTimer = Math.max(0, st.invulnTimer - dt);
      if (st.shakeTimer > 0) st.shakeTimer = Math.max(0, st.shakeTimer - dt);
      if (st.shootCooldown > 0) st.shootCooldown = Math.max(0, st.shootCooldown - dt);
      if (st.recoilTimer > 0) st.recoilTimer = Math.max(0, st.recoilTimer - dt);
      if (st.discardTimer > 0) {
        st.discardTimer = Math.max(0, st.discardTimer - dt);
        if (st.discardTimer <= 0) st.discardWeapon = null;
      }
      if (st.muzzleFlashTimer > 0) st.muzzleFlashTimer = Math.max(0, st.muzzleFlashTimer - dt);
      if (st.clockTimer > 0) st.clockTimer = Math.max(0, st.clockTimer - dt);
      if (st.iceTimer > 0) st.iceTimer = Math.max(0, st.iceTimer - dt);
      st.chaserFrozen = st.iceTimer > 0;

      for (let i = st.visionStacks.length - 1; i >= 0; i--) {
        st.visionStacks[i].remaining -= dt;
        if (st.visionStacks[i].remaining <= 0) st.visionStacks.splice(i, 1);
      }

      // Purple Clock: Player stays at FULL 1.0x speed! Everything ELSE slows down to 0.28x!
      const entityTimeScale = st.clockTimer > 0 ? 0.28 : 1.0;

      // Sprint & Stamina
      const wantSprint = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
      if (st.sprintExhausted && st.stamina >= 22) {
        st.sprintExhausted = false;
      }
      st.sprinting = wantSprint && !st.sprintExhausted && st.stamina > 0;
      if (st.sprinting) {
        st.stamina = Math.max(0, st.stamina - 23 * dt);
        if (st.stamina <= 0) {
          st.sprintExhausted = true;
          st.sprinting = false;
          st.pantTimer = 0.05;
        }
      } else {
        st.stamina = Math.min(st.maxStamina, st.stamina + 14.0 * dt);
      }

      if (st.sprintExhausted) {
        st.pantTimer -= dt;
        if (st.pantTimer <= 0) {
          st.pantTimer = 0.62;
          this.audio.playPanting();
        }
      }

      // Low HP Heartbeat Thump & Red Border Fade-in / Fade-out
      if (st.hp > 0 && st.hp <= 38) {
        const hpSeverity = Math.max(0, Math.min(1, (38 - st.hp) / 30));
        const beatInterval = 0.92 - hpSeverity * 0.36;
        st.lowHpBeatTimer -= dt;
        if (st.lowHpBeatTimer <= 0) {
          st.lowHpBeatTimer = beatInterval;
          st.lowHpBeatBump = 1.0;
          this.audio.playLowHpBeat(0.55 + hpSeverity * 0.45);
        }
        st.lowHpBeatBump = Math.max(0, st.lowHpBeatBump - dt * 2.1);
        st.lowHpGlow = Math.sin(st.lowHpBeatBump * Math.PI * 0.5) * (0.45 + hpSeverity * 0.5);
      } else {
        st.lowHpBeatBump = 0;
        st.lowHpGlow = Math.max(0, st.lowHpGlow - dt * 2.5);
      }

      // Optional Auto Corner Turn (only if enabled in Settings; OFF by default!)
      if (this.settings.autoTurn) {
        st.playerYaw = lerpAngle(st.playerYaw, st.seg.yaw, Math.min(1, dt * 6.5));
      }

      // Player Speed (NEVER slowed by Purple Clock! CoD-style burst-then-decelerate slide!)
      const tempoBonus = Math.min(4.8, st.elapsed * 0.028);
      let playerSpeed = (12.0 + tempoBonus) * (st.sprinting ? 1.42 : 1.0);
      if (this.keys['KeyW'] || this.keys['ArrowUp']) playerSpeed *= 1.06;
      if (st.slideTimer > 0) {
        const p = 1.0 - (st.slideTimer / 0.68);
        let slideMul;
        if (p < 0.22) {
          slideMul = 1.58;
        } else if (p < 0.62) {
          const t = (p - 0.22) / 0.40;
          slideMul = 1.58 - t * (1.58 - 0.94);
        } else {
          const t = (p - 0.62) / 0.38;
          slideMul = 0.94 - t * (0.94 - 0.66);
        }
        playerSpeed *= slideMul;
      }
      if (st.staggerTimer > 0) playerSpeed *= 0.48;
      if (st.slowDebuffTimer > 0 || st.gasTimer > 0) playerSpeed *= 0.72;

      // Full FPS World-Space Movement along player's facing direction (playerYaw) + A/D strafe!
      const fwdX = Math.sin(st.playerYaw);
      const fwdZ = -Math.cos(st.playerYaw);
      const rgtX = Math.cos(st.playerYaw);
      const rgtZ = Math.sin(st.playerYaw);

      let strafe = 0;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) strafe -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) strafe += 1;

      const prevWx = st.wx;
      const prevWz = st.wz;
      const vx = fwdX * playerSpeed + rgtX * (strafe * 9.5);
      const vz = fwdZ * playerSpeed + rgtZ * (strafe * 9.5);

      st.wx += vx * dt;
      st.wz += vz * dt;

      // Track advance projected along current corridor direction for chaser distance calculation
      const trackAdvance = (st.wx - prevWx) * st.seg.fwd[0] + (st.wz - prevWz) * st.seg.fwd[2];

      st.score += (22 + (st.sprinting ? 12 : 0)) * dt;

      // Jump Physics
      if (st.y > 0 || st.vy > 0) {
        st.y += st.vy * dt;
        st.vy -= 23.5 * dt;
        if (st.y <= 0) {
          st.y = 0;
          st.vy = 0;
        }
      }

      // Head bob & footstep audio
      if (st.y <= 0.02 && st.slideTimer <= 0) {
        const bobRate = st.sprinting ? 15.5 : 10.5;
        st.bobPhase += bobRate * dt;
        if (Math.floor(st.bobPhase / Math.PI) !== Math.floor(st.lastStepPhase / Math.PI)) {
          this.audio.playFootstep(st.sprinting);
        }
        st.lastStepPhase = st.bobPhase;
      }

      // Project into segment local coordinates & handle walls / transitions / abyss drops
      this._resolveTrackPositionAndCollisions();
      if (this.mode !== 'playing') return;

      // Fork UI Hint
      if (st.seg.type === 'fork' && st.s >= 1.5) {
        const opts = [];
        if ('left' in st.seg.branches && st.seg.voidDir !== 'left') opts.push('← 좌회전');
        if ('straight' in st.seg.branches && st.seg.voidDir !== 'straight') opts.push('↑ 직진');
        if ('right' in st.seg.branches && st.seg.voidDir !== 'right') opts.push('→ 우회전');
        st.forkHint = `갈림길! 노란 화살표 방향으로 시점을 돌리세요 · ${opts.join('   |   ')}`;
      } else {
        st.forkHint = '';
      }

      // Update Dynamic Monsters & Hell Lava Hazards (slowed by Purple Clock)
      const visible = this.track.collectVisibleSegments(st.seg, 6);
      for (const vSeg of visible) {
        for (const m of vSeg.monsters) {
          if (!m.alive) continue;
          if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
          if (m.kind === 'stalker') {
            const maxSpan = vSeg.type === 'narrow1' ? 0.55 : 1.8;
            m.u = m.baseU + Math.sin(this.time * 3.1 * entityTimeScale + m.phase) * maxSpan;
          } else if (m.kind === 'demon') {
            // Hell Demon tracks player slightly faster & creeps briskly forward when within 19m
            const mp = vSeg.localToWorld(m.s, m.u, 0);
            const d = Math.hypot(mp[0] - st.wx, mp[2] - st.wz);
            if (d < 19.0 && vSeg === st.seg) {
              const dirU = Math.sign(st.u - m.u);
              m.u += dirU * 2.05 * dt * entityTimeScale;
              m.u = Math.max(-vSeg.halfWidth + 0.8, Math.min(vSeg.halfWidth - 0.8, m.u));
              if (m.s > st.s + 1.1) {
                m.s -= 0.85 * dt * entityTimeScale;
              }
            }
          } else if (m.kind === 'agent') {
            // Backrooms Hazmat Agent patrols smoothly between sides
            m.u = m.baseU + Math.sin(this.time * 2.2 * entityTimeScale + m.phase) * 1.25;
            m.u = Math.max(-vSeg.halfWidth + 0.9, Math.min(vSeg.halfWidth - 0.9, m.u));
          }
        }
      }

      this._updateLavaHazards(dt, visible, entityTimeScale);

      // Fire Burn DoT with crisp visual & audio burn tick feedback!
      if (st.fireTimer > 0) {
        st.fireTimer = Math.max(0, st.fireTimer - dt);
        st.fireTickTimer -= dt;
        if (st.fireTickTimer <= 0) {
          st.fireTickTimer = 0.55;
          st.hp = Math.max(0, st.hp - 2.6);
          st.shakeTimer = 0.12;
          st.shakeAmp = 0.08;
          this.audio.playFireTick();
          this.hud.triggerFireTick();
        }
      }
      if (st.lavaCooldown > 0) st.lavaCooldown = Math.max(0, st.lavaCooldown - dt);

      // Poison Gas Debuff (from Backrooms Hazmat Agent: cough + slow + stamina drain + tiny HP tick)
      if (st.gasTimer > 0) {
        st.gasTimer = Math.max(0, st.gasTimer - dt);
        st.gasTickTimer -= dt;
        if (st.gasTickTimer <= 0) {
          st.gasTickTimer = 0.45;
          st.stamina = Math.max(0, st.stamina - 7.5);
          st.hp = Math.max(0, st.hp - 0.55);
        }
        st.coughTimer -= dt;
        if (st.coughTimer <= 0) {
          st.coughTimer = 1.25;
          this.audio.playCough();
        }
      }

      this._checkCollisions();
      if (this.mode !== 'playing') return;

      // Player projectiles NEVER slow down during Purple Clock!
      this._updateProjectilesAndFX(dt, visible);
      this._updateChaser(dt, trackAdvance, entityTimeScale);
      if (this.mode !== 'playing') return;

      this.audio.updateChaserPresence(dt, st.chaserDist, st.chaserFrozen, st.clockTimer > 0, true);
      this.hud.update(dt, { ...st, time: this.time });

      if (st.hp <= 0) {
        this._triggerGameOver('장애물과 괴물의 공격으로 쓰러졌습니다');
      }
    }

    _triggerVoidDeath() {
      const st = this.state;
      this.audio.playVoidFall();
      st.hp = 0;
      this._triggerGameOver('공허에 빠졌습니다!');
    }

    _resolveTrackPositionAndCollisions() {
      const st = this.state;
      let seg = st.seg;
      let loc = seg.worldToLocal(st.wx, st.wz);

      if (seg.type !== 'fork') {
        // Prevent walking backwards out the back edge of current segment
        if (loc.s < 0.2) {
          loc.s = 0.2;
        }

        // Sub-lane / Side wall clamping inside current segment
        if (seg.type === 'narrow2' || seg.type === 'narrow3') {
          if (loc.s >= 1.5 && loc.s <= seg.length - 1.5) {
            if (st.subLaneLock === null) {
              let bestCenter = seg.subLanes[0];
              let bestD = Infinity;
              for (const c of seg.subLanes) {
                const d = Math.abs(loc.u - c);
                if (d < bestD) { bestD = d; bestCenter = c; }
              }
              st.subLaneLock = bestCenter;
            }
            const minU = st.subLaneLock - seg.subHalfWidth + 0.35;
            const maxU = st.subLaneLock + seg.subHalfWidth - 0.35;
            loc.u = Math.max(minU, Math.min(maxU, loc.u));
          } else {
            st.subLaneLock = null;
            loc.u = Math.max(-seg.halfWidth + 0.45, Math.min(seg.halfWidth - 0.45, loc.u));
          }
        } else {
          st.subLaneLock = null;
          loc.u = Math.max(-seg.halfWidth + 0.45, Math.min(seg.halfWidth - 0.45, loc.u));
        }

        // Check forward transition to next segment!
        if (loc.s >= seg.length) {
          if (!seg.next) this.track.ensureAhead(seg, st.elapsed, 6);
          const nextSeg = seg.next;
          if (!nextSeg || nextSeg.type === 'void') {
            this._triggerVoidDeath();
            return;
          }

          const nextLoc = nextSeg.worldToLocal(st.wx, st.wz);
          // CRITICAL: If player stepped past the wide floor edge where no floor exists in nextSeg -> Abyss Game Over (NO teleport!)
          if (Math.abs(nextLoc.u) > nextSeg.halfWidth + 0.15) {
            this._triggerVoidDeath();
            return;
          }

          st.seg = nextSeg;
          st.s = nextLoc.s;
          st.u = nextLoc.u;
          st.subLaneLock = null;
          this.track.ensureAhead(st.seg, st.elapsed, 6);
          return;
        }

        st.s = loc.s;
        st.u = loc.u;
        const clampedW = seg.localToWorld(st.s, st.u, 0);
        st.wx = clampedW[0];
        st.wz = clampedW[2];
        return;
      }

      // ==================== FORK JUNCTION ====================
      st.subLaneLock = null;
      if (loc.s < 0.2) loc.s = 0.2;

      if (loc.s < 6.4) {
        loc.u = Math.max(-seg.halfWidth + 0.45, Math.min(seg.halfWidth - 0.45, loc.u));
        st.s = loc.s;
        st.u = loc.u;
        const w = seg.localToWorld(st.s, st.u, 0);
        st.wx = w[0];
        st.wz = w[2];
        return;
      }

      // Check exit thresholds FIRST (never teleport back out of void!)
      if (loc.u <= -5.55) {
        if ('left' in seg.branches) {
          if (this._enterForkBranch(seg.branches.left, seg, loc)) return;
          loc.u = -5.45;
        } else {
          loc.u = -5.35;
        }
      }
      if (loc.u >= 5.55) {
        if ('right' in seg.branches) {
          if (this._enterForkBranch(seg.branches.right, seg, loc)) return;
          loc.u = 5.45;
        } else {
          loc.u = 5.35;
        }
      }
      if (loc.s >= 17.65) {
        if ('straight' in seg.branches) {
          if (this._enterForkBranch(seg.branches.straight, seg, loc)) return;
          loc.s = 17.55;
        } else {
          // Solid dead-end wall with red X: slide along wall instead of auto-redirecting!
          loc.s = 17.55;
        }
      }

      st.s = loc.s;
      st.u = loc.u;
      const w = seg.localToWorld(st.s, st.u, 0);
      st.wx = w[0];
      st.wz = w[2];
    }

    _enterForkBranch(nextSeg) {
      const st = this.state;
      if (!nextSeg || nextSeg.type === 'void') {
        this._triggerVoidDeath();
        return true;
      }

      const nextLoc = nextSeg.worldToLocal(st.wx, st.wz);
      // If hitting the solid doorframe jamb beside a narrower valid doorway, slide smoothly along the jamb instead of teleporting!
      if (Math.abs(nextLoc.u) > nextSeg.halfWidth - 0.15) {
        return false;
      }

      st.seg = nextSeg;
      st.s = Math.max(0.1, nextLoc.s);
      st.u = nextLoc.u;
      st.subLaneLock = null;
      const w = nextSeg.localToWorld(st.s, st.u, 0);
      st.wx = w[0];
      st.wz = w[2];
      st.score += 60;
      this.track.ensureAhead(st.seg, st.elapsed, 6);
      return true;
    }

    _consumeShieldOrDamage(dmg, shieldMsg, onShieldCallback = null) {
      const st = this.state;
      if (st.hasShield) {
        st.hasShield = false;
        st.invulnTimer = 0.55;
        this.audio.playShieldBlock();
        this.hud.triggerFlash('shield');
        st.score += 100;
        this.hud.addScorePopup('🛡️ 방패 방어! +100');
        this.hud.showBanner('🛡️', shieldMsg, 1.8);
        if (onShieldCallback) onShieldCallback();
        return false; // shielded!
      }
      this._takeDamage(dmg);
      return true; // took damage
    }

    _checkCollisions() {
      const st = this.state;
      const seg = st.seg;

      // Backrooms Interior Pillars
      if (seg.pillars && seg.pillars.length > 0) {
        for (const pil of seg.pillars) {
          if (Math.abs(st.s - pil.s) < 0.85 && Math.abs(st.u - pil.u) < 0.85) {
            const push = (st.u >= pil.u ? 1.0 : -1.0);
            st.u += push;
            const w = seg.localToWorld(st.s, st.u, 0);
            st.wx = w[0]; st.wz = w[2];

            if (this._consumeShieldOrDamage(12, '파란 방패가 기둥 충돌을 방어했습니다!')) {
              st.staggerTimer = 0.35;
              this.hud.showBanner('🧱', '기둥에 부딪혔습니다! (-12 HP)', 1.2);
            }
          }
        }
      }

      // 1. Obstacles (Shield protects against ALL obstacles!)
      for (const o of seg.obstacles) {
        if (!o.alive) continue;
        if (o.kind === 'pit') {
          if (Math.abs(st.s - o.s) < o.len * 0.45 && Math.abs(st.u - o.u) < o.width * 0.48) {
            if (st.y < 0.28) {
              o.alive = false;
              st.s = o.s + o.len * 0.55;
              const w = seg.localToWorld(st.s, st.u, 0);
              st.wx = w[0]; st.wz = w[2];
              st.vy = 4.6;
              if (this._consumeShieldOrDamage(25, '파란 방패가 구덩이 추락을 막아냈습니다!')) {
                st.staggerTimer = 0.55;
                this.hud.showBanner('🕳️', '구덩이에 빠졌습니다! (-25 HP)', 1.6);
              }
            }
          }
        } else if (o.kind === 'rockRoot') {
          if (Math.abs(st.s - o.s) < 0.7 && Math.abs(st.u - o.u) < 0.9 && st.y < 0.95) {
            o.alive = false;
            if (this._consumeShieldOrDamage(20, '파란 방패가 돌뿌리를 부수며 막아냈습니다!')) {
              st.staggerTimer = 0.45;
              this.hud.showBanner('🪨', '돌뿌리에 걸려 넘어졌습니다! (-20 HP)', 1.5);
            }
          }
        } else if (o.kind === 'slideBarrier') {
          if (Math.abs(st.s - o.s) < 0.65 && Math.abs(st.u - o.u) < 1.0) {
            if (st.slideTimer <= 0 && st.y < 1.3) {
              o.alive = false;
              if (this._consumeShieldOrDamage(20, '파란 방패가 장애물 충돌을 막아냈습니다!')) {
                st.staggerTimer = 0.45;
                this.hud.showBanner('🚧', '좁은 통로 상단에 부딪혔습니다! (슬라이딩 필요)', 1.6);
              }
            }
          }
        }
      }

      // 2. Obstacle Monsters (Shield protects against ALL obstacle monsters + debuffs!)
      for (const m of seg.monsters) {
        if (!m.alive) continue;
        if (Math.abs(st.s - m.s) < 0.9 && Math.abs(st.u - m.u) < 0.95) {
          if (m.kind === 'crawler' && st.y > 0.72) continue;
          m.alive = false;

          if (st.hasShield) {
            this._consumeShieldOrDamage(0, '파란 방패가 방해 괴물의 공격을 막아냈습니다!');
            continue;
          }

          if (m.kind === 'screamer') {
            this._takeDamage(15);
            st.stamina = Math.max(0, st.stamina - 28);
            st.chaserDist = Math.max(1.5, st.chaserDist - 1.8);
            this.audio.playVisionInterference();
            this.hud.showBanner('👻', '스크리머 망령의 비명! 스태미나 감소 & 밀려남!', 1.8);
          } else if (m.kind === 'crawler') {
            this._takeDamage(18);
            st.slowDebuffTimer = 3.0;
            this.hud.showBanner('🕷️', '그림자 크롤러의 독! 이동 속도 저하!', 1.8);
          } else if (m.kind === 'stalker') {
            this._takeDamage(22);
            st.dizzyTimer = 1.8;
            this.hud.showBanner('🎭', '저주받은 마리오네트! 시야 어지럼증!', 1.8);
          } else if (m.kind === 'demon') {
            this._takeDamage(18);
            st.fireTimer = Math.max(st.fireTimer, 3.0);
            st.fireTickTimer = 0.45;
            st.stamina = Math.max(0, st.stamina - 20);
            this.audio.playDemonRoar();
            this.audio.playLavaBurn();
            this.hud.showBanner('😈', '지옥 악마의 화염 저주! 화상 & 스태미나 소진!', 2.0);
          } else if (m.kind === 'agent') {
            this._takeDamage(5);
            st.gasTimer = Math.max(st.gasTimer, 4.6);
            st.gasTickTimer = 0.45;
            st.coughTimer = 0.12;
            this.audio.playGasSpread();
            this.audio.playCough();
            this.hud.showBanner('☣️', '백룸 요원의 독가스! 기침과 함께 스태미나·속도 감소!', 2.2);
          }
        }
      }

      // 2b. Hell Lava Hazards
      if (seg.lavaHazards && seg.lavaHazards.length > 0 && st.lavaCooldown <= 0) {
        for (const lh of seg.lavaHazards) {
          if (!lh.alive) continue;
          let hit = false;
          if (lh.kind === 'lavaPool') {
            if (Math.abs(st.s - lh.s) < lh.len * 0.46 && Math.abs(st.u - lh.u) < lh.width * 0.48 && st.y < 0.28) {
              hit = true;
            }
          } else if (lh.kind === 'lavaCurtain') {
            if (Math.abs(st.s - lh.s) < lh.len * 0.45 && Math.abs(st.u - lh.u) < lh.width * 0.48) {
              hit = true;
              if (st.hasShield) lh.alive = false;
            }
          } else if (lh.kind === 'lavaDrop') {
            const active = lh.state === 'splashed' || (lh.state === 'falling' && lh.fallProg >= 0.72);
            if (active && Math.abs(st.s - lh.s) < lh.splashRadius && Math.abs(st.u - lh.u) < lh.splashRadius && st.y < 0.85) {
              hit = true;
            }
          } else if (lh.kind === 'lavaWallSpill') {
            if (Math.abs(st.s - lh.s) < lh.len * 0.45 && st.y < 0.3) {
              const inSpill = lh.side < 0
                ? st.u < -(seg.halfWidth - lh.spreadWidth)
                : st.u > (seg.halfWidth - lh.spreadWidth);
              if (inSpill) hit = true;
            }
          }

          if (hit) {
            st.lavaCooldown = 0.75;
            if (this._consumeShieldOrDamage(16, '파란 방패가 용암 화염을 막아냈습니다!')) {
              st.fireTimer = 3.2;
              st.fireTickTimer = 0.45;
              this.audio.playLavaBurn();
              this.hud.showBanner('🔥', '용암에 데었습니다! 화염 도트 데미지!', 1.8);
            }
            break;
          }
        }
      }

      // 3. Items
      for (const it of seg.items) {
        if (!it.alive) continue;
        if (Math.abs(st.s - it.s) < 1.25 && Math.abs(st.u - it.u) < 1.25 && st.y < 1.85) {
          it.alive = false;
          this._applyItem(it.kind);
        }
      }
    }

    _updateLavaHazards(dt, visibleSegs, entityTimeScale) {
      const st = this.state;
      // Reaction window tightens gently as time & score grow, without becoming unfair
      const diff = Math.min(1.0, (st.elapsed / 160) + (st.score / 30000) * 0.45);
      const triggerDist = 19.0 - diff * 6.5; // 19.0m early -> 12.5m late
      const dropDuration = 0.95 - diff * 0.40; // 0.95s early -> 0.55s late

      for (const seg of visibleSegs) {
        if (!seg.lavaHazards || seg.lavaHazards.length === 0) continue;
        for (const lh of seg.lavaHazards) {
          if (!lh.alive) continue;
          const wPos = seg.localToWorld(lh.s, lh.kind === 'lavaWallSpill' ? lh.side * (seg.halfWidth - 1.5) : lh.u, 0);
          const distToPlayer = Math.hypot(wPos[0] - st.wx, wPos[2] - st.wz);

          if (lh.kind === 'lavaDrop') {
            if (lh.state === 'waiting' && distToPlayer <= triggerDist) {
              lh.state = 'falling';
            } else if (lh.state === 'falling') {
              lh.fallProg += (dt * entityTimeScale) / dropDuration;
              if (lh.fallProg >= 1.0) {
                lh.fallProg = 1.0;
                lh.state = 'splashed';
              }
            } else if (lh.state === 'splashed') {
              lh.splashRadius = Math.min(2.25, lh.splashRadius + dt * 1.9 * entityTimeScale);
            }
          } else if (lh.kind === 'lavaWallSpill') {
            if (distToPlayer <= 21.0) {
              lh.spreadWidth = Math.min(lh.maxSpread, lh.spreadWidth + dt * (1.2 + diff * 1.1) * entityTimeScale);
            }
          }
        }
      }
    }

    _takeDamage(amount) {
      const st = this.state;
      if (st.invulnTimer > 0) return;
      st.hp = Math.max(0, st.hp - amount);
      st.invulnTimer = 0.35;
      st.shakeTimer = 0.32;
      st.shakeAmp = 0.22;
      this.audio.playDamage();
      this.hud.triggerFlash('damage');
    }

    _applyItem(kind) {
      const st = this.state;
      this.audio.playItemPickup(kind);
      st.score += 75;

      if (kind === 'stamina') {
        st.stamina = Math.min(st.maxStamina, st.stamina + 45);
        st.sprintExhausted = false;
        this.hud.addScorePopup('⚡ 스태미나 +45');
      } else if (kind === 'heart') {
        st.hp = Math.min(st.maxHp, st.hp + 30);
        this.hud.addScorePopup('❤️ 체력 +30');
      } else if (kind === 'clock') {
        st.clockTimer = st.clockMax;
        this.hud.addScorePopup('⏱️ 보라색 시계: 나 빼고 시간 감속!');
      } else if (kind === 'shield') {
        if (!st.hasShield) {
          st.hasShield = true;
          this.hud.addScorePopup('🛡️ 파란 방패 획득 (완전 방어 1회)');
        } else {
          st.score += 50;
          this.hud.addScorePopup('🛡️ 방패 보유 중 (+50)');
        }
      } else if (kind === 'ice') {
        st.iceTimer = st.iceMax;
        this.hud.addScorePopup('❄️ 얼음 조각: 추격 괴물 빙결!');
      } else if (kind === 'pistol') {
        st.pistolAmmo += 2;
        if (st.activeWeapon === 'none') st.activeWeapon = 'pistol';
        this.hud.addScorePopup(`🔫 권총 장전 (+2발 | 총 ${st.pistolAmmo}발)`);
      } else if (kind === 'bazooka') {
        st.bazookaAmmo += 1;
        st.activeWeapon = 'bazooka';
        this.hud.addScorePopup(`🚀 바주카 장전 (+1발 | 총 ${st.bazookaAmmo}발)`);
      }
    }

    _updateProjectilesAndFX(dt, visibleSegs) {
      const st = this.state;

      for (let i = st.rockets.length - 1; i >= 0; i--) {
        const r = st.rockets[i];
        r.life -= dt;
        const speed = 46;
        r.pos[0] += r.dir[0] * speed * dt;
        r.pos[1] += r.dir[1] * speed * dt;
        r.pos[2] += r.dir[2] * speed * dt;

        let hit = r.life <= 0 || r.pos[1] <= 0.1 || r.pos[1] >= 4.4;
        if (!hit) {
          for (const seg of visibleSegs) {
            if (seg.type === 'void') continue;
            for (const o of seg.obstacles) {
              if (!o.alive || o.kind === 'pit') continue;
              const op = seg.localToWorld(o.s, o.u, 0.9);
              if (Math.hypot(op[0] - r.pos[0], op[1] - r.pos[1], op[2] - r.pos[2]) < 1.65) {
                hit = true; break;
              }
            }
            if (hit) break;
            for (const m of seg.monsters) {
              if (!m.alive) continue;
              const mp = seg.localToWorld(m.s, m.u, 1.0);
              if (Math.hypot(mp[0] - r.pos[0], mp[1] - r.pos[1], mp[2] - r.pos[2]) < 1.65) {
                hit = true; break;
              }
            }
            if (hit) break;
          }
        }

        if (hit) {
          this._detonateBazooka(r.pos);
          st.rockets.splice(i, 1);
        }
      }

      for (let i = st.explosions.length - 1; i >= 0; i--) {
        st.explosions[i].life -= dt;
        if (st.explosions[i].life <= 0) st.explosions.splice(i, 1);
      }

      for (let i = st.sparks.length - 1; i >= 0; i--) {
        const sp = st.sparks[i];
        sp.life -= dt;
        sp.pos[0] += sp.vel[0] * dt;
        sp.pos[1] += sp.vel[1] * dt;
        sp.pos[2] += sp.vel[2] * dt;
        sp.vel[1] -= 15 * dt;
        if (sp.life <= 0) st.sparks.splice(i, 1);
      }
    }

    _updateChaser(dt, trackAdvance, entityTimeScale) {
      const st = this.state;
      const playerWorld = [st.wx, 0, st.wz];

      const last = st.trail[st.trail.length - 1];
      if (!last || Math.hypot(playerWorld[0] - last.pos[0], playerWorld[2] - last.pos[2]) > 0.35) {
        st.trail.push({ pos: playerWorld, yaw: st.seg.yaw });
        if (st.trail.length > 200) st.trail.shift();
      }

      const baseChaserSpeed = 11.4 + Math.min(5.2, st.elapsed * 0.032);
      const chaserSpeed = st.chaserFrozen ? 0 : baseChaserSpeed * entityTimeScale;

      // No 24m cap so player can build and see >24m distance freely
      st.chaserDist = st.chaserDist + (trackAdvance - chaserSpeed * dt);

      if (st.chaserDist <= 0.9) {
        // Trigger terrifying devour sequence instead of instant cut!
        this.mode = 'dying';
        st.caughtByChaser = true;
        st.devourTimer = 0;
        st.shakeTimer = st.devourDuration;
        st.shakeAmp = 0.35;
        this._exitPointerLock();
        this.audio.playDevour();
        return;
      }

      if (!st.chaserFrozen) {
        st.interferenceTimer -= dt * entityTimeScale;
        if (st.interferenceTimer <= 0) {
          const minCd = Math.max(5.2, 11.5 - st.elapsed * 0.042);
          st.interferenceTimer = minCd + Math.random() * 3.5;
          this._triggerMonsterInterference();
        }
      }
    }

    _triggerMonsterInterference() {
      const st = this.state;

      // Weighted roll: vision (3), distort (3), terror (3), jumpscare (1 -> 1/3 probability of other skills!)
      const r = Math.random() * 10;
      if (r >= 9.0) {
        // Rare Jumpscare (pure scare, zero stat/HP loss, doesn't waste shield!)
        this.audio.playJumpscare();
        this.hud.triggerJumpscare();
        return;
      }

      if (st.hasShield) {
        this._consumeShieldOrDamage(0, '파란 방패가 괴물의 방해를 막아냈습니다!');
        return;
      }

      if (r < 3.5) {
        this.audio.playVisionInterference();
        st.visionStacks.push({ remaining: 5.5, duration: 5.5 });
        this.hud.showBanner('👁️', '괴물의 시야 방해! 앞이 보이지 않는다!', 2.2);
      } else if (r < 6.8) {
        this.audio.playPathDistortion();
        this.hud.triggerFlash('distort');
        st.shakeTimer = 0.45;
        st.shakeAmp = 0.24;
        this.track.distortAhead(st.seg);
        this.hud.showBanner('🌀', '괴물이 앞길을 기괴하게 변형시켰습니다!', 2.2);
      } else {
        this.audio.playTerrorGaze();
        this.hud.triggerFlash('terror');
        st.stamina = Math.max(0, st.stamina - 16);
        st.dizzyTimer = 1.2;
        this.hud.showBanner('🩸', '등 뒤의 공포스러운 시선! 스태미나 감소!', 2.0);
      }
    }

    _updateDying(dt) {
      const st = this.state;
      st.devourTimer += dt;
      const prog = Math.min(1, st.devourTimer / st.devourDuration);
      // Monster lunges directly into your face!
      st.chaserDist = Math.max(0.22, 1.35 * (1 - prog * 0.85));
      this.hud.drawDevour(prog);

      if (prog >= 1.0) {
        st.hp = 0;
        this.hud.drawDevour(0);
        this._triggerGameOver('어둠의 추격자에게 잡아먹혔습니다!');
      }
    }

    _triggerGameOver(reason) {
      if (this.mode === 'gameover') return;
      this.mode = 'gameover';
      this._exitPointerLock();
      this.audio.setPaused(true);
      this.audio.playGameOver();

      // Update Best Records
      const finalScore = Math.floor(this.state.score);
      if (this.state.elapsed > this.records.bestTime) {
        this.records.bestTime = this.state.elapsed;
      }
      if (finalScore > this.records.bestScore) {
        this.records.bestScore = finalScore;
      }
      this._saveRecords();

      this.goReason.textContent = reason;
      this.goTime.textContent = this.hud.formatTime(this.state.elapsed);
      this.goScore.textContent = finalScore.toLocaleString();
      this.goKills.textContent = String(this.state.kills);
      this.goScreen.classList.remove('hidden');
      this.hud.elCrosshair.classList.add('hidden');
      this.hud.elFpsHint.classList.add('hidden');
    }

    // ==================== GAMEPLAY 3D RENDER ====================
    _renderPlaying() {
      const st = this.state;
      const eng = this.engine;

      const isSliding = st.slideTimer > 0;
      const baseEyeH = isSliding ? 0.58 : 1.64;
      const bobY = st.y <= 0.02 && !isSliding ? Math.sin(st.bobPhase * 2) * 0.065 : 0;
      const pantHeave = st.sprintExhausted ? Math.sin(this.time * 8.5) * 0.032 : 0;
      const shakeX = st.shakeTimer > 0 ? (Math.random() - 0.5) * st.shakeAmp : 0;
      const shakeY = st.shakeTimer > 0 ? (Math.random() - 0.5) * st.shakeAmp : 0;

      const eyePos = [st.wx + shakeX, st.y + baseEyeH + bobY + pantHeave + shakeY, st.wz];

      const viewYaw = st.caughtByChaser ? (st.seg.yaw + Math.PI) : st.playerYaw;
      const viewPitch = st.caughtByChaser ? 0.14 : st.aimPitch;
      const cp = Math.cos(viewPitch);
      const lookFwd = [Math.sin(viewYaw) * cp, Math.sin(viewPitch), -Math.cos(viewYaw) * cp];
      const target = [
        eyePos[0] + lookFwd[0] * 10,
        eyePos[1] + lookFwd[1] * 10,
        eyePos[2] + lookFwd[2] * 10
      ];

      let roll = 0;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) roll += 0.04;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) roll -= 0.04;
      if (isSliding) roll -= 0.14;
      if (st.dizzyTimer > 0) roll += Math.sin(this.time * 12) * 0.14;
      const up = [Math.sin(roll) * Math.cos(viewYaw), Math.cos(roll), Math.sin(roll) * Math.sin(viewYaw)];

      const flashDir = [
        lookFwd[0] + Math.sin(st.bobPhase) * 0.02,
        lookFwd[1] + Math.cos(st.bobPhase * 2) * 0.015,
        lookFwd[2]
      ];
      const ambient = st.muzzleFlashTimer > 0 ? 0.35 : (st.caughtByChaser ? 0.22 : 0.11);
      const tint = st.clockTimer > 0 ? [0.85, 0.72, 1.1] : (st.iceTimer > 0 ? [0.82, 0.96, 1.08] : [1, 1, 1]);
      const heartFovBump = -st.lowHpBeatBump * 3.4;
      const fov = (st.sprinting ? 72 : 66) + heartFovBump;

      const isHellSeg = st.seg && st.seg.type === 'hell';
      const fogCol = isHellSeg ? [0.075, 0.014, 0.012] : [0.025, 0.018, 0.036];
      const fogDens = isHellSeg ? 0.048 : 0.056;

      eng.beginFrame(
        eyePos,
        target,
        up,
        fov,
        fogCol,
        fogDens,
        eyePos,
        flashDir,
        tint,
        ambient,
        this.settings.brightness
      );

      const visible = this.track.collectVisibleSegments(st.seg, 6);
      eng.setLavaLights(this.track.collectLavaLights(visible, st.wx, st.wz, this.time));
      for (const vSeg of visible) {
        this.track.renderSegment(eng, vSeg, this.time);
      }

      if (st.caughtByChaser) {
        // Place Chaser directly in front of the camera lunging straight into the player's face!
        const lungeDist = Math.max(0.85, st.chaserDist + 0.65);
        const mx = st.wx + Math.sin(viewYaw) * lungeDist;
        const mz = st.wz - Math.cos(viewYaw) * lungeDist;
        eng.drawMesh(
          eng.meshes.chaserMonster,
          mx,
          -0.65,
          mz,
          0.18,
          -viewYaw,
          0,
          1.28, 1.28, 1.28,
          [1.1, 0.9, 0.9],
          0.22,
          false
        );
      } else if (st.trail.length > 0) {
        let accum = 0;
        let pose = st.trail[0];
        for (let i = st.trail.length - 1; i > 0; i--) {
          const a = st.trail[i];
          const b = st.trail[i - 1];
          const segD = Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
          if (accum + segD >= st.chaserDist) {
            pose = b;
            break;
          }
          accum += segD;
        }
        const mBob = st.chaserFrozen ? 0 : Math.abs(Math.sin(this.time * 8.5)) * 0.16;
        const mCol = st.chaserFrozen ? [0.55, 0.9, 1.1] : [1, 1, 1];
        eng.drawMesh(
          eng.meshes.chaserMonster,
          pose.pos[0],
          mBob,
          pose.pos[2],
          0.1,
          -pose.yaw + Math.PI,
          0,
          1.12, 1.12, 1.12,
          mCol,
          st.chaserFrozen ? 0.25 : 0.04,
          false
        );
        if (st.chaserFrozen) {
          eng.drawBox(pose.pos[0], 1.5, pose.pos[2], 1.75, 3.1, 1.75, -pose.yaw, [0.5, 0.9, 1.0], 0.45, false);
        }
      }

      for (const r of st.rockets) {
        eng.drawMesh(eng.meshes.explosion, r.pos[0], r.pos[1], r.pos[2], 0, 0, 0, 0.22, 0.22, 0.45, [1.0, 0.45, 0.1], 1.2, false);
      }
      for (const ex of st.explosions) {
        const prog = 1 - ex.life / ex.maxLife;
        const sc = ex.radius * (0.25 + prog * 0.85);
        eng.drawMesh(eng.meshes.explosion, ex.pos[0], ex.pos[1], ex.pos[2], prog * 3, prog * 4, 0, sc, sc, sc, [1.0, 0.4 + (1 - prog) * 0.4, 0.1], 1.4, false);
      }
      for (const sp of st.sparks) {
        eng.drawBox(sp.pos[0], sp.pos[1], sp.pos[2], 0.14, 0.14, 0.14, 0, sp.col, 1.0, false);
      }

      this._renderFirstPersonHands();
    }

    _renderFirstPersonHands() {
      const st = this.state;
      const eng = this.engine;
      eng.beginViewModelPass();

      const bobX = Math.sin(st.bobPhase) * 0.032;
      const bobY = Math.abs(Math.cos(st.bobPhase)) * 0.028;
      const slideDrop = st.slideTimer > 0 ? -0.14 : 0;

      if (st.discardWeapon) {
        const p = 1 - st.discardTimer / (st.discardWeapon === 'bazooka' ? 0.55 : 0.45);
        const mesh = st.discardWeapon === 'bazooka' ? eng.meshes.fpBazooka : eng.meshes.fpPistol;
        eng.drawMesh(
          mesh,
          0.32 - p * 1.15,
          -0.25 + Math.sin(p * Math.PI) * 0.35 - p * 0.5,
          -0.55 - p * 0.3,
          p * 5.0,
          p * 4.0,
          p * 6.5,
          1, 1, 1,
          [0.7, 0.7, 0.7],
          0,
          false
        );
      }

      if (st.activeWeapon === 'pistol' && st.pistolAmmo > 0) {
        const rec = st.recoilTimer > 0 ? (st.recoilTimer / 0.18) : 0;
        eng.drawBox(0.32 + bobX, -0.32 - bobY + slideDrop + rec * 0.04, -0.25 + rec * 0.08, 0.11, 0.11, 0.45, 0.08, [0.88, 0.72, 0.62], 0, false, -0.25 + rec * 0.45, 0);
        eng.drawMesh(
          eng.meshes.fpPistol,
          0.29 + bobX,
          -0.21 - bobY + slideDrop + rec * 0.06,
          -0.48 + rec * 0.09,
          rec * 0.35,
          0.05,
          0,
          1.1, 1.1, 1.1,
          [1, 1, 1],
          0,
          false
        );
        if (st.muzzleFlashTimer > 0) {
          eng.drawMesh(eng.meshes.explosion, 0.28 + bobX, -0.17 - bobY + slideDrop, -0.96, 0, 0, this.time * 20, 0.12, 0.12, 0.18, [1, 0.85, 0.3], 1.5, false);
        }
      } else if (st.activeWeapon === 'bazooka' && st.bazookaAmmo > 0) {
        const rec = st.recoilTimer > 0 ? (st.recoilTimer / 0.3) : 0;
        eng.drawMesh(
          eng.meshes.fpBazooka,
          0.34 + bobX * 0.6,
          -0.2 + bobY * 0.5 + slideDrop,
          -0.36 + rec * 0.18,
          rec * 0.18,
          0.04,
          0,
          1, 1, 1,
          [1, 1, 1],
          0,
          false
        );
        eng.drawBox(0.28 + bobX * 0.6, -0.32 + slideDrop, -0.38 + rec * 0.16, 0.11, 0.12, 0.22, 0, [0.88, 0.72, 0.62], 0, false);
        if (st.muzzleFlashTimer > 0) {
          eng.drawMesh(eng.meshes.explosion, 0.32, -0.18 + slideDrop, -1.35, 0, 0, 0, 0.28, 0.28, 0.32, [1, 0.55, 0.15], 1.5, false);
        }
      } else {
        const swing = Math.sin(st.bobPhase);
        eng.drawBox(-0.38, -0.34 + slideDrop + swing * 0.06, -0.38 - swing * 0.12, 0.12, 0.12, 0.48, -0.15, [0.22, 0.34, 0.48], 0, false, 0.25 + swing * 0.35, 0.1);
        eng.drawBox(-0.34, -0.29 + slideDrop + swing * 0.08, -0.62 - swing * 0.14, 0.11, 0.11, 0.14, -0.15, [0.9, 0.74, 0.64], 0, false);
        eng.drawBox(0.38, -0.34 + slideDrop - swing * 0.06, -0.38 + swing * 0.12, 0.12, 0.12, 0.48, 0.15, [0.22, 0.34, 0.48], 0, false, 0.25 - swing * 0.35, -0.1);
        eng.drawBox(0.34, -0.29 + slideDrop - swing * 0.08, -0.62 + swing * 0.14, 0.11, 0.11, 0.14, 0.15, [0.9, 0.74, 0.64], 0, false);
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.game = new HorrorRunnerGame();

    // PWA Service Worker (runs on https:// or http://localhost so deployed link auto-updates)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }

    // Optional desktop app install button when supported by browser
    let deferredInstallPrompt = null;
    const btnInstall = document.getElementById('btn-install-app');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (btnInstall) btnInstall.classList.remove('hidden');
    });
    if (btnInstall) {
      btnInstall.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice.catch(() => {});
        deferredInstallPrompt = null;
        btnInstall.classList.add('hidden');
      });
    }
  });
})();
