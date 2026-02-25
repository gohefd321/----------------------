// ===== 동균전기 - 프레스티지/환생 시스템 =====

const PrestigeSystem = {
    // 영구 업그레이드 목록
    upgrades: {
        startingMoney: { name: '초기 자금 증가', desc: '+10,000만원 / 레벨', maxLevel: 10, cost: [1, 2, 3, 5, 8, 12, 18, 25, 35, 50], perLevel: 10000 },
        startingRP: { name: '초기 RP', desc: '+50 RP / 레벨', maxLevel: 5, cost: [2, 4, 8, 15, 25], perLevel: 50 },
        rpMultiplier: { name: 'RP 획득 배율', desc: '+10% / 레벨', maxLevel: 10, cost: [1, 2, 4, 7, 11, 16, 22, 30, 40, 55], perLevel: 0.1 },
        safetyBonus: { name: '기본 안전도', desc: '+5 / 레벨', maxLevel: 8, cost: [2, 3, 5, 8, 12, 18, 25, 35], perLevel: 5 },
        revenueMultiplier: { name: '수익 배율', desc: '+5% / 레벨', maxLevel: 10, cost: [1, 3, 5, 8, 12, 17, 23, 30, 40, 55], perLevel: 0.05 },
        agingReduction: { name: '노후도 감소', desc: '-10% / 레벨', maxLevel: 5, cost: [3, 6, 10, 16, 25], perLevel: 0.1 },
        staffDiscount: { name: '채용 할인', desc: '-10% / 레벨', maxLevel: 5, cost: [2, 4, 7, 11, 18], perLevel: 0.1 },
        techDiscount: { name: '연구 할인', desc: '-5% / 레벨', maxLevel: 5, cost: [3, 5, 9, 14, 22], perLevel: 0.05 },
    },

    // 명성 포인트 계산
    calculatePrestigePoints() {
        let points = 0;
        const s = GameState.stats;
        points += Math.floor(GameState.year / 3); // 3년마다 1점
        points += Math.floor(s.totalRevenue / 100000); // 수익 10만당 1점
        points += Math.floor(s.maxDaysWithoutAccident / 100); // 무사고 100일당 1점
        points += s.techsResearched; // 연구당 1점
        if (GameState.victory) points *= 2; // 승리 보너스
        points += Math.floor(s.minigamesWon / 3); // 미니게임 3승당 1점
        return Math.max(1, points);
    },

    // 환생 실행
    prestige() {
        const pts = this.calculatePrestigePoints();
        GameState.prestige.points += pts;
        GameState.prestige.totalRuns++;
        if (GameState.year > GameState.prestige.highestYear) {
            GameState.prestige.highestYear = GameState.year;
        }
        if (GameState.stats.totalRevenue > GameState.prestige.bestRevenue) {
            GameState.prestige.bestRevenue = GameState.stats.totalRevenue;
        }
        return pts;
    },

    // 영구 업그레이드 구매
    buyUpgrade(upgradeId) {
        const upgrade = this.upgrades[upgradeId];
        if (!upgrade) return { success: false, msg: '잘못된 업그레이드' };

        const currentLevel = GameState.prestige.permanentUpgrades[upgradeId] || 0;
        if (currentLevel >= upgrade.maxLevel) return { success: false, msg: '최대 레벨' };

        const cost = upgrade.cost[currentLevel];
        if (GameState.prestige.points < cost) return { success: false, msg: `명성 포인트 부족 (${cost}P 필요)` };

        GameState.prestige.points -= cost;
        GameState.prestige.permanentUpgrades[upgradeId] = currentLevel + 1;
        return { success: true, msg: `${upgrade.name} Lv.${currentLevel + 1} 구매!` };
    },

    // 업그레이드 레벨 조회
    getLevel(upgradeId) {
        return GameState.prestige.permanentUpgrades[upgradeId] || 0;
    },

    // 업그레이드 값 조회
    getValue(upgradeId) {
        const upgrade = this.upgrades[upgradeId];
        if (!upgrade) return 0;
        return this.getLevel(upgradeId) * upgrade.perLevel;
    },
};

