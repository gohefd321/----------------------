// ===== 동균전기 - 내부 스캔들 시스템 =====

const ScandalSystem = {
    activeScandals: [],
    _lastCheck: 0,

    scandals: {
        budget_embezzle: {
            id: 'budget_embezzle',
            name: '💰 안전 예산 유용',
            desc: '안전 예산이 다른 곳에 전용되고 있다는 의혹',
            check() { return GameState.economy.budget.safety <= 15 && Math.random() < 0.008; },
            severity: 15,
            apply() {
                GameState.money += 3000; // 유용한 자금
                GameState.reactor.safety -= 5;
                GameState.addLog('warning', '🕵️ 내부 감사: 안전 예산 전용 의혹 발생');
            },
            expose() {
                GameState.money -= 15000;
                GameState.politics.publicOpinion -= 20;
                GameState.politics.govTrust -= 15;
                GameState.addLog('accident', '📢 스캔들 폭로! 안전 예산 유용이 언론에 보도!');
            },
        },
        data_coverup: {
            id: 'data_coverup',
            name: '📊 사고 데이터 은폐',
            desc: '사고 기록이 조작되어 보고되고 있다는 내부 고발',
            check() { return GameState.stats.totalAccidents >= 3 && Math.random() < 0.005; },
            severity: 20,
            apply() {
                GameState.politics.govTrust += 5; // 은폐로 일시적 신뢰 유지
                GameState.addLog('warning', '🕵️ 사고 보고서가 축소 작성되고 있습니다');
            },
            expose() {
                GameState.money -= 20000;
                GameState.politics.publicOpinion -= 30;
                GameState.politics.govTrust -= 25;
                GameState.politics.intlReputation -= 15;
                GameState.addLog('accident', '💀 대형 스캔들! 사고 데이터 은폐 발각!');
            },
        },
        parts_fraud: {
            id: 'parts_fraud',
            name: '🔧 부품 품질 조작',
            desc: '저가 부품을 고품질로 둔갑시켜 설치',
            check() { return GameState.reactor.aging >= 40 && GameState.money < 30000 && Math.random() < 0.006; },
            severity: 25,
            apply() {
                GameState.money += 5000; // 절감 비용
                GameState.reactor.aging += 3; // 대신 노후도 가속
                GameState.addLog('warning', '🕵️ 정비 부품의 품질이 의심스럽습니다');
            },
            expose() {
                GameState.money -= 25000;
                GameState.reactor.aging += 10;
                GameState.reactor.temperature += 30;
                GameState.politics.publicOpinion -= 25;
                GameState.politics.govTrust -= 20;
                GameState.addLog('accident', '🔥 스캔들! 부품 품질 조작으로 설비 안전성 의심!');
            },
        },
    },

    update() {
        if (GameState.day - this._lastCheck < 30) return;
        this._lastCheck = GameState.day;

        // 새 스캔들 발생 체크
        for (const [id, scandal] of Object.entries(this.scandals)) {
            if (this.activeScandals.find(s => s.id === id)) continue;
            if (scandal.check()) {
                scandal.apply();
                this.activeScandals.push({ id, startDay: GameState.day, exposed: false });
                SFX.play('scandal');
                UI.showEventCard('🕵️', scandal.name, scandal.desc);
                ReputationSystem.onScandal(scandal.severity * 0.3);
            }
        }

        // 활성 스캔들 폭로 체크
        for (let i = this.activeScandals.length - 1; i >= 0; i--) {
            const s = this.activeScandals[i];
            if (s.exposed) continue;
            const daysSince = GameState.day - s.startDay;
            // 평판 낮을수록, 시간이 지날수록 폭로 확률 증가
            const baseChance = 0.003 + (daysSince / 365) * 0.01;
            const repMod = GameState.reputation.score < 30 ? 2.5 : GameState.reputation.score < 50 ? 1.5 : 1.0;
            if (Math.random() < baseChance * repMod) {
                const scandal = this.scandals[s.id];
                scandal.expose();
                s.exposed = true;
                ReputationSystem.onScandal(scandal.severity);
                SFX.play('scandal');
                UI.showEventCard('💀', '스캔들 폭로!', `${scandal.name} - ${scandal.desc}`);
                this.activeScandals.splice(i, 1);
            }
        }
    },

    reset() {
        this.activeScandals = [];
        this._lastCheck = 0;
    },
};
