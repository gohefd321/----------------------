// ===== 동균전기 - 원자로/발전 시스템 (확장) =====

const Reactor = {
    pricePerMW: 8,
    _lastAgingWarn: 0,

    update() {
        const r = GameState.reactor;
        if (r.scrammed) {
            r.temperature = Math.max(100, r.temperature - 5);
            r.pressure = Math.max(50, r.pressure - 3);
            this.recordHistory();
            return;
        }
        this.calculateStats();

        // 온도/압력 물리
        const coolingPower = this.getCoolingPower();
        const heatGen = r.output * 2.5;
        r.temperature += (heatGen - coolingPower) * 0.1;
        r.temperature = Math.max(150, Math.round(r.temperature * 10) / 10);

        const targetP = 50 + (r.temperature / 600) * 200;
        r.pressure += (targetP - r.pressure) * 0.05;
        r.pressure = Math.max(50, Math.round(r.pressure * 10) / 10);

        // 노후도 (정비부 + 프레스티지 감소)
        const agingRate = (0.003 + (r.output / 100) * 0.002) * (1 - PrestigeSystem.getValue('agingReduction'));
        const robotReduction = GameState.hasTech('auto_robot') ? 0.5 : 1;
        r.aging = Math.min(100, r.aging + agingRate * robotReduction);
        r.aging = Math.round(r.aging * 1000) / 1000;

        // 🔥 탐욕 게이지
        this.updateGreed();

        // 🔧 노후도 임계점
        this.checkAgingThresholds();

        // 무사고 카운트
        GameState.stats.daysWithoutAccident++;
        if (GameState.stats.daysWithoutAccident > GameState.stats.maxDaysWithoutAccident) {
            GameState.stats.maxDaysWithoutAccident = GameState.stats.daysWithoutAccident;
        }
        if (GameState.stats.daysWithoutAccident % 30 === 0 && GameState.stats.daysWithoutAccident > 0) {
            const bonus = 50;
            GameState.researchPoints += bonus;
            GameState.addLog('info', `🛡️ 무사고 ${GameState.stats.daysWithoutAccident}일! RP+${bonus}`);
        }

        // 📊 히스토리 기록
        this.recordHistory();
    },

    // === 탐욕 게이지 ===
    updateGreed() {
        const r = GameState.reactor;
        if (r.output >= 70) {
            GameState.greedLevel = Math.min(100, GameState.greedLevel + (r.output - 60) * 0.008);
        } else if (r.output <= 30) {
            GameState.greedLevel = Math.max(0, GameState.greedLevel - 0.15);
        } else {
            GameState.greedLevel = Math.max(0, GameState.greedLevel - 0.02);
        }
        if (GameState.greedLevel >= 50 && GameState.greedLevel < 51 && Math.random() < 0.1) {
            GameState.addLog('warning', '⚠️ 엔지니어가 "출력이 너무 높다"고 경고합니다...');
        }
    },

    // === 노후도 임계점 ===
    checkAgingThresholds() {
        const r = GameState.reactor;
        const day = GameState.day;
        if (day - this._lastAgingWarn < 30) return;

        if (r.aging >= 80) {
            this._lastAgingWarn = day;
            const cost = 15000;
            if (GameState.money >= cost) {
                GameState.money -= cost;
                r.aging -= 10;
                GameState.addLog('warning', `🔧 긴급 정비 실시! -${cost.toLocaleString()}만원 (노후도 감소)`);
            } else {
                r.temperature += 40; r.pressure += 15;
                GameState.addLog('accident', '🔥 정비 자금 부족! 연쇄 고장 발생!');
                GameState.stats.totalAccidents++;
                GameState.stats.daysWithoutAccident = 0;
            }
        } else if (r.aging >= 60 && Math.random() < 0.02) {
            this._lastAgingWarn = day;
            const cost = 8000;
            GameState.money -= cost; r.aging -= 5;
            GameState.addLog('warning', `⚠️ 설비 노후로 긴급 교체 필요! -${cost.toLocaleString()}만원`);
        } else if (r.aging >= 30 && r.aging < 31) {
            this._lastAgingWarn = day;
            GameState.addLog('warning', '📋 노후도 30% 도달. 고장 확률 증가 주의!');
        }
    },

    // === 히스토리 기록 ===
    recordHistory() {
        const r = GameState.reactor;
        const h = GameState.history;
        h.temp.push(r.temperature);
        h.pressure.push(r.pressure);
        h.risk.push(this.getRiskLevel());
        if (h.temp.length > 120) { h.temp.shift(); h.pressure.shift(); h.risk.shift(); }
    },

    calculateStats() {
        const r = GameState.reactor;
        let eff = 1.0, safety = 10;
        if (GameState.hasTech('reactor_gen2')) { eff += 0.2; safety += 15; }
        if (GameState.hasTech('reactor_gen3')) { eff += 0.15; safety += 30; }
        if (GameState.hasTech('cooling_dual')) safety += 10;
        if (GameState.hasTech('cooling_passive')) safety += 25;
        if (GameState.hasTech('cooling_ai')) safety += 15;
        if (GameState.hasTech('cooling_quantum')) safety += 20;
        if (GameState.hasTech('fuel_high')) eff += 0.3;
        if (GameState.hasTech('fuel_mox')) { eff += 0.2; safety += 5; }
        if (GameState.hasTech('fuel_thorium')) { eff += 0.1; safety += 30; }
        if (GameState.hasTech('control_digital')) safety += 10;
        if (GameState.hasTech('control_auto')) safety += 15;
        if (GameState.hasTech('control_ai')) safety += 25;
        if (GameState.hasTech('control_quantum_ai')) safety += 40;
        if (GameState.hasTech('shield_double')) safety += 15;
        if (GameState.hasTech('shield_concrete')) safety += 20;
        if (GameState.hasTech('shield_seismic')) safety += 10;
        if (GameState.hasTech('auto_monitor')) safety += 5;
        safety += StaffSystem.getSafetyBonus();
        safety += PrestigeSystem.getValue('safetyBonus');
        safety += (GameState.facilities.emergencyGenerator || 0) * 8;
        eff -= r.aging * 0.005;
        safety -= r.aging * 0.3;
        r.efficiency = Math.max(0.1, Math.round(eff * 100) / 100);
        r.safety = Math.max(0, Math.round(safety * 10) / 10);
    },

    getCoolingPower() {
        let c = 30;
        if (GameState.hasTech('cooling_basic')) c = 40;
        if (GameState.hasTech('cooling_dual')) c = 60;
        if (GameState.hasTech('cooling_passive')) c = 85;
        if (GameState.hasTech('cooling_ai')) c = 110;
        if (GameState.hasTech('cooling_quantum')) c = 140;
        c += (GameState.facilities.coolingTower || 0) * 15;
        return c;
    },

    setOutput(v) { if (!GameState.reactor.scrammed) GameState.reactor.output = Math.max(0, Math.min(GameState.reactor.maxOutput, v)); },
    increaseOutput(a = 5) { this.setOutput(GameState.reactor.output + a); },
    decreaseOutput(a = 5) { this.setOutput(GameState.reactor.output - a); },

    scram() {
        GameState.reactor.scrammed = true;
        GameState.reactor.output = 0;
        GameState.addLog('warning', '⚠️ 긴급정지(SCRAM) 발동!');
    },

    restart() {
        if (GameState.reactor.temperature > 250) {
            GameState.addLog('warning', '온도가 너무 높아 재가동 불가');
            return false;
        }
        GameState.reactor.scrammed = false;
        GameState.reactor.output = 20;
        GameState.addLog('info', '✅ 원자로 재가동');
        return true;
    },

    getRiskLevel() {
        const r = GameState.reactor;
        const risk = (r.output * 0.5) - r.safety + (r.aging * 0.5);
        return Math.max(0, Math.round(risk * 10) / 10);
    },
};
