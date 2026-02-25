// ===== 동균전기 - 인사 관리 시스템 =====

const StaffSystem = {
    // 부서 정보
    deptInfo: {
        operations: { name: '⚙️ 운영부', icon: '⚙️', desc: '원자로 운전 및 조작', baseSalary: 400, effect: '사고 확률 감소' },
        safety: { name: '🛡️ 안전부', icon: '🛡️', desc: '안전 관리 및 대응', baseSalary: 450, effect: '안전도 증가' },
        research: { name: '🔬 연구부', icon: '🔬', desc: '기술 연구 개발', baseSalary: 500, effect: 'RP 생산 증가' },
        maintenance: { name: '🔧 정비부', icon: '🔧', desc: '설비 정비 및 수리', baseSalary: 380, effect: '노후도 감소' },
        management: { name: '📋 경영부', icon: '📋', desc: '재무 및 경영 관리', baseSalary: 550, effect: '수익 증가' },
        pr: { name: '📢 홍보부', icon: '📢', desc: '언론 대응 및 여론 관리', baseSalary: 420, effect: '여론 회복' },
    },

    // 매일 업데이트
    update() {
        this.applyEffects();
        this.updateMorale();
        this.processTraining();
        this.checkUnionEvent();
    },

    // 부서 효과 적용
    applyEffects() {
        const depts = GameState.staff.departments;

        // 운영부: 사고 확률 감소 (스킬 반영)
        // → AccidentSystem에서 참조

        // 안전부: 안전도 보너스
        const safetyBonus = depts.safety.count * (depts.safety.skill / 100) * 2;
        // → Reactor.calculateStats에서 참조

        // 정비부: 노후도 감소
        const maintPower = depts.maintenance.count * (depts.maintenance.skill / 100) * 0.001;
        GameState.reactor.aging = Math.max(0, GameState.reactor.aging - maintPower);

        // 홍보부: 여론 회복
        const prPower = depts.pr.count * (depts.pr.skill / 100) * 0.02;
        GameState.politics.publicOpinion = Math.min(100, GameState.politics.publicOpinion + prPower);
        GameState.politics.mediaRelations = Math.min(100, GameState.politics.mediaRelations + prPower * 0.5);
    },

    // 사기 업데이트
    updateMorale() {
        const depts = GameState.staff.departments;
        let totalMorale = 0;
        let totalCount = 0;

        for (const [key, dept] of Object.entries(depts)) {
            const info = this.deptInfo[key];
            // 급여 만족도
            const salaryFactor = dept.count > 0 ? 0.01 : 0;
            // 예산 배분 영향
            const budgetFactor = (GameState.economy.budget.staff / 25 - 1) * 0.02;
            // 사고 영향
            const accidentFactor = GameState.stats.daysWithoutAccident > 30 ? 0.01 : -0.02;

            dept.morale = Math.max(10, Math.min(100,
                dept.morale + salaryFactor + budgetFactor + accidentFactor
            ));

            totalMorale += dept.morale * dept.count;
            totalCount += dept.count;
        }

        GameState.staff.avgMorale = totalCount > 0 ? Math.round(totalMorale / totalCount) : 50;
    },

    // 교육 훈련 처리
    processTraining() {
        if (GameState.staff.trainingBudget <= 0) return;
        if (GameState.day % 7 !== 0) return; // 주 1회

        const budgetPerDept = GameState.staff.trainingBudget / 6;
        for (const dept of Object.values(GameState.staff.departments)) {
            if (dept.count === 0) continue;
            const skillGain = Math.min(0.5, budgetPerDept / (dept.count * 200));
            dept.skill = Math.min(100, dept.skill + skillGain);
        }
    },

    // 노조 이벤트
    checkUnionEvent() {
        if (GameState.day % 180 !== 0) return;
        if (GameState.staff.avgMorale < 40 && GameState.staff.unionStrength > 50) {
            GameState.addLog('staff', '✊ 노조가 임금 인상을 요구합니다!');
            GameState.staff.unionStrength += 10;
            // 파업 위험
            if (GameState.staff.avgMorale < 25) {
                GameState.addLog('staff', '🚫 노조 파업! 운영 효율 50% 감소 (7일)');
                GameState.reactor.efficiency *= 0.5;
                setTimeout(() => { GameState.reactor.efficiency *= 2; }, 7000);
            }
        }
    },

    // 직원 고용
    hire(deptKey, count = 1) {
        const dept = GameState.staff.departments[deptKey];
        if (!dept) return { success: false, msg: '존재하지 않는 부서' };
        const info = this.deptInfo[deptKey];
        const cost = info.baseSalary * count * 3; // 採用비용 = 급여 3개월분
        if (GameState.money < cost) return { success: false, msg: `채용 비용 부족 (${cost.toLocaleString()}만원 필요)` };

        GameState.money -= cost;
        dept.count += count;
        dept.skill = Math.max(20, dept.skill - 2); // 신입은 평균 스킬 낮춤
        GameState.stats.staffHired += count;
        GameState.addLog('staff', `👤 [${info.name}] ${count}명 채용 (비용: ${cost.toLocaleString()}만원)`);
        return { success: true, msg: `${info.name} ${count}명 채용 완료` };
    },

    // 직원 해고
    fire(deptKey, count = 1) {
        const dept = GameState.staff.departments[deptKey];
        if (!dept || dept.count < count) return { success: false, msg: '해고할 직원 부족' };
        const info = this.deptInfo[deptKey];
        dept.count -= count;
        dept.morale -= 10;
        GameState.politics.publicOpinion -= 2;
        GameState.addLog('staff', `👤 [${info.name}] ${count}명 해고`);
        return { success: true, msg: `${info.name} ${count}명 해고` };
    },

    // 급여 계산
    calculateTotalSalary() {
        let total = 0;
        for (const [key, dept] of Object.entries(GameState.staff.departments)) {
            const info = this.deptInfo[key];
            total += dept.count * info.baseSalary / 30; // 일할 계산
        }
        return Math.floor(total);
    },

    // 총 직원 수
    getTotalStaff() {
        return Object.values(GameState.staff.departments).reduce((s, d) => s + d.count, 0);
    },

    // 안전 보너스 (외부에서 참조)
    getSafetyBonus() {
        const d = GameState.staff.departments.safety;
        return d.count * (d.skill / 100) * 2;
    },

    // 운영 보너스 (외부에서 참조)
    getOperationsBonus() {
        const d = GameState.staff.departments.operations;
        return d.count * (d.skill / 100) * 0.5;
    },

    // 경영 보너스 (매출 증가)
    getManagementBonus() {
        const d = GameState.staff.departments.management;
        return 1 + d.count * (d.skill / 100) * 0.02;
    },

    // 교육 예산 설정
    setTrainingBudget(amount) {
        GameState.staff.trainingBudget = Math.max(0, Math.min(GameState.money * 0.1, amount));
    },
};
