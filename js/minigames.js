// ===== 동균전기 - 미니게임 시스템 =====

const Minigames = {
    active: null, // 현재 활성 미니게임

    // 미니게임 1: 사고 대응
    emergencyResponse: {
        name: '🚨 사고 대응',
        timeLimit: 15, // 초
        steps: [
            { id: 'alarm', text: '경보 확인', correct: '경보 확인 버튼을 누르세요', options: ['경보 확인', '무시', '출력 증가', '퇴근'], correctIdx: 0 },
            { id: 'scram', text: '제어봉 삽입', correct: '비상 정지를 실행합니다', options: ['출력 유지', '비상 정지', '냉각수 배출', '보고서 작성'], correctIdx: 1 },
            { id: 'cool', text: '보조 냉각 가동', correct: '보조 냉각을 가동합니다', options: ['가열 시작', '환기 가동', '보조 냉각', '전원 차단'], correctIdx: 2 },
            { id: 'report', text: '상황 보고', correct: '관제실에 보고합니다', options: ['은폐', '상황 보고', '언론 발표', '대피 명령'], correctIdx: 1 },
        ],
    },

    // 미니게임 2: 안전 점검
    safetyInspection: {
        name: '🔍 안전 점검',
        timeLimit: 20,
        checkItems: [
            { name: '냉각수 수위', category: 'cooling', passThreshold: 40 },
            { name: '제어봉 상태', category: 'control', passThreshold: 50 },
            { name: '격납건물 기밀', category: 'containment', passThreshold: 30 },
            { name: '비상 전원', category: 'emergency', passThreshold: 45 },
            { name: '방사선 측정', category: 'radiation', passThreshold: 35 },
            { name: '소방 설비', category: 'fire', passThreshold: 25 },
        ],
    },

    // 미니게임 3: 제어봉 밸런싱
    controlRodBalance: {
        name: '⚖️ 제어봉 조절',
        targetOutput: 0,
        tolerance: 3,
        timeLimit: 12,
        rods: [50, 50, 50, 50],
    },

    // 미니게임 4: 외교 협상
    diplomacy: {
        name: '🤝 외교 협상',
        scenarios: [
            {
                title: '정부 안전 규제 강화 협상',
                context: '정부가 새로운 안전 규제를 도입하려 합니다.',
                rounds: [
                    {
                        text: '안전 규제에 대한 입장은?', options: [
                            { text: '전면 수용하겠습니다', gov: +15, opinion: +5, cost: 5000, reg: +20 },
                            { text: '단계적 도입을 제안합니다', gov: +8, opinion: +3, cost: 2000, reg: +10 },
                            { text: '현행 기준으로 충분합니다', gov: -5, opinion: -3, cost: 0, reg: 0 },
                            { text: '로비를 통해 완화시킵니다', gov: -10, opinion: -8, cost: 3000, reg: -5 },
                        ]
                    },
                    {
                        text: '추가 안전 투자 요구에 대해?', options: [
                            { text: '대규모 투자 약속', gov: +10, opinion: +8, cost: 10000, reg: +5 },
                            { text: '합리적 수준에서 투자', gov: +5, opinion: +3, cost: 5000, reg: +3 },
                            { text: '예산 문제를 설명', gov: -3, opinion: 0, cost: 0, reg: 0 },
                        ]
                    },
                ],
            },
            {
                title: '국제 핵안전 회의',
                context: 'IAEA가 국제 핵안전 기준 강화를 논의하고 있습니다.',
                rounds: [
                    {
                        text: 'IAEA 권고안에 대한 입장?', options: [
                            { text: '적극 동참합니다', gov: +5, opinion: +10, cost: 8000, reg: +15 },
                            { text: '선별적으로 수용합니다', gov: +3, opinion: +5, cost: 3000, reg: +8 },
                            { text: '관망하겠습니다', gov: -3, opinion: -5, cost: 0, reg: 0 },
                        ]
                    },
                    {
                        text: '기술 공유 요청이 왔습니다', options: [
                            { text: '기술 공개', gov: +8, opinion: +10, cost: 2000, reg: +5 },
                            { text: '제한적 공유', gov: +3, opinion: +3, cost: 0, reg: +2 },
                            { text: '영업 비밀 보호', gov: -5, opinion: -3, cost: 0, reg: 0 },
                        ]
                    },
                ],
            },
        ],
    },

    // 미니게임 시작
    startEmergency() {
        GameState.stats.minigamesPlayed++;
        const game = { ...this.emergencyResponse, currentStep: 0, score: 0, startTime: Date.now(), completed: false };
        this.active = { type: 'emergency', data: game };
        return game;
    },

    startInspection() {
        GameState.stats.minigamesPlayed++;
        const items = this.safetyInspection.checkItems.map(item => ({
            ...item,
            value: Math.floor(Math.random() * 80) + 10,
            checked: false,
            passed: false,
        }));
        const game = { ...this.safetyInspection, items, checkedCount: 0, passedCount: 0, startTime: Date.now(), completed: false };
        this.active = { type: 'inspection', data: game };
        return game;
    },

    startControlRod() {
        GameState.stats.minigamesPlayed++;
        const target = 40 + Math.floor(Math.random() * 50);
        const game = {
            ...this.controlRodBalance,
            targetOutput: target,
            rods: [50, 50, 50, 50],
            currentOutput: 50,
            startTime: Date.now(),
            completed: false,
            success: false,
        };
        this.active = { type: 'controlrod', data: game };
        return game;
    },

    startDiplomacy() {
        GameState.stats.minigamesPlayed++;
        const scenario = this.diplomacy.scenarios[Math.floor(Math.random() * this.diplomacy.scenarios.length)];
        const game = {
            ...scenario,
            currentRound: 0,
            results: { gov: 0, opinion: 0, cost: 0, reg: 0 },
            completed: false,
        };
        this.active = { type: 'diplomacy', data: game };
        return game;
    },

    // 사고 대응 선택
    answerEmergency(choiceIdx) {
        if (!this.active || this.active.type !== 'emergency') return null;
        const game = this.active.data;
        const step = game.steps[game.currentStep];
        const correct = choiceIdx === step.correctIdx;
        if (correct) game.score++;
        game.currentStep++;

        if (game.currentStep >= game.steps.length) {
            game.completed = true;
            const success = game.score >= 3;
            if (success) {
                GameState.stats.minigamesWon++;
                GameState.reactor.temperature -= 50;
                GameState.reactor.pressure -= 20;
                GameState.addLog('minigame', `✅ 사고 대응 성공! (${game.score}/${game.steps.length}) 피해 최소화`);
            } else {
                GameState.reactor.temperature += 30;
                GameState.addLog('minigame', `❌ 사고 대응 미흡 (${game.score}/${game.steps.length}) 추가 피해 발생`);
            }
            this.active = null;
            return { completed: true, success, score: game.score };
        }
        return { completed: false, correct, currentStep: game.currentStep };
    },

    // 안전 점검 체크
    checkInspectionItem(index) {
        if (!this.active || this.active.type !== 'inspection') return null;
        const game = this.active.data;
        const item = game.items[index];
        if (item.checked) return null;

        item.checked = true;
        item.passed = item.value >= item.passThreshold;
        game.checkedCount++;
        if (item.passed) game.passedCount++;

        if (game.checkedCount >= game.items.length) {
            game.completed = true;
            const passRate = game.passedCount / game.items.length;
            if (passRate >= 0.8) {
                GameState.stats.minigamesWon++;
                GameState.politics.govTrust = Math.min(100, GameState.politics.govTrust + 10);
                GameState.money += 5000;
                GameState.addLog('minigame', `✅ 안전 점검 우수! 보너스 5,000만원`);
            } else if (passRate >= 0.5) {
                GameState.politics.govTrust += 3;
                GameState.addLog('minigame', `⚠️ 안전 점검 보통 (${Math.round(passRate * 100)}%)`);
            } else {
                GameState.politics.govTrust -= 10;
                GameState.money -= 3000;
                GameState.addLog('minigame', `❌ 안전 점검 불합격! 벌금 3,000만원`);
            }
            this.active = null;
            return { completed: true, passRate };
        }
        return { completed: false, item };
    },

    // 제어봉 조절
    adjustRod(rodIndex, value) {
        if (!this.active || this.active.type !== 'controlrod') return null;
        const game = this.active.data;
        game.rods[rodIndex] = Math.max(0, Math.min(100, value));
        game.currentOutput = game.rods.reduce((s, r) => s + r, 0) / game.rods.length;
        return { currentOutput: game.currentOutput, targetOutput: game.targetOutput };
    },

    confirmControlRod() {
        if (!this.active || this.active.type !== 'controlrod') return null;
        const game = this.active.data;
        game.completed = true;
        const diff = Math.abs(game.currentOutput - game.targetOutput);
        const success = diff <= game.tolerance;

        if (success) {
            GameState.stats.minigamesWon++;
            GameState.researchPoints += 30;
            GameState.addLog('minigame', `✅ 제어봉 조절 성공! (목표: ${game.targetOutput}%, 달성: ${game.currentOutput.toFixed(1)}%) RP +30`);
        } else {
            GameState.reactor.temperature += 15;
            GameState.addLog('minigame', `❌ 제어봉 조절 실패 (오차: ${diff.toFixed(1)}%) 온도 상승`);
        }
        this.active = null;
        return { completed: true, success, diff };
    },

    // 외교 선택
    chooseDiplomacy(choiceIdx) {
        if (!this.active || this.active.type !== 'diplomacy') return null;
        const game = this.active.data;
        const round = game.rounds[game.currentRound];
        const choice = round.options[choiceIdx];

        game.results.gov += choice.gov;
        game.results.opinion += choice.opinion;
        game.results.cost += choice.cost;
        game.results.reg += choice.reg;
        game.currentRound++;

        if (game.currentRound >= game.rounds.length) {
            game.completed = true;
            GameState.politics.govTrust = Math.max(0, Math.min(100, GameState.politics.govTrust + game.results.gov));
            GameState.politics.publicOpinion = Math.max(0, Math.min(100, GameState.politics.publicOpinion + game.results.opinion));
            GameState.politics.regulationLevel = Math.max(0, Math.min(100, GameState.politics.regulationLevel + game.results.reg));
            GameState.money -= game.results.cost;
            GameState.stats.minigamesPlayed++;
            if (game.results.gov > 0) GameState.stats.minigamesWon++;
            GameState.addLog('minigame', `🤝 협상 완료! 정부 ${game.results.gov > 0 ? '+' : ''}${game.results.gov} / 여론 ${game.results.opinion > 0 ? '+' : ''}${game.results.opinion}`);
            this.active = null;
            return { completed: true, results: game.results };
        }
        return { completed: false, currentRound: game.currentRound };
    },

    // ===== 🧩 미니게임 5: 냉각수 파이프 퍼즐 =====
    startPipePuzzle() {
        GameState.stats.minigamesPlayed++;
        const grid = Array(9).fill(0).map(() => Math.floor(Math.random() * 4)); // 0-3 = 방향
        const solution = [1, 2, 1, 3, 0, 2, 1, 3, 1]; // 정답
        this.active = { type: 'pipe', data: { name: '🧩 파이프 연결', grid, solution, moves: 0, startTime: Date.now(), completed: false } };
        return this.active.data;
    },

    rotatePipe(idx) {
        if (!this.active || this.active.type !== 'pipe') return null;
        const d = this.active.data;
        d.grid[idx] = (d.grid[idx] + 1) % 4;
        d.moves++;
        // 정답 체크 (각 칸의 방향이 맞으면 연결)
        const correct = d.grid.filter((v, i) => v === d.solution[i]).length;
        if (correct >= 7) { // 7/9 이상이면 성공
            d.completed = true;
            GameState.stats.minigamesWon++;
            GameState.reactor.temperature -= 30;
            GameState.addLog('minigame', '✅ 파이프 연결 성공! 냉각 효율 향상');
            SFX.play('correct');
            this.active = null;
            return { completed: true, success: true };
        }
        return { completed: false, correct, total: 9 };
    },

    // ===== 🎯 미니게임 6: 방사선 차폐 =====
    startShieldingGame() {
        GameState.stats.minigamesPlayed++;
        const particles = [];
        for (let i = 0; i < 8; i++) {
            particles.push({ x: Math.random() * 280 + 10, y: Math.random() * 180 + 10, hit: false, speed: 0.5 + Math.random() });
        }
        this.active = { type: 'shielding', data: { name: '🎯 방사선 차폐', particles, hits: 0, misses: 0, startTime: Date.now(), timeLimit: 8, completed: false } };
        return this.active.data;
    },

    hitParticle(idx) {
        if (!this.active || this.active.type !== 'shielding') return null;
        const d = this.active.data;
        if (d.particles[idx]?.hit) return null;
        d.particles[idx].hit = true;
        d.hits++;
        SFX.play('click');
        if (d.hits >= 6) { // 6/8 이상 차단 성공
            d.completed = true;
            GameState.stats.minigamesWon++;
            GameState.reactor.safety += 5;
            GameState.addLog('minigame', '✅ 방사선 차폐 성공! 안전성 향상');
            SFX.play('correct');
            this.active = null;
            return { completed: true, success: true };
        }
        return { completed: false, hits: d.hits };
    },

    // ===== 📊 미니게임 7: 전력 거래 =====
    startTradingGame() {
        GameState.stats.minigamesPlayed++;
        const prices = [];
        let p = 8 + Math.random() * 4;
        for (let i = 0; i < 20; i++) { p += (Math.random() - 0.45) * 2; p = Math.max(3, Math.min(18, p)); prices.push(Math.round(p * 10) / 10); }
        this.active = { type: 'trading', data: { name: '📊 전력 거래', prices, currentIdx: 0, bought: false, buyPrice: 0, profit: 0, completed: false } };
        return this.active.data;
    },

    tradingAction(action) {
        if (!this.active || this.active.type !== 'trading') return null;
        const d = this.active.data;
        if (action === 'buy' && !d.bought) {
            d.bought = true;
            d.buyPrice = d.prices[d.currentIdx];
        } else if (action === 'sell' && d.bought) {
            const sellPrice = d.prices[d.currentIdx];
            d.profit = Math.round((sellPrice - d.buyPrice) * 1000);
            d.completed = true;
            if (d.profit > 0) {
                GameState.stats.minigamesWon++;
                GameState.money += d.profit;
                GameState.addLog('minigame', `✅ 전력 거래 수익! +${d.profit.toLocaleString()}만원`);
                SFX.play('correct');
            } else {
                GameState.money += d.profit; // 음수
                GameState.addLog('minigame', `❌ 전력 거래 손실 ${d.profit.toLocaleString()}만원`);
                SFX.play('wrong');
            }
            this.active = null;
            return { completed: true, profit: d.profit };
        } else if (action === 'next') {
            d.currentIdx = Math.min(d.prices.length - 1, d.currentIdx + 1);
            if (d.currentIdx >= d.prices.length - 1) {
                // 시간 종료 - 강제 매도
                if (d.bought) {
                    d.profit = Math.round((d.prices[d.currentIdx] - d.buyPrice) * 1000);
                    GameState.money += d.profit;
                }
                d.completed = true;
                this.active = null;
                return { completed: true, profit: d.profit, forced: true };
            }
        }
        return { completed: false, currentIdx: d.currentIdx, bought: d.bought };
    },

    // ===== 🔧 미니게임 8: 설비 정비 순서 =====
    startMaintenanceGame() {
        GameState.stats.minigamesPlayed++;
        const steps = ['전원 차단', '안전 점검', '부품 교체', '조립', '시험 가동', '최종 확인'];
        const shuffled = [...steps].sort(() => Math.random() - 0.5);
        this.active = { type: 'maintenance', data: { name: '🔧 정비 순서', correctOrder: steps, shuffled, selected: [], completed: false } };
        return this.active.data;
    },

    selectMaintenanceStep(step) {
        if (!this.active || this.active.type !== 'maintenance') return null;
        const d = this.active.data;
        if (d.selected.includes(step)) return null;
        d.selected.push(step);
        if (d.selected.length >= d.correctOrder.length) {
            d.completed = true;
            const correct = d.selected.every((s, i) => s === d.correctOrder[i]);
            if (correct) {
                GameState.stats.minigamesWon++;
                GameState.reactor.aging = Math.max(0, GameState.reactor.aging - 3);
                GameState.addLog('minigame', '✅ 정비 순서 정확! 노후도 감소');
                SFX.play('correct');
            } else {
                GameState.money -= 2000;
                GameState.addLog('minigame', '❌ 정비 순서 오류! 재작업 비용 발생');
                SFX.play('wrong');
            }
            this.active = null;
            return { completed: true, success: correct };
        }
        return { completed: false, selected: d.selected };
    },

    // ===== 📝 미니게임 9: 규제 서류 검토 =====
    startPaperworkGame() {
        GameState.stats.minigamesPlayed++;
        const items = [
            { text: '원자로 출력: 85MW', correct: true },
            { text: '냉각수 온도: 95℃', correct: true },
            { text: '안전 점검일: 2월 30일', correct: false }, // 2월 30일은 없음
            { text: '비상발전기 점검: 완료', correct: true },
            { text: '방사선량: 정상 범위', correct: true },
            { text: '직원 자격증: 만료됨', correct: false }, // 만료
            { text: '소화설비: 점검 완료', correct: true },
            { text: '격납건물 압력: -5atm', correct: false }, // 음수 압력
        ].sort(() => Math.random() - 0.5);
        this.active = { type: 'paperwork', data: { name: '📝 서류 검토', items, found: [], errors: 3, completed: false } };
        return this.active.data;
    },

    markPaperworkError(idx) {
        if (!this.active || this.active.type !== 'paperwork') return null;
        const d = this.active.data;
        if (d.found.includes(idx)) return null;
        d.found.push(idx);
        const item = d.items[idx];
        if (!item.correct) {
            SFX.play('correct');
        } else {
            SFX.play('wrong');
        }
        // 모든 오류를 찾았는지 체크
        const totalErrors = d.items.filter(i => !i.correct).length;
        const foundErrors = d.found.filter(i => !d.items[i].correct).length;
        if (foundErrors >= totalErrors || d.found.length >= d.items.length) {
            d.completed = true;
            const falseFlags = d.found.filter(i => d.items[i].correct).length;
            const success = foundErrors >= totalErrors && falseFlags <= 1;
            if (success) {
                GameState.stats.minigamesWon++;
                GameState.politics.govTrust = Math.min(100, GameState.politics.govTrust + 5);
                GameState.addLog('minigame', '✅ 서류 검토 통과! 규제 신뢰도 향상');
            } else {
                GameState.politics.govTrust -= 3;
                GameState.addLog('minigame', '❌ 서류 검토 미흡!');
            }
            this.active = null;
            return { completed: true, success };
        }
        return { completed: false, isError: !item.correct, foundErrors };
    },

    // 미니게임 닫기
    close() {
        this.active = null;
    },
};
