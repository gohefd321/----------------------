// ===== 동균전기 - 시설 관리 시스템 =====

const FacilitySystem = {
    // 시설 데이터
    facilities: {
        coolingTower: {
            name: '냉각탑', icon: '🏗️', maxLevel: 5,
            costs: [8000, 15000, 25000, 40000, 60000],
            buildDays: [30, 45, 60, 90, 120],
            desc: ['기본 냉각탑', '확장 냉각탑', '대형 냉각탑', '첨단 냉각탑', '극초대형 냉각탑'],
            effect: '냉각 능력 +20% / 레벨',
        },
        emergencyGenerator: {
            name: '비상발전기', icon: '⚡', maxLevel: 3,
            costs: [5000, 12000, 25000],
            buildDays: [20, 30, 45],
            desc: ['디젤 발전기', '이중 비상 전원', '독립 전원 시스템'],
            effect: '전력 상실 사고 확률 감소',
        },
        researchLab: {
            name: '연구동', icon: '🔬', maxLevel: 4,
            costs: [10000, 20000, 35000, 50000],
            buildDays: [40, 60, 80, 100],
            desc: ['기초 연구실', '응용 연구소', '첨단 연구센터', '국립 핵연구원'],
            effect: 'RP 생산 +30% / 레벨',
        },
        office: {
            name: '사무동', icon: '🏢', maxLevel: 3,
            costs: [6000, 15000, 30000],
            buildDays: [25, 40, 60],
            desc: ['기본 사무실', '오피스 빌딩', '통합 관리센터'],
            effect: '경영 효율 +15% / 인력 +5명 수용',
        },
        barrier: {
            name: '방호벽', icon: '🧱', maxLevel: 4,
            costs: [12000, 25000, 40000, 60000],
            buildDays: [45, 60, 90, 120],
            desc: ['콘크리트 방벽', '강화 방벽', '면진 설계 방벽', '종합 재난 방호'],
            effect: '재난 피해 -25% / 레벨',
        },
        wasteStorage: {
            name: '폐기물 저장소', icon: '☢️', maxLevel: 3,
            costs: [8000, 18000, 35000],
            buildDays: [30, 50, 70],
            desc: ['임시 저장소', '중간 저장 시설', '영구 처분장'],
            effect: '환경 부담금 감소, 여론 개선',
        },
    },

    // 매일 업데이트
    update() {
        this.processConstruction();
    },

    // 건설 진행
    processConstruction() {
        const queue = GameState.facilities.constructionQueue;
        for (let i = queue.length - 1; i >= 0; i--) {
            queue[i].daysLeft--;
            if (queue[i].daysLeft <= 0) {
                const item = queue.splice(i, 1)[0];
                GameState.facilities[item.key] = item.targetLevel;
                GameState.stats.facilitiesBuilt++;
                const fac = this.facilities[item.key];
                GameState.addLog('facility', `🏗️ [${fac.name}] Lv.${item.targetLevel} 건설 완료!`);
            }
        }
    },

    // 건설 시작
    build(facKey) {
        const fac = this.facilities[facKey];
        if (!fac) return { success: false, msg: '잘못된 시설' };

        const currentLevel = GameState.facilities[facKey] || 0;
        if (currentLevel >= fac.maxLevel) return { success: false, msg: '최대 레벨 도달' };

        // 이미 건설 중인지 확인
        if (GameState.facilities.constructionQueue.some(q => q.key === facKey)) {
            return { success: false, msg: '이미 건설 중입니다' };
        }

        const cost = fac.costs[currentLevel];
        if (GameState.money < cost) return { success: false, msg: `자금 부족 (${cost.toLocaleString()}만원 필요)` };

        GameState.money -= cost;
        GameState.facilities.constructionQueue.push({
            key: facKey,
            targetLevel: currentLevel + 1,
            daysLeft: fac.buildDays[currentLevel],
            totalDays: fac.buildDays[currentLevel],
        });

        GameState.addLog('facility', `🏗️ [${fac.name}] Lv.${currentLevel + 1} 건설 시작 (${fac.buildDays[currentLevel]}일)`);
        return { success: true, msg: `${fac.name} 건설 시작` };
    },

    // 유지비 계산
    getMaintenanceCost() {
        let cost = 0;
        for (const [key, fac] of Object.entries(this.facilities)) {
            const level = GameState.facilities[key] || 0;
            cost += level * 50; // 레벨당 기본 유지비
        }
        return cost;
    },

    // 방호벽 피해 감소율
    getBarrierReduction() {
        return (GameState.facilities.barrier || 0) * 0.25;
    },

    // 비상발전기 효과
    hasEmergencyPower() {
        return (GameState.facilities.emergencyGenerator || 0) >= 1;
    },
};
