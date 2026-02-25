// ===== 동균전기 - 사고 시스템 (확장 + 탐욕 + 히든 사고) =====

const AccidentSystem = {
    accidents: {
        cooling_pump: {
            id: 'cooling_pump', name: '냉각 펌프 고장', desc: '냉각 펌프 고장으로 온도 급상승', weight: 35, immuneTech: 'cooling_dual',
            apply(s) { s.reactor.temperature += 80; s.money -= 3000; s.politics.publicOpinion -= 5; }
        },
        control_rod: {
            id: 'control_rod', name: '제어봉 오작동', desc: '제어봉 오작동으로 출력 불안정', weight: 30, immuneTech: 'control_auto',
            apply(s) { s.reactor.temperature += 50; s.reactor.pressure += 30; s.reactor.output = Math.min(s.reactor.maxOutput, s.reactor.output + 20); s.money -= 2000; s.politics.publicOpinion -= 3; }
        },
        power_loss: {
            id: 'power_loss', name: '외부 전력 상실', desc: '외부 전원 차단으로 냉각 정지', weight: 25, immuneTech: 'cooling_passive',
            apply(s) { s.reactor.temperature += 100; s.reactor.pressure += 20; s.money -= 5000; s.politics.publicOpinion -= 8; s.politics.govTrust -= 5; }
        },
        radiation_leak: {
            id: 'radiation_leak', name: '방사능 누출', desc: '소규모 방사능 누출 감지', weight: 15, immuneTech: 'shield_concrete',
            apply(s) { s.money -= 8000; s.politics.publicOpinion -= 15; s.politics.govTrust -= 10; s.politics.intlReputation -= 5; }
        },
        cyber_attack: {
            id: 'cyber_attack', name: '사이버 공격', desc: '제어 시스템 해킹 시도', weight: 10, immuneTech: 'control_quantum_ai',
            apply(s) { s.reactor.output = Math.max(0, s.reactor.output - 15); s.money -= 3000; s.politics.govTrust -= 3; }
        },
        pipe_burst: {
            id: 'pipe_burst', name: '배관 파열', desc: '냉각수 배관 파열', weight: 20, immuneTech: 'auto_robot',
            apply(s) { s.reactor.temperature += 60; s.reactor.pressure -= 15; s.money -= 4000; }
        },
    },

    // === 히든 복합 사고 ===
    hiddenAccidents: {
        chain_reaction: {
            name: '☢️ 연쇄 반응',
            desc: '고출력 + 탐욕 + 홍수 조건에서 예상치 못한 연쇄 반응 발생!',
            check() {
                return GameState.reactor.output >= 80 && GameState.greedLevel >= 40 &&
                    GameState.region === 'flood';
            },
            apply(s) {
                s.reactor.temperature += 150; s.reactor.pressure += 50;
                s.money -= 20000; s.politics.publicOpinion -= 25;
                s.politics.govTrust -= 20;
            },
        },
        compound_failure: {
            name: '💥 복합 설비 파손',
            desc: '노후도 60%+ 예산 부족에서 여러 시스템 동시 고장!',
            check() {
                return GameState.reactor.aging >= 60 && GameState.money < 10000 &&
                    GameState.reactor.output >= 50;
            },
            apply(s) {
                s.reactor.temperature += 100; s.reactor.pressure += 30;
                s.reactor.aging += 5; s.money -= 12000;
                s.politics.publicOpinion -= 15;
            },
        },
        silent_meltdown: {
            name: '🔇 은밀한 노심 손상',
            desc: '탐욕 게이지 과다 + 노후도 심화로 소리 없이 노심이 손상!',
            check() {
                return GameState.greedLevel >= 70 && GameState.reactor.aging >= 50 &&
                    GameState.reactor.temperature > 350;
            },
            apply(s) {
                s.reactor.temperature += 200; s.reactor.pressure += 40;
                s.money -= 30000; s.politics.publicOpinion -= 30;
                s.politics.govTrust -= 25; s.politics.intlReputation -= 15;
            },
        },
    },

    calculateRisk() {
        const r = GameState.reactor;
        if (r.scrammed) return 0;
        let risk = (r.output * 0.5) + (r.aging * 0.5) - r.safety;
        risk += Math.max(0, (r.temperature - 300) * 0.1);
        risk += Math.max(0, (r.pressure - 155) * 0.1);
        risk -= StaffSystem.getOperationsBonus();
        if (GameState.hasTech('control_ai')) risk *= 0.6;
        if (GameState.hasTech('control_quantum_ai')) risk *= 0.4;

        // 🔥 탐욕 게이지 보정 (숨겨진 위험!)
        risk *= (1 + GameState.greedLevel / 100);

        // 🌍 지역 보정
        if (GameState.region === 'earthquake') risk *= 1.15;
        if (GameState.region === 'flood') risk *= 1.1;

        return Math.max(0, risk);
    },

    check() {
        const r = GameState.reactor;
        if (r.temperature >= r.meltdownTemp) { this.triggerMeltdown(); return; }
        if (r.pressure >= r.criticalPressure) {
            r.temperature += 30; r.pressure -= 10;
            GameState.money -= 8000;
            GameState.politics.publicOpinion -= 15;
            GameState.politics.govTrust -= 10;
            GameState.addLog('accident', '💥 증기 폭발! 격납용기 손상!');
            GameState.stats.totalAccidents++;
            GameState.stats.daysWithoutAccident = 0;
        }

        // 히든 복합 사고 체크
        this.checkHiddenAccidents();

        // 일반 사고
        const risk = this.calculateRisk();
        const chance = risk * 0.0025;
        if (Math.random() < chance) {
            this.triggerRandomAccident();
        }
    },

    // === 히든 사고 체크 ===
    checkHiddenAccidents() {
        if (Math.random() > 0.003) return; // 아주 낮은 확률
        for (const [, ha] of Object.entries(this.hiddenAccidents)) {
            if (ha.check()) {
                ha.apply(GameState);
                GameState.addLog('accident', `💀 ${ha.name}: ${ha.desc}`);
                GameState.stats.totalAccidents++;
                GameState.stats.daysWithoutAccident = 0;

                // 이벤트 카드로 표시
                if (typeof UI !== 'undefined' && UI.showEventCard) {
                    UI.showEventCard('💀', ha.name, ha.desc);
                }

                // 긴급 대응 미니게임 트리거
                if (!Minigames.active) {
                    Minigames.startEmergency();
                    if (typeof Game !== 'undefined') Game._mgRenderedId = null;
                }
                return; // 한번에 하나만
            }
        }
    },

    triggerRandomAccident() {
        const possible = Object.values(this.accidents).filter(a => {
            if (a.immuneTech && GameState.hasTech(a.immuneTech)) return false;
            return true;
        });
        if (!possible.length) return;
        const totalW = possible.reduce((s, a) => s + a.weight, 0);
        let roll = Math.random() * totalW;
        let sel = possible[0];
        for (const a of possible) { roll -= a.weight; if (roll <= 0) { sel = a; break; } }

        const coverage = GameState.economy.insurance.coverage;
        const barrier = FacilitySystem.getBarrierReduction();
        const originalMoney = GameState.money;
        sel.apply(GameState);
        const damage = originalMoney - GameState.money;
        if (coverage > 0 && damage > 0) {
            GameState.money += Math.floor(damage * coverage);
        }
        if (barrier > 0) {
            GameState.reactor.temperature -= Math.floor(30 * barrier);
        }

        GameState.addLog('accident', `🚨 ${sel.name}: ${sel.desc}`);
        GameState.stats.totalAccidents++;
        GameState.stats.daysWithoutAccident = 0;

        // 이벤트 카드
        if (typeof UI !== 'undefined' && UI.showEventCard) {
            UI.showEventCard('🚨', sel.name, sel.desc);
        }

        // 미니게임 트리거 (사고 대응 - 타이머 포함)
        if (!Minigames.active && Math.random() < 0.5) {
            Minigames.startEmergency();
            if (typeof Game !== 'undefined') Game._mgRenderedId = null;
        }
    },

    triggerMeltdown() {
        GameState.addLog('accident', '☢️ 노심 용융(멜트다운)! 치명적 방사능 유출!');
        GameState.gameOver = true;
        GameState.gameOverReason = 'meltdown';
    },
};
