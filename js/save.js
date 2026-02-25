// ===== 동균전기 - 세이브/로드 시스템 (3슬롯 + 자동저장) =====

const SaveSystem = {
    SLOTS: 3,
    AUTO_KEY: 'dge_auto',
    SLOT_PREFIX: 'dge_slot_',
    AUTO_INTERVAL: 300000, // 5분
    _autoTimer: null,

    // === 저장 ===
    save(slot) {
        const data = {
            version: Game.VERSION,
            timestamp: Date.now(),
            day: GameState.day,
            year: GameState.year,
            money: GameState.money,
            region: GameState.region,
            // 전체 상태 직렬화
            state: this._serialize(),
        };
        const key = slot === 'auto' ? this.AUTO_KEY : this.SLOT_PREFIX + slot;
        try {
            localStorage.setItem(key, JSON.stringify(data));
            SFX.play('save');
            return { success: true, msg: `슬롯 ${slot === 'auto' ? '자동' : slot} 저장 완료` };
        } catch (e) {
            return { success: false, msg: '저장 실패: 용량 초과' };
        }
    },

    // === 불러오기 ===
    load(slot) {
        const key = slot === 'auto' ? this.AUTO_KEY : this.SLOT_PREFIX + slot;
        const raw = localStorage.getItem(key);
        if (!raw) return { success: false, msg: '저장 데이터 없음' };
        try {
            const data = JSON.parse(raw);
            this._deserialize(data.state);
            SFX.play('save');
            return { success: true, msg: `슬롯 ${slot === 'auto' ? '자동' : slot} 불러오기 완료` };
        } catch (e) {
            return { success: false, msg: '불러오기 실패: 데이터 손상' };
        }
    },

    // === 슬롯 정보 ===
    getSlotInfo(slot) {
        const key = slot === 'auto' ? this.AUTO_KEY : this.SLOT_PREFIX + slot;
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        try {
            const d = JSON.parse(raw);
            return {
                day: d.day, year: d.year, money: d.money, region: d.region,
                version: d.version, timestamp: d.timestamp,
                date: new Date(d.timestamp).toLocaleString('ko-KR'),
            };
        } catch { return null; }
    },

    // === 삭제 ===
    deleteSlot(slot) {
        const key = slot === 'auto' ? this.AUTO_KEY : this.SLOT_PREFIX + slot;
        localStorage.removeItem(key);
    },

    // === 자동 저장 시작 ===
    startAutoSave() {
        if (this._autoTimer) clearInterval(this._autoTimer);
        this._autoTimer = setInterval(() => {
            if (!GameState.paused && !GameState.gameOver) {
                this.save('auto');
            }
        }, this.AUTO_INTERVAL);
    },

    // === 직렬화 ===
    _serialize() {
        return {
            money: GameState.money,
            researchPoints: GameState.researchPoints,
            day: GameState.day,
            year: GameState.year,
            speed: GameState.speed,
            paused: GameState.paused,
            gameOver: GameState.gameOver,
            victory: GameState.victory,
            gameOverReason: GameState.gameOverReason,
            region: GameState.region,
            greedLevel: GameState.greedLevel,
            reactor: { ...GameState.reactor },
            economy: JSON.parse(JSON.stringify(GameState.economy)),
            staff: JSON.parse(JSON.stringify(GameState.staff)),
            facilities: JSON.parse(JSON.stringify(GameState.facilities)),
            market: JSON.parse(JSON.stringify(GameState.market)),
            politics: { ...GameState.politics },
            prestige: { ...GameState.prestige },
            achievements: { ...GameState.achievements },
            unlockedTechs: [...GameState.unlockedTechs],
            accidentLog: GameState.accidentLog.slice(0, 20),
            eventLog: GameState.eventLog.slice(0, 50),
            stats: { ...GameState.stats },
            activeTab: GameState.activeTab,
            sandbox: GameState.sandbox || false,
        };
    },

    _deserialize(s) {
        if (!s) return;
        GameState.money = s.money ?? 50000;
        GameState.researchPoints = s.researchPoints ?? 0;
        GameState.day = s.day ?? 1;
        GameState.year = s.year ?? 1;
        GameState.speed = s.speed ?? 1;
        GameState.paused = true; // 로드 후 항상 일시정지
        GameState.gameOver = s.gameOver ?? false;
        GameState.victory = s.victory ?? false;
        GameState.gameOverReason = s.gameOverReason ?? '';
        GameState.region = s.region ?? 'stable';
        GameState.greedLevel = s.greedLevel ?? 0;
        GameState.sandbox = s.sandbox ?? false;
        GameState.history = { temp: [], pressure: [], risk: [] };
        if (s.reactor) Object.assign(GameState.reactor, s.reactor);
        if (s.economy) GameState.economy = s.economy;
        if (s.staff) GameState.staff = s.staff;
        if (s.facilities) GameState.facilities = s.facilities;
        if (s.market) GameState.market = s.market;
        if (s.politics) Object.assign(GameState.politics, s.politics);
        if (s.prestige) Object.assign(GameState.prestige, s.prestige);
        if (s.achievements) GameState.achievements = s.achievements;
        if (s.unlockedTechs) GameState.unlockedTechs = s.unlockedTechs;
        if (s.accidentLog) GameState.accidentLog = s.accidentLog;
        if (s.eventLog) GameState.eventLog = s.eventLog;
        if (s.stats) Object.assign(GameState.stats, s.stats);
        GameState.activeTab = s.activeTab ?? 'dashboard';
        // UI 갱신
        UI.renderAllTabs();
        UI.updateSpeedButtons();
        UI.switchTab(GameState.activeTab);
    },
};
