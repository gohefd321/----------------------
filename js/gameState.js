// ===== 동균전기 - 확장 게임 상태 관리 =====

const GameState = {
    // === 기본 자원 ===
    money: 50000,
    researchPoints: 0,
    day: 1,
    year: 1,
    speed: 1,
    paused: true,
    gameOver: false,
    victory: false,
    gameOverReason: '',

    // === 지역 ===
    region: 'stable', // stable, earthquake, flood

    // === 탐욕 게이지 (히든) ===
    greedLevel: 0,

    // === 실시간 히스토리 (그래프용) ===
    history: { temp: [], pressure: [], risk: [] },

    // === 기업 평판 (히든) ===
    reputation: { score: 60, hiringMod: 1.0, insuranceMod: 1.0, loanRateMod: 1.0 },

    // === 샌드박스 ===
    sandbox: false,

    // === 원자로 상태 ===
    reactor: {
        output: 30,
        maxOutput: 100,
        temperature: 180,
        pressure: 100,
        aging: 0,
        safety: 10,
        efficiency: 1.0,
        meltdownTemp: 600,
        criticalPressure: 250,
        scrammed: false,
    },

    // === 경제 ===
    economy: {
        // 예산 배분 (%)
        budget: { safety: 30, research: 25, facility: 25, staff: 20 },
        // 대출
        loans: [],
        totalDebt: 0,
        creditRating: 'A',
        // 보험
        insurance: { tier: 0, premium: 0, coverage: 0 },
        // 세금
        taxRate: 0.15,
        // 투자
        investments: [],
        investmentReturns: 0,
        // 재무 기록
        quarterlyReport: { revenue: 0, expenses: 0, profit: 0 },
        monthlyHistory: [],
    },

    // === 인사 ===
    staff: {
        departments: {
            operations: { count: 5, skill: 30, morale: 70 },
            safety: { count: 3, skill: 30, morale: 70 },
            research: { count: 2, skill: 30, morale: 70 },
            maintenance: { count: 3, skill: 30, morale: 70 },
            management: { count: 2, skill: 30, morale: 70 },
            pr: { count: 1, skill: 30, morale: 70 },
        },
        totalSalary: 0,
        avgMorale: 70,
        unionStrength: 30,
        trainingBudget: 0,
    },

    // === 시설 ===
    facilities: {
        reactorLevel: 1,
        coolingTower: 0,
        emergencyGenerator: 0,
        researchLab: 0,
        office: 0,
        barrier: 0,
        wasteStorage: 0,
        constructionQueue: [],
    },

    // === 전력 시장 ===
    market: {
        currentPrice: 8,
        demand: 100,
        supply: 50,
        contracts: [],
        priceHistory: [],
        season: 'spring',
        peakHour: false,
    },

    // === 정치/외부 ===
    politics: {
        publicOpinion: 70,
        govTrust: 70,
        intlReputation: 60,
        rulingParty: 'moderate',
        regulationLevel: 50,
        lobbyPower: 0,
        mediaRelations: 50,
        protestLevel: 0,
    },

    // === 프레스티지 ===
    prestige: {
        points: 0,
        totalRuns: 0,
        permanentUpgrades: {},
        highestYear: 0,
        bestRevenue: 0,
    },

    // === 업적 ===
    achievements: {},

    // === 기술 ===
    unlockedTechs: ['reactor_gen1', 'cooling_basic', 'fuel_low', 'control_analog'],

    // === 로그 ===
    accidentLog: [],
    eventLog: [],
    notifications: [],

    // === 통계 ===
    stats: {
        totalRevenue: 0,
        totalExpenses: 0,
        totalAccidents: 0,
        daysWithoutAccident: 0,
        maxDaysWithoutAccident: 0,
        techsResearched: 0,
        staffHired: 0,
        facilitiesBuilt: 0,
        minigamesPlayed: 0,
        minigamesWon: 0,
    },

    // === 활성 탭 ===
    activeTab: 'dashboard',

    // === 헬퍼 ===
    hasTech(id) { return this.unlockedTechs.includes(id); },

    addLog(type, message) {
        const log = { day: this.day, year: this.year, type, message, ts: Date.now() };
        if (type === 'accident') {
            this.accidentLog.unshift(log);
            if (this.accidentLog.length > 50) this.accidentLog.pop();
        }
        this.eventLog.unshift(log);
        if (this.eventLog.length > 200) this.eventLog.pop();
        this.notifications.unshift(log);
        if (this.notifications.length > 20) this.notifications.pop();
    },

    // === 초기화 ===
    reset() {
        const p = { ...this.prestige };
        const a = { ...this.achievements };
        const reg = this.region; // 지역 유지
        this.money = 50000 + (p.permanentUpgrades.startingMoney || 0);
        this.researchPoints = 0 + (p.permanentUpgrades.startingRP || 0);
        this.day = 1; this.year = 1; this.speed = 1;
        this.paused = true; this.gameOver = false; this.victory = false;
        this.gameOverReason = '';
        this.region = reg;
        this.greedLevel = 0;
        this.history = { temp: [], pressure: [], risk: [] };
        this.reputation = { score: 60, hiringMod: 1.0, insuranceMod: 1.0, loanRateMod: 1.0 };
        this.reactor = {
            output: 30, maxOutput: 100, temperature: 180, pressure: 100,
            aging: 0, safety: 10, efficiency: 1.0,
            meltdownTemp: 600, criticalPressure: 250, scrammed: false,
        };
        this.economy = {
            budget: { safety: 30, research: 25, facility: 25, staff: 20 },
            loans: [], totalDebt: 0, creditRating: 'A',
            insurance: { tier: 0, premium: 0, coverage: 0 },
            taxRate: 0.15, investments: [], investmentReturns: 0,
            quarterlyReport: { revenue: 0, expenses: 0, profit: 0 },
            monthlyHistory: [],
        };
        this.staff = {
            departments: {
                operations: { count: 5, skill: 30, morale: 70 },
                safety: { count: 3, skill: 30, morale: 70 },
                research: { count: 2, skill: 30, morale: 70 },
                maintenance: { count: 3, skill: 30, morale: 70 },
                management: { count: 2, skill: 30, morale: 70 },
                pr: { count: 1, skill: 30, morale: 70 },
            },
            totalSalary: 0, avgMorale: 70, unionStrength: 30, trainingBudget: 0,
        };
        this.facilities = {
            reactorLevel: 1, coolingTower: 0, emergencyGenerator: 0,
            researchLab: 0, office: 0, barrier: 0, wasteStorage: 0,
            constructionQueue: [],
        };
        this.market = {
            currentPrice: 8, demand: 100, supply: 50, contracts: [],
            priceHistory: [], season: 'spring', peakHour: false,
        };
        this.politics = {
            publicOpinion: 70, govTrust: 70, intlReputation: 60,
            rulingParty: 'moderate', regulationLevel: 50, lobbyPower: 0,
            mediaRelations: 50, protestLevel: 0,
        };
        this.unlockedTechs = ['reactor_gen1', 'cooling_basic', 'fuel_low', 'control_analog'];
        this.accidentLog = []; this.eventLog = []; this.notifications = [];
        this.stats = {
            totalRevenue: 0, totalExpenses: 0, totalAccidents: 0,
            daysWithoutAccident: 0, maxDaysWithoutAccident: 0,
            techsResearched: 0, staffHired: 0, facilitiesBuilt: 0,
            minigamesPlayed: 0, minigamesWon: 0,
        };
        this.activeTab = 'dashboard';
        this.prestige = p;
        this.achievements = a;
    },
};
