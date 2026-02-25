// ===== 동균전기 - 메인 게임 루프 (Phase 3) =====

const Game = {
    VERSION: 'v0.4.0-gamma',
    tickInterval: null,
    baseTickRate: 1000,
    lastLogCount: 0,
    _mgRenderedId: null,

    init() {
        SFX.init();
        GameState.reset();
        ExternalSystem.reset();
        ScandalSystem.reset();
        UI.init();
        this.startLoop();
        SaveSystem.startAutoSave();

        GameState.addLog('info', '⚛️ 동균전기에 오신 것을 환영합니다.');
        GameState.addLog('info', '💡 ▶ 버튼으로 시작하세요. 탭을 클릭해 다양한 시스템을 관리하세요.');
        UI.update();

        SFX.play('startup');

        // 첫 실행 시 모드 선택 → 튜토리얼 → 지역 선택
        if (GameState.prestige.totalRuns === 0) {
            UI.showModeSelect();
        } else {
            UI.showRegionSelect();
        }
    },

    startLoop() {
        if (this.tickInterval) clearInterval(this.tickInterval);
        this.tickInterval = setInterval(() => this.tick(), 50);
    },

    tickAccumulator: 0,

    tick() {
        if (GameState.paused || GameState.gameOver) {
            if (Minigames.active && this._mgRenderedId !== Minigames.active) {
                this._mgRenderedId = Minigames.active;
                UI.renderMinigame();
            }
            if (!Minigames.active && this._mgRenderedId) {
                this._mgRenderedId = null;
            }
            return;
        }

        this.tickAccumulator += 50 * GameState.speed;
        while (this.tickAccumulator >= this.baseTickRate) {
            this.tickAccumulator -= this.baseTickRate;
            this.gameTick();
        }
        UI.update();
    },

    gameTick() {
        if (GameState.sandbox) {
            // 샌드박스: 무한 자금, 사고 없음
            if (GameState.money < 100000) GameState.money = 200000;
        }

        GameState.day++;
        const oldYear = GameState.year;
        GameState.year = Math.ceil(GameState.day / 365);

        // 핵심 시스템
        Reactor.update();
        Economy.update();
        StaffSystem.update();
        FacilitySystem.update();
        MarketSystem.update();
        if (!GameState.sandbox) {
            AccidentSystem.check();
        }
        ExternalSystem.update();
        ReputationSystem.update();
        ScandalSystem.update();
        if (!GameState.sandbox) {
            Achievements.check();
        }

        // 자동운전 (auto_full 기술 해금 시)
        if (GameState.hasTech('auto_autonomous')) {
            this.autoOperate();
        }

        if (GameState.year > oldYear) {
            GameState.addLog('info', `🎉 ${GameState.year}년차 시작!`);
        }

        this.syncLogs();

        if (GameState.gameOver) {
            GameState.paused = true;
            SFX.play(GameState.victory ? 'victory' : 'gameover');
            UI.showGameOver();
        }

        // 미니게임 주기적 트리거
        if (GameState.day % 60 === 0 && !Minigames.active && Math.random() < 0.3 && !GameState.sandbox) {
            const types = ['controlrod'];
            // 추가 미니게임이 있으면 랜덤 선택
            if (GameState.day > 100) types.push('pipe', 'shielding', 'trading', 'maintenance', 'paperwork');
            const type = types[Math.floor(Math.random() * types.length)];
            switch (type) {
                case 'controlrod': Minigames.startControlRod(); break;
                case 'pipe': Minigames.startPipePuzzle(); break;
                case 'shielding': Minigames.startShieldingGame(); break;
                case 'trading': Minigames.startTradingGame(); break;
                case 'maintenance': Minigames.startMaintenanceGame(); break;
                case 'paperwork': Minigames.startPaperworkGame(); break;
            }
            this._mgRenderedId = Minigames.active;
            UI.renderMinigame();
            SFX.play('minigame');
        }
    },

    // === 자동운전 ===
    autoOperate() {
        const r = GameState.reactor;
        // 온도 관리
        if (r.temperature > 450 && !r.scrammed) {
            Reactor.decreaseOutput(5);
        } else if (r.temperature < 250 && r.output < 80) {
            Reactor.increaseOutput(2);
        }
        // 긴급 스크램
        if (r.temperature > r.meltdownTemp - 100 && !r.scrammed) {
            Reactor.scram();
        }
        // 자동 재가동
        if (r.scrammed && r.temperature < 200) {
            Reactor.restart();
        }
    },

    syncLogs() {
        this.lastLogCount = GameState.eventLog.length;
    },
};

window.addEventListener('DOMContentLoaded', () => {
    Game.init();
});
