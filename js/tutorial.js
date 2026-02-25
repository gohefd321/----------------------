// ===== 동균전기 - 튜토리얼 시스템 =====

const Tutorial = {
    active: false,
    currentStep: 0,

    steps: [
        {
            title: '⚛️ 동균전기에 오신 것을 환영합니다!',
            text: '당신은 핵발전소의 CEO입니다.\n30년간 발전소를 안전하게 운영하면 승리합니다.\n수익, 안전, 여론 사이의 균형이 핵심입니다.',
            highlight: null,
            action: null,
        },
        {
            title: '🏠 대시보드',
            text: '대시보드에서 원자로 상태를 한눈에 볼 수 있습니다.\n\n• 출력: 높을수록 수익↑, 위험↑\n• 온도/압력: 너무 높으면 사고!\n• 노후도: 시간이 지나면 올라감\n• 🛑 긴급 정지: 위험할 때 사용',
            highlight: 'dashboard',
            action: null,
        },
        {
            title: '▶ 게임 시작하기',
            text: '오른쪽 상단의 ▶ 버튼을 눌러 시간을 흘려보내세요.\n▶▶, ▶▶▶ 으로 속도를 올릴 수 있습니다.\n⏸ 으로 일시정지할 수 있습니다.',
            highlight: 'speed',
            action: null,
        },
        {
            title: '💰 경제 관리',
            text: '경제 탭에서 자금을 관리하세요:\n\n• 예산 배분: 안전/연구/시설/인사 비율 조절\n• 대출: 자금이 부족할 때 대출 가능\n• 투자: 여유 자금으로 수익 창출\n• 보험: 사고 피해를 보상받을 수 있음',
            highlight: 'economy',
            action: () => UI.switchTab('economy'),
        },
        {
            title: '👥 인사 관리',
            text: '직원이 발전소의 핵심입니다:\n\n• 운영부: 사고 확률 감소\n• 안전부: 안전도 증가\n• 연구부: RP 생산 증가\n• 정비부: 노후도 감소\n• 경영부: 수익 증가\n• 홍보부: 여론 회복',
            highlight: 'staff',
            action: () => UI.switchTab('staff'),
        },
        {
            title: '🔬 연구 개발',
            text: '8개 분야의 기술을 연구하세요:\n\n• 원자로: 1세대→4세대→핵융합\n• 냉각, 제어, 방호, 연료, 건설, 자동화, 저장\n\nRP(연구 포인트)는 발전하며 자동 획득됩니다.\n기술마다 선행 조건이 있습니다.',
            highlight: 'research',
            action: () => UI.switchTab('research'),
        },
        {
            title: '🏗️ 시설 건설',
            text: '다양한 시설을 건설해 발전소를 강화하세요:\n\n• 냉각탑: 냉각 능력 향상\n• 비상발전기: 전력 상실 방지\n• 연구동: RP 생산 배율 증가\n• 방호벽: 재난 피해 감소',
            highlight: 'facilities',
            action: () => UI.switchTab('facilities'),
        },
        {
            title: '📊 전력 시장',
            text: '전력 가격은 계절, 수요에 따라 변합니다.\n\n• 여름/겨울: 전력 수요 급증 → 가격↑\n• 계약 체결로 안정적 보너스 확보\n• 단, 출력 미달 시 페널티가 있습니다!',
            highlight: 'market',
            action: () => UI.switchTab('market'),
        },
        {
            title: '🏛️ 정치·외교',
            text: '여론과 정부 신뢰를 관리하세요:\n\n• 여론 0 또는 정부 신뢰 0 → 게임 오버!\n• 로비로 정부 관계 개선 가능\n• 정기적으로 선거가 열림\n• 안전 점검은 미니게임으로 진행',
            highlight: 'politics',
            action: () => UI.switchTab('politics'),
        },
        {
            title: '🎮 미니게임',
            text: '게임 중 다양한 미니게임이 등장합니다:\n\n• 🚨 사고 대응: 올바른 순서로 조치\n• 🔍 안전 점검: 체크리스트 확인\n• ⚖️ 제어봉 조절: 출력 맞추기\n• 🤝 외교 협상: 대화로 관계 관리',
            highlight: null,
            action: null,
        },
        {
            title: '⭐ 명성·환생',
            text: '게임이 끝나면 환생할 수 있습니다!\n\n• 명성 포인트 획득\n• 영구 업그레이드 구매 (다음 회차 적용)\n• 29개 업적 달성에 도전하세요',
            highlight: 'prestige',
            action: () => UI.switchTab('prestige'),
        },
        {
            title: '⚠️ 게임 오버 조건',
            text: '다음 상황이 되면 게임 오버입니다:\n\n• ☢️ 멜트다운 (온도 초과)\n• 💸 파산 (자금 -50,000 이하)\n• 🏛️ 정부 폐쇄 명령 (신뢰 0)\n• 📢 여론 붕괴 (여론 0)\n\n조심하면서 30년을 버텨보세요!',
            highlight: null,
            action: () => UI.switchTab('dashboard'),
        },
        {
            title: '🚀 시작합니다!',
            text: '▶ 버튼을 눌러 게임을 시작하세요.\n\n팁: 처음엔 출력을 30~50%로 유지하고,\nRP가 모이면 기술을 연구하세요.\n직원도 꾸준히 채용하는 것이 좋습니다.\n\n행운을 빕니다, CEO님! 🎉',
            highlight: 'dashboard',
            action: () => UI.switchTab('dashboard'),
        },
    ],

    start() {
        this.active = true;
        this.currentStep = 0;
        GameState.paused = true;
        UI.updateSpeedButtons();
        this.render();
    },

    next() {
        this.currentStep++;
        if (this.currentStep >= this.steps.length) {
            this.end();
            return;
        }
        const step = this.steps[this.currentStep];
        if (step.action) step.action();
        this.render();
    },

    prev() {
        if (this.currentStep > 0) {
            this.currentStep--;
            const step = this.steps[this.currentStep];
            if (step.action) step.action();
            this.render();
        }
    },

    skip() {
        this.end();
    },

    end() {
        this.active = false;
        const overlay = document.getElementById('minigame-overlay');
        overlay.classList.remove('visible');
        overlay.innerHTML = '';
        UI.switchTab('dashboard');
        // 튜토리얼 끝나면 지역 선택
        setTimeout(() => UI.showRegionSelect(), 300);
    },

    render() {
        const step = this.steps[this.currentStep];
        const overlay = document.getElementById('minigame-overlay');
        overlay.classList.add('visible');

        const isFirst = this.currentStep === 0;
        const isLast = this.currentStep === this.steps.length - 1;

        overlay.innerHTML = `
        <div class="mg-content tutorial-content">
            <div class="tut-progress">
                <div class="tut-progress-bar" style="width:${((this.currentStep + 1) / this.steps.length) * 100}%"></div>
            </div>
            <div class="tut-step-count">${this.currentStep + 1} / ${this.steps.length}</div>
            <h2 class="tut-title">${step.title}</h2>
            <div class="tut-text">${step.text.split('\n').map(l => l ? `<p>${l}</p>` : '<br>').join('')}</div>
            <div class="tut-buttons">
                ${!isFirst ? '<button class="btn-sm btn-secondary" id="tut-prev">◀ 이전</button>' : '<span></span>'}
                <button class="btn-sm btn-secondary" id="tut-skip">건너뛰기</button>
                <button class="btn-sm btn-primary" id="tut-next">${isLast ? '✅ 시작하기' : '다음 ▶'}</button>
            </div>
        </div>`;

        document.getElementById('tut-next')?.addEventListener('click', () => this.next());
        document.getElementById('tut-prev')?.addEventListener('click', () => this.prev());
        document.getElementById('tut-skip')?.addEventListener('click', () => this.skip());
    },
};
