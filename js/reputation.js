// ===== 동균전기 - 기업 평판 시스템 (히든 수치) =====

const ReputationSystem = {
    // 평판은 UI에 직접 표시하지 않음 (히든)
    // 간접적으로 뉴스/이벤트로만 알 수 있음

    update() {
        const rep = GameState.reputation;
        // 안전 투자 비율에 따른 평판 변동
        const safetyBudget = GameState.economy.budget.safety;
        if (safetyBudget >= 35) rep.score = Math.min(100, rep.score + 0.02);
        else if (safetyBudget <= 15) rep.score = Math.max(0, rep.score - 0.03);

        // 무사고 보너스
        if (GameState.stats.daysWithoutAccident > 30) rep.score = Math.min(100, rep.score + 0.01);

        // 사고 시 하락 (check에서 처리)
        // 노후도 방치 시 하락
        if (GameState.reactor.aging > 50) rep.score = Math.max(0, rep.score - 0.02);

        // 평판 효과 적용
        this.applyEffects();
    },

    applyEffects() {
        const rep = GameState.reputation;
        // 채용 난이도 (평판 낮으면 스킬 상승 느려짐)
        rep.hiringMod = rep.score >= 60 ? 1.2 : rep.score >= 40 ? 1.0 : 0.7;
        // 보험료 할인/할증
        rep.insuranceMod = rep.score >= 70 ? 0.8 : rep.score >= 40 ? 1.0 : 1.5;
        // 대출 금리 (평판 높으면 금리 우대)
        rep.loanRateMod = rep.score >= 60 ? 0.8 : rep.score >= 30 ? 1.0 : 1.3;
    },

    onAccident() {
        GameState.reputation.score = Math.max(0, GameState.reputation.score - 5);
    },

    onScandal(severity) {
        GameState.reputation.score = Math.max(0, GameState.reputation.score - severity);
    },

    onPositiveAction(amount) {
        GameState.reputation.score = Math.min(100, GameState.reputation.score + amount);
    },

    // 뉴스에서 간접 표현
    getHint() {
        const s = GameState.reputation.score;
        if (s >= 80) return '업계 최고의 안전 기업으로 평가받고 있습니다.';
        if (s >= 60) return '안정적인 운영으로 좋은 평판을 유지하고 있습니다.';
        if (s >= 40) return '업계에서 평범한 평가를 받고 있습니다.';
        if (s >= 20) return '일부 전문가들이 안전 우려를 제기하고 있습니다.';
        return '업계 내 심각한 불신이 확산되고 있습니다.';
    },

    getLevel() {
        const s = GameState.reputation.score;
        if (s >= 80) return { name: '최우수', icon: '🏆', color: '#00e5ff' };
        if (s >= 60) return { name: '우수', icon: '⭐', color: '#00e676' };
        if (s >= 40) return { name: '보통', icon: '📊', color: '#ffab00' };
        if (s >= 20) return { name: '주의', icon: '⚠️', color: '#ff6e40' };
        return { name: '위험', icon: '🚨', color: '#ff1744' };
    },
};