// ===== 업적 시스템 =====
const Achievements = {
    defs: {
        // 기본
        first_day: { name: '첫 출근', desc: '게임을 시작하다', icon: '🌅', secret: false },
        first_rp: { name: '연구의 시작', desc: 'RP를 100 획득', icon: '🔬', secret: false },
        first_tech: { name: '기술 개발', desc: '기술을 처음 연구하다', icon: '💡', secret: false },
        year_1: { name: '1주년', desc: '1년을 운영하다', icon: '🎉', secret: false },
        year_5: { name: '5년 운영', desc: '5년을 운영하다', icon: '🏅', secret: false },
        year_10: { name: '10년 운영', desc: '10년을 운영하다', icon: '🏆', secret: false },
        year_30: { name: '전설의 CEO', desc: '30년 운영 성공!', icon: '👑', secret: false },

        // 경제
        rich: { name: '부자', desc: '자금 100,000만원 보유', icon: '💰', secret: false },
        mega_rich: { name: '재벌', desc: '자금 500,000만원 보유', icon: '💎', secret: false },
        investor: { name: '투자자', desc: '투자 수익 50,000만원 달성', icon: '📈', secret: false },
        debt_free: { name: '무차입', desc: '대출 없이 10년 운영', icon: '🏦', secret: false },

        // 안전
        safe_100: { name: '안전 100일', desc: '100일 무사고', icon: '🛡️', secret: false },
        safe_365: { name: '안전 1년', desc: '365일 무사고', icon: '🎖️', secret: false },
        safe_1000: { name: '안전 마스터', desc: '1000일 무사고', icon: '🏅', secret: false },
        meltdown_survivor: { name: '불사조', desc: '멜트다운 직전에서 생존', icon: '🔥', secret: true },
        zero_accident: { name: '완벽한 안전', desc: '사고 0건으로 30년', icon: '✨', secret: true },

        // 직원
        full_staff: { name: '완전 고용', desc: '모든 부서 10명 이상', icon: '👥', secret: false },
        expert_team: { name: '전문가 집단', desc: '모든 부서 스킬 80+', icon: '🎓', secret: false },
        union_peace: { name: '노사 평화', desc: '노조 파업 없이 10년', icon: '🤝', secret: false },

        // 기술
        gen3_reactor: { name: '3세대', desc: '3세대 원자로 해금', icon: '⚛️', secret: false },
        gen4_reactor: { name: '4세대', desc: '4세대 원자로 해금', icon: '🔮', secret: false },
        fusion: { name: '핵융합', desc: '핵융합 기술 해금', icon: '🌟', secret: true },
        all_tech: { name: '전지전능', desc: '모든 기술 해금', icon: '🧠', secret: true },

        // 시설
        mega_plant: { name: '메가 플랜트', desc: '모든 시설 최대 레벨', icon: '🏗️', secret: false },

        // 미니게임
        minigame_10: { name: '미니게임 고수', desc: '미니게임 10회 성공', icon: '🎮', secret: false },
        minigame_perfect: { name: '완벽한 대응', desc: '사고 대응 만점', icon: '💯', secret: true },

        // 프레스티지
        prestige_1: { name: '환생', desc: '첫 환생', icon: '♻️', secret: false },
        prestige_5: { name: '윤회', desc: '5회 환생', icon: '🔄', secret: false },
        prestige_100p: { name: '명성 100', desc: '명성 포인트 100 도달', icon: '⭐', secret: false },
    },

    // 업적 체크 (매 틱)
    check() {
        const s = GameState.stats;
        const unlock = (id) => {
            if (GameState.achievements[id]) return;
            GameState.achievements[id] = { unlockedAt: GameState.day, run: GameState.prestige.totalRuns };
            const def = this.defs[id];
            GameState.addLog('achievement', `🏆 업적 달성! [${def.name}] - ${def.desc}`);
        };

        // 시간
        if (GameState.day >= 1) unlock('first_day');
        if (GameState.year >= 1) unlock('year_1');
        if (GameState.year >= 5) unlock('year_5');
        if (GameState.year >= 10) unlock('year_10');
        if (GameState.victory) unlock('year_30');

        // RP
        if (GameState.researchPoints >= 100 || s.techsResearched > 0) unlock('first_rp');
        if (s.techsResearched > 0) unlock('first_tech');

        // 경제
        if (GameState.money >= 100000) unlock('rich');
        if (GameState.money >= 500000) unlock('mega_rich');

        // 안전
        if (s.maxDaysWithoutAccident >= 100) unlock('safe_100');
        if (s.maxDaysWithoutAccident >= 365) unlock('safe_365');
        if (s.maxDaysWithoutAccident >= 1000) unlock('safe_1000');
        if (GameState.reactor.temperature > GameState.reactor.meltdownTemp * 0.9 && !GameState.gameOver) unlock('meltdown_survivor');
        if (GameState.victory && s.totalAccidents === 0) unlock('zero_accident');

        // 직원
        const depts = Object.values(GameState.staff.departments);
        if (depts.every(d => d.count >= 10)) unlock('full_staff');
        if (depts.every(d => d.skill >= 80)) unlock('expert_team');

        // 기술
        if (GameState.hasTech('reactor_gen3')) unlock('gen3_reactor');
        if (GameState.hasTech('reactor_fast') || GameState.hasTech('reactor_smr') || GameState.hasTech('reactor_htgr') || GameState.hasTech('reactor_sodium')) unlock('gen4_reactor');
        if (GameState.hasTech('reactor_fusion')) unlock('fusion');

        // 미니게임
        if (s.minigamesWon >= 10) unlock('minigame_10');

        // 프레스티지
        if (GameState.prestige.totalRuns >= 1) unlock('prestige_1');
        if (GameState.prestige.totalRuns >= 5) unlock('prestige_5');
        if (GameState.prestige.points >= 100) unlock('prestige_100p');
    },

    // 달성률
    getProgress() {
        const total = Object.keys(this.defs).length;
        const unlocked = Object.keys(GameState.achievements).length;
        return { total, unlocked, percent: Math.round(unlocked / total * 100) };
    },
};
