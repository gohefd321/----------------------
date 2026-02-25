// ===== 동균전기 - 경제 시스템 =====

const Economy = {
    // 보험 티어 정의
    insuranceTiers: [
        { name: '무보험', premium: 0, coverage: 0 },
        { name: '기본 보험', premium: 500, coverage: 0.3 },
        { name: '표준 보험', premium: 1200, coverage: 0.5 },
        { name: '프리미엄 보험', premium: 2500, coverage: 0.8 },
        { name: '올리스크 보험', premium: 5000, coverage: 1.0 },
    ],

    // 대출 옵션
    loanOptions: [
        { name: '단기 대출', amount: 20000, interest: 0.08, term: 90, minCredit: 'C' },
        { name: '중기 대출', amount: 50000, interest: 0.06, term: 365, minCredit: 'B' },
        { name: '장기 대출', amount: 100000, interest: 0.04, term: 730, minCredit: 'A' },
        { name: '정부 저리 대출', amount: 80000, interest: 0.02, term: 1095, minCredit: 'A' },
    ],

    // 투자 옵션
    investmentOptions: [
        { id: 'bond', name: '국채', risk: 0.05, returnRate: 0.03, minAmount: 5000 },
        { id: 'energy_stock', name: '에너지 주식', risk: 0.25, returnRate: 0.12, minAmount: 10000 },
        { id: 'green_fund', name: '친환경 펀드', risk: 0.15, returnRate: 0.08, minAmount: 8000 },
        { id: 'real_estate', name: '부동산', risk: 0.10, returnRate: 0.06, minAmount: 30000 },
        { id: 'tech_venture', name: '기술 벤처', risk: 0.40, returnRate: 0.25, minAmount: 15000 },
    ],

    // 매일 업데이트
    update() {
        this.collectRevenue();
        this.payExpenses();
        this.processLoans();
        this.processInvestments();
        this.updateCreditRating();
        this.updateQuarterlyReport();
    },

    // 수익 수집
    collectRevenue() {
        const r = GameState.reactor;
        if (r.scrammed) return;
        const actualOutput = r.output * r.efficiency;
        const price = GameState.market.currentPrice;
        const contractBonus = this.getContractBonus();
        const revenue = Math.floor(actualOutput * price * (1 + contractBonus));

        GameState.money += revenue;
        GameState.stats.totalRevenue += revenue;
        GameState.economy.quarterlyReport.revenue += revenue;

        // RP 획득 (연구부서 스킬 영향)
        const researchBonus = 1 + (GameState.staff.departments.research.skill / 100);
        const labBonus = 1 + GameState.facilities.researchLab * 0.3;
        const rpGain = Math.floor(actualOutput * 0.05 * researchBonus * labBonus);
        GameState.researchPoints += rpGain;
    },

    // 지출
    payExpenses() {
        const r = GameState.reactor;
        let total = 0;

        // 유지비
        const maintenance = Math.floor(50 + r.aging * 5 + r.output * 2);
        total += maintenance;

        // 인건비
        const salary = StaffSystem.calculateTotalSalary();
        total += salary;
        GameState.staff.totalSalary = salary;

        // 시설 유지비
        const facilCost = FacilitySystem.getMaintenanceCost();
        total += facilCost;

        // 보험료 (월 단위 → 일할)
        const ins = GameState.economy.insurance;
        total += Math.floor(ins.premium / 30);

        // 세금 (수익의 일정 비율)
        const tax = Math.floor(GameState.economy.quarterlyReport.revenue * GameState.economy.taxRate / 90);
        total += tax;

        // 교육 예산
        total += Math.floor(GameState.staff.trainingBudget / 30);

        GameState.money -= total;
        GameState.stats.totalExpenses += total;
        GameState.economy.quarterlyReport.expenses += total;
    },

    // 대출 처리
    processLoans() {
        const loans = GameState.economy.loans;
        for (let i = loans.length - 1; i >= 0; i--) {
            const loan = loans[i];
            loan.daysLeft--;
            const dailyPayment = Math.floor(loan.totalPayment / loan.originalTerm);
            GameState.money -= dailyPayment;
            loan.remaining -= dailyPayment;

            if (loan.daysLeft <= 0 || loan.remaining <= 0) {
                loans.splice(i, 1);
                GameState.addLog('economy', `💰 [${loan.name}] 대출 상환 완료`);
            }
        }
        GameState.economy.totalDebt = loans.reduce((s, l) => s + l.remaining, 0);
    },

    // 투자 처리 (30일마다)
    processInvestments() {
        if (GameState.day % 30 !== 0) return;
        const investments = GameState.economy.investments;
        let totalReturn = 0;

        for (let i = investments.length - 1; i >= 0; i--) {
            const inv = investments[i];
            const option = this.investmentOptions.find(o => o.id === inv.type);
            if (!option) continue;

            // 수익 or 손실
            const roll = Math.random();
            if (roll < option.risk) {
                // 손실
                const loss = Math.floor(inv.amount * (roll * 0.5));
                inv.amount -= loss;
                totalReturn -= loss;
                if (inv.amount <= 0) {
                    investments.splice(i, 1);
                    GameState.addLog('economy', `📉 [${option.name}] 투자 전액 손실!`);
                }
            } else {
                const gain = Math.floor(inv.amount * option.returnRate / 12);
                totalReturn += gain;
                GameState.money += gain;
            }
        }
        GameState.economy.investmentReturns = totalReturn;
    },

    // 신용등급 업데이트
    updateCreditRating() {
        if (GameState.day % 90 !== 0) return;
        const debt = GameState.economy.totalDebt;
        const money = GameState.money;
        const ratio = debt / Math.max(1, money + debt);

        if (ratio < 0.1 && money > 50000) GameState.economy.creditRating = 'AAA';
        else if (ratio < 0.2 && money > 30000) GameState.economy.creditRating = 'AA';
        else if (ratio < 0.3 && money > 10000) GameState.economy.creditRating = 'A';
        else if (ratio < 0.5) GameState.economy.creditRating = 'B';
        else GameState.economy.creditRating = 'C';
    },

    // 분기 보고서
    updateQuarterlyReport() {
        if (GameState.day % 90 !== 0) return;
        const q = GameState.economy.quarterlyReport;
        q.profit = q.revenue - q.expenses;

        GameState.economy.monthlyHistory.push({
            day: GameState.day,
            revenue: q.revenue,
            expenses: q.expenses,
            profit: q.profit,
        });
        if (GameState.economy.monthlyHistory.length > 12) {
            GameState.economy.monthlyHistory.shift();
        }

        GameState.addLog('economy', `📊 분기 실적: 수익 ${q.revenue.toLocaleString()} / 지출 ${q.expenses.toLocaleString()} / ${q.profit >= 0 ? '이익' : '손실'} ${Math.abs(q.profit).toLocaleString()}`);
        GameState.economy.quarterlyReport = { revenue: 0, expenses: 0, profit: 0 };
    },

    // 대출 실행
    takeLoan(optionIndex) {
        const option = this.loanOptions[optionIndex];
        if (!option) return { success: false, msg: '잘못된 대출 옵션' };

        const creditOrder = ['AAA', 'AA', 'A', 'B', 'C'];
        const minIdx = creditOrder.indexOf(option.minCredit);
        const curIdx = creditOrder.indexOf(GameState.economy.creditRating);
        if (curIdx > minIdx) return { success: false, msg: `신용등급 부족 (필요: ${option.minCredit}, 현재: ${GameState.economy.creditRating})` };

        if (GameState.economy.loans.length >= 3) return { success: false, msg: '대출 한도 초과 (최대 3건)' };

        const totalPayment = Math.floor(option.amount * (1 + option.interest));
        GameState.economy.loans.push({
            name: option.name,
            amount: option.amount,
            remaining: totalPayment,
            totalPayment,
            originalTerm: option.term,
            daysLeft: option.term,
        });
        GameState.money += option.amount;
        GameState.economy.totalDebt += totalPayment;
        GameState.addLog('economy', `🏦 [${option.name}] ${option.amount.toLocaleString()}만원 대출 실행`);
        return { success: true, msg: `${option.amount.toLocaleString()}만원 대출 완료` };
    },

    // 투자 실행
    invest(optionId, amount) {
        const option = this.investmentOptions.find(o => o.id === optionId);
        if (!option) return { success: false, msg: '잘못된 투자 옵션' };
        if (amount < option.minAmount) return { success: false, msg: `최소 투자액: ${option.minAmount.toLocaleString()}만원` };
        if (GameState.money < amount) return { success: false, msg: '자금 부족' };

        GameState.money -= amount;
        GameState.economy.investments.push({ type: optionId, amount, startDay: GameState.day });
        GameState.addLog('economy', `📈 [${option.name}] ${amount.toLocaleString()}만원 투자`);
        return { success: true, msg: `${option.name}에 ${amount.toLocaleString()}만원 투자 완료` };
    },

    // 보험 변경
    setInsurance(tier) {
        if (tier < 0 || tier >= this.insuranceTiers.length) return;
        const t = this.insuranceTiers[tier];
        // 사고 기록에 따른 할증
        const surcharge = 1 + GameState.stats.totalAccidents * 0.1;
        GameState.economy.insurance = {
            tier,
            premium: Math.floor(t.premium * surcharge),
            coverage: t.coverage,
        };
        GameState.addLog('economy', `🛡️ 보험 변경: ${t.name}`);
    },

    // 예산 배분 변경
    setBudget(category, value) {
        const b = GameState.economy.budget;
        const old = b[category];
        b[category] = Math.max(0, Math.min(100, value));
        // 나머지를 비례 조정
        const diff = b[category] - old;
        const others = Object.keys(b).filter(k => k !== category);
        const othersTotal = others.reduce((s, k) => s + b[k], 0);
        if (othersTotal > 0) {
            others.forEach(k => {
                b[k] = Math.max(0, Math.round(b[k] - (diff * b[k] / othersTotal)));
            });
        }
        // 합계 100 보정
        const total = Object.values(b).reduce((s, v) => s + v, 0);
        if (total !== 100) {
            const biggest = Object.keys(b).reduce((a, c) => b[c] > b[a] ? c : a);
            b[biggest] += 100 - total;
        }
    },

    // 계약 보너스
    getContractBonus() {
        return GameState.market.contracts.reduce((s, c) => s + c.bonus, 0);
    },
};
