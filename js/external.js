// ===== 동균전기 - 외부 시스템 (정치/외교/이벤트 카드 + 지역) =====

const ExternalSystem = {
    inspectionInterval: 90,
    lastInspection: 0,
    electionInterval: 730,

    // 정당 정보
    parties: {
        pronuclear: { name: '친원전당', regMod: -10, trustMod: +10, taxMod: -0.03 },
        moderate: { name: '중도당', regMod: 0, trustMod: 0, taxMod: 0 },
        green: { name: '녹색당', regMod: +20, trustMod: -5, taxMod: +0.05 },
    },

    // 🌍 지역 정보
    regions: {
        stable: { name: '🏙️ 안정 지역', desc: '평온한 도시 근교. 이벤트 확률 낮음.', quakeMod: 0.001, floodMod: 0.001, priceMod: 1.0, subsidyMod: 1.0 },
        earthquake: { name: '🏔️ 지진 지역', desc: '단층대 인근. 지진 확률↑, 보조금↑', quakeMod: 0.012, floodMod: 0.002, priceMod: 1.1, subsidyMod: 1.5 },
        flood: { name: '🌊 홍수 지역', desc: '해안 저지대. 홍수 확률↑, 전력가격↑', quakeMod: 0.002, floodMod: 0.015, priceMod: 1.3, subsidyMod: 1.2 },
    },

    update() {
        this.updatePublicOpinion();
        this.checkGovernmentInspection();
        this.checkElection();
        this.processProtests();
        this.checkRandomEvent();
        this.checkRegionEvents();
        this.checkGovernmentShutdown();
        this.checkBankruptcy();
        this.checkOpinionCollapse();
        this.checkVictory();
    },

    updatePublicOpinion() {
        const p = GameState.politics;
        if (GameState.stats.daysWithoutAccident > 0) {
            p.publicOpinion = Math.min(100, p.publicOpinion + 0.03);
            p.publicOpinion = Math.min(100, p.publicOpinion + GameState.unlockedTechs.length * 0.005);
        }
        if (p.govTrust < 70) p.govTrust = Math.min(100, p.govTrust + 0.02);
        if (p.lobbyPower > 0) {
            p.govTrust = Math.min(100, p.govTrust + p.lobbyPower * 0.01);
            p.lobbyPower = Math.max(0, p.lobbyPower - 0.1);
        }
        if (p.protestLevel > 0) {
            p.publicOpinion -= p.protestLevel * 0.02;
            p.protestLevel = Math.max(0, p.protestLevel - 0.5);
        }
    },

    checkGovernmentInspection() {
        if (GameState.day - this.lastInspection < this.inspectionInterval) return;
        this.lastInspection = GameState.day;
        if (!Minigames.active) { Minigames.startInspection(); return; }
        const score = GameState.reactor.safety - (GameState.reactor.aging * 0.5) + (GameState.unlockedTechs.length * 3);
        if (score >= 20) {
            const reg = this.regions[GameState.region] || this.regions.stable;
            const subsidy = Math.floor((3000 + GameState.unlockedTechs.length * 500) * reg.subsidyMod);
            GameState.money += subsidy;
            GameState.politics.govTrust = Math.min(100, GameState.politics.govTrust + 5);
            GameState.addLog('gov', `🏛️ 안전 점검 통과! 보조금 ${subsidy.toLocaleString()}만원`);
        } else if (score >= 10) {
            GameState.politics.govTrust -= 5;
            GameState.addLog('gov', '🏛️ 점검 경고 발부');
        } else {
            GameState.money -= 5000;
            GameState.politics.govTrust -= 15;
            GameState.addLog('gov', '🏛️ 점검 불합격! 벌금 5,000만원');
        }
    },

    checkElection() {
        if (GameState.day % this.electionInterval !== 0) return;
        const parties = Object.entries(this.parties);
        const [id, party] = parties[Math.floor(Math.random() * parties.length)];
        GameState.politics.rulingParty = id;
        GameState.politics.regulationLevel = Math.max(0, Math.min(100, GameState.politics.regulationLevel + party.regMod));
        GameState.politics.govTrust = Math.max(0, Math.min(100, GameState.politics.govTrust + party.trustMod));
        GameState.economy.taxRate = Math.max(0.05, Math.min(0.30, GameState.economy.taxRate + party.taxMod));
        GameState.addLog('gov', `🗳️ 선거 결과: [${party.name}] 집권! 규제 ${party.regMod > 0 ? '+' : ''}${party.regMod}%`);
        UI.showEventCard('🗳️', `선거: ${party.name} 집권`, `규제 ${party.regMod > 0 ? '+' : ''}${party.regMod}%, 세율 변동`);
        if (!Minigames.active && Math.random() < 0.5) Minigames.startDiplomacy();
    },

    processProtests() {
        if (GameState.politics.publicOpinion < 30 && Math.random() < 0.02) {
            GameState.politics.protestLevel += 20;
            GameState.politics.publicOpinion -= 5;
            GameState.addLog('event', '📢 대규모 반핵 시위 발생!');
            UI.showEventCard('📢', '대규모 반핵 시위!', '여론 급락, 시위 강도 증가');
        }
    },

    // === 랜덤 이벤트 (이벤트 카드 연동) ===
    checkRandomEvent() {
        if (Math.random() > 0.005) return;
        const events = [
            {
                name: '원전 찬성 여론', icon: '📰', effects: '여론+10, 보너스 2,000만원',
                apply() { GameState.politics.publicOpinion = Math.min(100, GameState.politics.publicOpinion + 10); GameState.money += 2000; }
            },
            {
                name: '환경 단체 시위', icon: '📢', effects: '여론-8, 시위 강도 증가',
                apply() { GameState.politics.publicOpinion -= 8; GameState.politics.protestLevel += 10; }
            },
            {
                name: '정부 보조금', icon: '💰', effects: '자금+5,000, RP+30',
                apply() { GameState.money += 5000; GameState.researchPoints += 30; }
            },
            {
                name: '탄소세 도입', icon: '🌿', effects: '원전 수익+3,000, 여론+5',
                apply() { GameState.money += 3000; GameState.politics.publicOpinion += 5; }
            },
            {
                name: '국제 핵안전 회의', icon: '🌐', effects: '국제 평판 변동',
                apply() { if (!Minigames.active) Minigames.startDiplomacy(); else GameState.politics.intlReputation += 5; }
            },
            {
                name: '전력 대란', icon: '⚡', effects: '수요↑↑, 가격 급등!',
                apply() { GameState.market.demand *= 1.5; GameState.market.currentPrice *= 1.3; GameState.addLog('market', '⚡ 전력 대란! 가격 급등'); }
            },
            {
                name: '원전 직원 표창', icon: '🎖️', effects: '전 직원 사기+5',
                apply() { Object.values(GameState.staff.departments).forEach(d => d.morale = Math.min(100, d.morale + 5)); }
            },
            {
                name: '사이버 공격', icon: '💻', effects: '출력 감소, 비용 발생',
                apply() { if (!GameState.hasTech('control_ai')) GameState.reactor.output = Math.max(0, GameState.reactor.output - 10); GameState.money -= 1500; }
            },
            {
                name: '연료 가격 상승', icon: '⛽', effects: '유지비 증가',
                apply() { GameState.money -= 3000; }
            },
            {
                name: '내부고발자 출현', icon: '🕵️', effects: '여론-10, 정부 점검 촉발',
                apply() { GameState.politics.publicOpinion -= 10; GameState.politics.govTrust -= 8; }
            },
            {
                name: '기술 컨퍼런스', icon: '🔬', effects: 'RP+50, 국제 평판+5',
                apply() { GameState.researchPoints += 50; GameState.politics.intlReputation = Math.min(100, GameState.politics.intlReputation + 5); }
            },
            {
                name: '전력 수요 감소', icon: '📉', effects: '가격 하락, 수요 감소',
                apply() { GameState.market.demand *= 0.8; GameState.market.currentPrice *= 0.85; }
            },
        ];
        const e = events[Math.floor(Math.random() * events.length)];
        e.apply();
        GameState.addLog('event', `${e.icon} ${e.name}`);

        // 📰 이벤트 카드 표시
        UI.showEventCard(e.icon, e.name, e.effects);
    },

    // === 지역별 이벤트 ===
    checkRegionEvents() {
        const reg = this.regions[GameState.region] || this.regions.stable;

        // 지진
        if (Math.random() < reg.quakeMod) {
            const severity = 1 + Math.random() * 3; // 1~4
            const damage = Math.floor(severity * 15);
            GameState.reactor.temperature += damage;
            GameState.reactor.pressure += Math.floor(severity * 5);
            GameState.reactor.aging += severity * 0.3;
            GameState.politics.publicOpinion -= Math.floor(severity * 3);
            GameState.money -= Math.floor(severity * 2000);
            GameState.addLog('event', `🌍 지진 발생! (강도 ${severity.toFixed(1)}) 온도+${damage}`);
            UI.showEventCard('🌍', `지진 (강도 ${severity.toFixed(1)})`, `온도+${damage}, 노후도↑, 비용 발생`);

            // 강한 지진이면 미니게임
            if (severity > 2.5 && !Minigames.active) {
                Minigames.startEmergency();
                if (typeof Game !== 'undefined') Game._mgRenderedId = null;
            }
        }

        // 홍수
        if (Math.random() < reg.floodMod) {
            GameState.money -= 4000;
            GameState.reactor.aging += 0.5;
            GameState.reactor.temperature += 15;
            GameState.addLog('event', '🌊 홍수 발생! 시설 피해');
            UI.showEventCard('🌊', '홍수 발생!', '비용-4,000만원, 노후도↑');
        }
    },

    checkGovernmentShutdown() {
        if (GameState.politics.govTrust <= 0) {
            GameState.addLog('gov', '🏛️ 정부 폐쇄 명령!');
            GameState.gameOver = true; GameState.gameOverReason = 'shutdown';
        }
    },

    checkBankruptcy() {
        if (GameState.money <= -50000) {
            GameState.addLog('event', '💸 파산!');
            GameState.gameOver = true; GameState.gameOverReason = 'bankrupt';
        }
    },

    checkOpinionCollapse() {
        if (GameState.politics.publicOpinion <= 0) {
            GameState.addLog('event', '📢 여론 붕괴! 운영 불가!');
            GameState.gameOver = true; GameState.gameOverReason = 'opinion';
        }
    },

    checkVictory() {
        if (GameState.day >= 10950) {
            GameState.victory = true; GameState.gameOver = true; GameState.gameOverReason = 'victory';
        }
    },

    lobby(amount) {
        if (GameState.money < amount) return { success: false, msg: '자금 부족' };
        GameState.money -= amount;
        GameState.politics.lobbyPower += amount / 1000;
        GameState.politics.govTrust = Math.min(100, GameState.politics.govTrust + amount / 2000);
        GameState.addLog('gov', `🤝 로비 활동: ${amount.toLocaleString()}만원 투입`);
        return { success: true, msg: '로비 완료' };
    },

    reset() { this.lastInspection = 0; },
};
