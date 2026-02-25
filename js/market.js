// ===== 동균전기 - 전력 시장 시스템 =====

const MarketSystem = {
    // 계절 순환
    seasons: ['spring', 'summer', 'autumn', 'winter'],
    seasonNames: { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' },
    seasonDemandMod: { spring: 1.0, summer: 1.4, autumn: 1.0, winter: 1.3 },

    // 계약 옵션
    contractOptions: [
        { id: 'fixed_small', name: '소규모 고정가', duration: 90, bonus: 0.05, penalty: 1000, minOutput: 30 },
        { id: 'fixed_large', name: '대규모 고정가', duration: 180, bonus: 0.12, penalty: 3000, minOutput: 60 },
        { id: 'variable', name: '변동가 계약', duration: 90, bonus: 0.08, penalty: 500, minOutput: 20 },
        { id: 'peak', name: '피크 전용 계약', duration: 120, bonus: 0.20, penalty: 2000, minOutput: 80 },
        { id: 'gov_contract', name: '정부 수의계약', duration: 365, bonus: 0.15, penalty: 5000, minOutput: 50 },
    ],

    // 매일 업데이트
    update() {
        this.updateSeason();
        this.updateDemandSupply();
        this.updatePrice();
        this.processContracts();
        this.recordPrice();
    },

    // 계절 업데이트
    updateSeason() {
        const seasonIdx = Math.floor(((GameState.day - 1) % 365) / 91.25);
        GameState.market.season = this.seasons[seasonIdx];
        // 피크 시간대 (게임 내 시간 개념)
        GameState.market.peakHour = Math.random() < 0.3;
    },

    // 수요/공급 업데이트
    updateDemandSupply() {
        const seasonMod = this.seasonDemandMod[GameState.market.season];
        const peakMod = GameState.market.peakHour ? 1.5 : 1.0;
        const yearMod = 1 + (GameState.year - 1) * 0.05; // 매년 수요 5% 증가
        const randomMod = 0.9 + Math.random() * 0.2;

        GameState.market.demand = Math.floor(100 * seasonMod * peakMod * yearMod * randomMod);
        GameState.market.supply = Math.floor(GameState.reactor.output * GameState.reactor.efficiency);
    },

    // 가격 업데이트
    updatePrice() {
        const m = GameState.market;
        const demandSupplyRatio = m.demand / Math.max(1, m.supply + 50);
        const basePrice = 6 + demandSupplyRatio * 4;
        const volatility = (Math.random() - 0.5) * 2;
        const carbonTaxBonus = GameState.hasTech('fuel_thorium') ? 1.5 : 0;

        m.currentPrice = Math.max(3, Math.round((basePrice + volatility + carbonTaxBonus) * 10) / 10);
    },

    // 계약 처리
    processContracts() {
        const contracts = GameState.market.contracts;
        for (let i = contracts.length - 1; i >= 0; i--) {
            contracts[i].daysLeft--;
            // 계약 미달 시 페널티
            if (GameState.reactor.output < contracts[i].minOutput && !GameState.reactor.scrammed) {
                contracts[i].violations++;
                if (contracts[i].violations >= 7) {
                    GameState.money -= contracts[i].penalty;
                    GameState.addLog('market', `📉 [${contracts[i].name}] 공급 미달 페널티 ${contracts[i].penalty.toLocaleString()}만원`);
                    contracts[i].violations = 0;
                }
            }
            if (contracts[i].daysLeft <= 0) {
                GameState.addLog('market', `📋 [${contracts[i].name}] 계약 만료`);
                contracts.splice(i, 1);
            }
        }
    },

    // 가격 기록
    recordPrice() {
        GameState.market.priceHistory.push({
            day: GameState.day,
            price: GameState.market.currentPrice,
            demand: GameState.market.demand,
        });
        if (GameState.market.priceHistory.length > 365) {
            GameState.market.priceHistory.shift();
        }
    },

    // 계약 체결
    signContract(optionIdx) {
        const opt = this.contractOptions[optionIdx];
        if (!opt) return { success: false, msg: '잘못된 계약' };
        if (GameState.market.contracts.length >= 3) return { success: false, msg: '계약 한도 초과 (최대 3건)' };
        if (GameState.reactor.maxOutput < opt.minOutput) return { success: false, msg: `최소 출력 조건 미달 (${opt.minOutput}% 필요)` };

        GameState.market.contracts.push({
            ...opt,
            daysLeft: opt.duration,
            violations: 0,
            startDay: GameState.day,
        });
        GameState.addLog('market', `📋 [${opt.name}] 계약 체결! (${opt.duration}일, 보너스 +${opt.bonus * 100}%)`);
        return { success: true, msg: `${opt.name} 계약 체결 완료` };
    },

    // 현재 계절 이름
    getSeasonName() {
        return this.seasonNames[GameState.market.season] || '봄';
    },
};
