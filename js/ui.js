// ===== 동균전기 - UI 시스템 전면 재작성 =====

const UI = {
    currentTab: 'dashboard',

    init() {
        this.bindTabs();
        this.bindTopBar();
        this.bindOverlay();
        this.renderAllTabs();
        this.updateSpeedButtons();
        this._emergencyTimer = null;
    },

    // === 탭 시스템 ===
    bindTabs() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                SFX.play('tab');
                this.switchTab(btn.dataset.tab);
            });
        });
    },

    switchTab(tab) {
        this.currentTab = tab;
        GameState.activeTab = tab;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
        this.renderTab(tab);
    },

    renderAllTabs() {
        this.renderDashboard();
        this.renderEconomy();
        this.renderStaff();
        this.renderPolitics();
        this.renderResearch();
        this.renderFacilities();
        this.renderMarket();
        this.renderNews();
        this.renderPrestige();
    },

    renderTab(tab) {
        switch (tab) {
            case 'dashboard': this.renderDashboard(); break;
            case 'economy': this.renderEconomy(); break;
            case 'staff': this.renderStaff(); break;
            case 'politics': this.renderPolitics(); break;
            case 'research': this.renderResearch(); break;
            case 'facilities': this.renderFacilities(); break;
            case 'market': this.renderMarket(); break;
            case 'news': this.renderNews(); break;
            case 'prestige': this.renderPrestige(); break;
        }
    },

    // === 상단 바 ===
    bindTopBar() {
        document.getElementById('btn-pause').addEventListener('click', () => { GameState.paused = !GameState.paused; this.updateSpeedButtons(); });
        document.getElementById('btn-speed1').addEventListener('click', () => { GameState.speed = 1; GameState.paused = false; this.updateSpeedButtons(); });
        document.getElementById('btn-speed2').addEventListener('click', () => { GameState.speed = 2; GameState.paused = false; this.updateSpeedButtons(); });
        document.getElementById('btn-speed3').addEventListener('click', () => { GameState.speed = 3; GameState.paused = false; this.updateSpeedButtons(); });
    },

    updateSpeedButtons() {
        document.getElementById('btn-pause').classList.toggle('active', GameState.paused);
        document.getElementById('btn-speed1').classList.toggle('active', !GameState.paused && GameState.speed === 1);
        document.getElementById('btn-speed2').classList.toggle('active', !GameState.paused && GameState.speed === 2);
        document.getElementById('btn-speed3').classList.toggle('active', !GameState.paused && GameState.speed === 3);
    },

    updateTopBar() {
        document.getElementById('stat-money').textContent = GameState.money.toLocaleString();
        document.getElementById('stat-rp').textContent = GameState.researchPoints.toLocaleString();
        document.getElementById('stat-opinion').textContent = Math.round(GameState.politics.publicOpinion);
        document.getElementById('stat-gov').textContent = Math.round(GameState.politics.govTrust);
        document.getElementById('stat-prestige').textContent = GameState.prestige.points;
        document.getElementById('stat-day').textContent = ((GameState.day - 1) % 365 + 1);
        document.getElementById('stat-year').textContent = Math.ceil(GameState.day / 365);
        document.getElementById('stat-season').textContent = MarketSystem.getSeasonName();
        document.getElementById('notif-count').textContent = GameState.notifications.length;

        const op = GameState.politics.publicOpinion;
        document.getElementById('stat-opinion').style.color = op > 60 ? 'var(--green)' : op > 30 ? 'var(--yellow)' : 'var(--red)';
        const gt = GameState.politics.govTrust;
        document.getElementById('stat-gov').style.color = gt > 60 ? 'var(--green)' : gt > 30 ? 'var(--yellow)' : 'var(--red)';

        // 업적 바
        const ap = Achievements.getProgress();
        document.getElementById('achievement-progress').textContent = `${ap.unlocked}/${ap.total}`;
    },

    // === 매 틱 업데이트 ===
    update() {
        this.updateTopBar();
        this.updateTicker();
        if (this.currentTab === 'dashboard') { this.updateDashboardLive(); this.updateDashboardGraphs(); }
        if (this.currentTab === 'market') this.updateMarketChart();
    },

    // === 하단 티커 ===
    updateTicker() {
        const ticker = document.getElementById('event-ticker');
        if (GameState.eventLog.length > 0) {
            const latest = GameState.eventLog[0];
            ticker.textContent = `[${Math.ceil(latest.day / 365)}년 ${((latest.day - 1) % 365 + 1)}일] ${latest.message}`;
            ticker.className = `ticker ticker-${latest.type}`;
        }
    },

    // =====================================
    // 대시보드 탭
    // =====================================
    renderDashboard() {
        const el = document.getElementById('tab-dashboard');
        const r = GameState.reactor;
        const risk = Reactor.getRiskLevel();
        el.innerHTML = `
        <div class="dash-grid">
            <div class="dash-card reactor-card">
                <div class="card-title">⚛️ 원자로 상태</div>
                <div class="reactor-visual-wrap">
                    <div class="reactor-glow-d" id="dash-glow"></div>
                    <div class="reactor-core-d" id="dash-core">
                        <div id="dash-status" class="status-icon-d ${r.scrammed ? 'scrammed' : r.output > 80 ? 'warning' : 'normal'}">${r.scrammed ? '⏹' : r.output > 80 ? '⚠' : '✓'}</div>
                    </div>
                </div>
                <div class="gauges-compact">
                    ${this.gauge('출력', r.output + '%', r.output, 'output')}
                    ${this.gauge('온도', Math.round(r.temperature) + '℃', (r.temperature / r.meltdownTemp * 100), 'temp')}
                    ${this.gauge('압력', Math.round(r.pressure) + ' atm', (r.pressure / r.criticalPressure * 100), 'pressure')}
                    ${this.gauge('노후도', r.aging.toFixed(1) + '%', r.aging, 'aging')}
                </div>
                <div class="mini-stats-row">
                    <div class="ms"><span class="ms-l">안전도</span><span class="ms-v">${r.safety.toFixed(1)}</span></div>
                    <div class="ms"><span class="ms-l">효율</span><span class="ms-v">x${r.efficiency.toFixed(2)}</span></div>
                    <div class="ms"><span class="ms-l">위험도</span><span class="ms-v" style="color:${risk > 30 ? 'var(--red)' : risk > 15 ? 'var(--yellow)' : 'var(--green)'}">${risk.toFixed(1)}</span></div>
                </div>
                <div class="control-section">
                    <label class="ctrl-label">출력 조절</label>
                    <div class="slider-row">
                        <input type="range" id="dash-output-slider" min="0" max="${r.maxOutput}" value="${r.output}" class="slider">
                        <span class="slider-val" id="dash-output-val">${r.output}%</span>
                    </div>
                    <div class="action-row">
                        <button class="btn-act btn-scram" id="dash-scram" ${r.scrammed ? 'disabled' : ''}><span>🛑 긴급 정지</span></button>
                        <button class="btn-act btn-restart" id="dash-restart" ${!r.scrammed ? 'disabled' : ''}><span>🔄 재가동</span></button>
                    </div>
                </div>
            </div>
            <div class="dash-card">
                <div class="card-title">📊 경영 요약</div>
                <div class="summary-grid">
                    <div class="sum-item"><span class="sum-l">일일 수익</span><span class="sum-v">${Math.floor(r.output * r.efficiency * GameState.market.currentPrice).toLocaleString()}</span></div>
                    <div class="sum-item"><span class="sum-l">일일 지출</span><span class="sum-v">${StaffSystem.calculateTotalSalary().toLocaleString()}</span></div>
                    <div class="sum-item"><span class="sum-l">직원 수</span><span class="sum-v">${StaffSystem.getTotalStaff()}명</span></div>
                    <div class="sum-item"><span class="sum-l">평균 사기</span><span class="sum-v">${GameState.staff.avgMorale}%</span></div>
                    <div class="sum-item"><span class="sum-l">지역</span><span class="sum-v">${(ExternalSystem.regions[GameState.region] || {}).name || '안정'}</span></div>
                    <div class="sum-item"><span class="sum-l">전력 가격</span><span class="sum-v">${GameState.market.currentPrice}만원/MW</span></div>
                    <div class="sum-item"><span class="sum-l">총 부채</span><span class="sum-v">${GameState.economy.totalDebt.toLocaleString()}</span></div>
                    <div class="sum-item"><span class="sum-l">신용등급</span><span class="sum-v">${GameState.economy.creditRating}</span></div>
                    <div class="sum-item"><span class="sum-l">보험</span><span class="sum-v">${Economy.insuranceTiers[GameState.economy.insurance.tier].name}</span></div>
                    <div class="sum-item"><span class="sum-l">무사고</span><span class="sum-v">${GameState.stats.daysWithoutAccident}일</span></div>
                    <div class="sum-item"><span class="sum-l">해금 기술</span><span class="sum-v">${GameState.unlockedTechs.length}개</span></div>
                </div>
                <div class="card-title" style="margin-top:12px">📈 실시간 모니터링</div>
                <div class="dash-graphs">
                    <div class="mini-graph"><div class="mg-label">🌡️ 온도</div><div class="mg-chart" id="graph-temp"></div></div>
                    <div class="mini-graph"><div class="mg-label">💨 압력</div><div class="mg-chart" id="graph-pressure"></div></div>
                    <div class="mini-graph"><div class="mg-label">⚠️ 위험도</div><div class="mg-chart" id="graph-risk"></div></div>
                </div>
            </div>
            <div class="dash-card log-card">
                <div class="card-title">📋 이벤트 로그</div>
                <div class="log-list" id="dash-log">
                    ${GameState.eventLog.slice(0, 30).map(l => `<div class="log-e log-${l.type}"><span class="log-d">[${Math.ceil(l.day / 365)}년]</span> ${l.message}</div>`).join('')}
                </div>
            </div>
        </div>`;
        // 이벤트 바인딩
        document.getElementById('dash-output-slider')?.addEventListener('input', e => { Reactor.setOutput(parseInt(e.target.value)); });
        document.getElementById('dash-scram')?.addEventListener('click', () => { Reactor.scram(); this.renderDashboard(); });
        document.getElementById('dash-restart')?.addEventListener('click', () => { Reactor.restart(); this.renderDashboard(); });
    },

    updateDashboardLive() {
        const r = GameState.reactor;
        const sl = document.getElementById('dash-output-slider');
        if (sl && document.activeElement !== sl) { sl.max = r.maxOutput; sl.value = r.output; }
        const sv = document.getElementById('dash-output-val');
        if (sv) sv.textContent = r.output + '%';
        // 게이지 업데이트
        this.updateGauge('output', r.output, r.output + '%');
        this.updateGauge('temp', (r.temperature / r.meltdownTemp * 100), Math.round(r.temperature) + '℃');
        this.updateGauge('pressure', (r.pressure / r.criticalPressure * 100), Math.round(r.pressure) + ' atm');
        this.updateGauge('aging', r.aging, r.aging.toFixed(1) + '%');
        // 코어 비주얼
        const core = document.getElementById('dash-core');
        const glow = document.getElementById('dash-glow');
        if (core) {
            const int = r.output / 100;
            const tr = r.temperature / r.meltdownTemp;
            if (r.scrammed) { core.style.background = 'var(--s2)'; if (glow) glow.style.opacity = '0'; }
            else {
                const col = tr > 0.7 ? `rgba(255,60,60,${0.8 + int * 0.2})` : tr > 0.4 ? `rgba(255,170,0,${0.6 + int * 0.3})` : `rgba(0,229,255,${0.4 + int * 0.4})`;
                core.style.background = `radial-gradient(circle, ${col}, var(--s2))`;
                if (glow) { glow.style.opacity = '1'; glow.style.boxShadow = `0 0 ${20 + int * 40}px ${col}`; }
            }
        }
    },

    // =====================================
    // 경제 탭
    // =====================================
    renderEconomy() {
        const e = GameState.economy;
        const el = document.getElementById('tab-economy');
        el.innerHTML = `
        <div class="tab-content-grid">
            <div class="card">
                <div class="card-title">📊 예산 배분</div>
                <p class="card-desc">각 분야 예산 비율을 조절하세요. 합계는 자동으로 100%가 됩니다.</p>
                ${Object.entries(e.budget).map(([k, v]) => `
                <div class="budget-row">
                    <span class="budget-label">${{ safety: '🛡️ 안전', research: '🔬 연구', facility: '🏗️ 시설', staff: '👥 인사' }[k]}</span>
                    <input type="range" class="slider sm" min="0" max="60" value="${v}" data-budget="${k}">
                    <span class="budget-val">${v}%</span>
                </div>`).join('')}
            </div>
            <div class="card">
                <div class="card-title">🏦 대출</div>
                <div class="card-desc">신용등급: <strong>${e.creditRating}</strong> | 현재 대출: ${e.loans.length}/3건 | 총 부채: ${e.totalDebt.toLocaleString()}만원</div>
                <div class="options-list">
                    ${Economy.loanOptions.map((l, i) => `
                    <div class="option-item">
                        <div class="opt-info"><strong>${l.name}</strong><br>${l.amount.toLocaleString()}만원 / 이자 ${l.interest * 100}% / ${l.term}일 / 최소 ${l.minCredit}</div>
                        <button class="btn-sm btn-primary" data-loan="${i}">대출</button>
                    </div>`).join('')}
                </div>
                ${e.loans.length > 0 ? `<div class="card-sub"><strong>진행 중 대출</strong>${e.loans.map(l => `<div class="sub-item">${l.name}: ${l.remaining.toLocaleString()}만원 (${l.daysLeft}일 남음)</div>`).join('')}</div>` : ''}
            </div>
            <div class="card">
                <div class="card-title">📈 투자</div>
                <div class="options-list">
                    ${Economy.investmentOptions.map(o => `
                    <div class="option-item">
                        <div class="opt-info"><strong>${o.name}</strong><br>위험 ${o.risk * 100}% / 수익 ${o.returnRate * 100}% / 최소 ${o.minAmount.toLocaleString()}</div>
                        <button class="btn-sm btn-secondary" data-invest="${o.id}">투자</button>
                    </div>`).join('')}
                </div>
                ${e.investments.length > 0 ? `<div class="card-sub"><strong>진행 중 투자</strong>${e.investments.map(inv => { const o = Economy.investmentOptions.find(x => x.id === inv.type); return `<div class="sub-item">${o?.name}: ${inv.amount.toLocaleString()}만원</div>`; }).join('')}</div>` : ''}
            </div>
            <div class="card">
                <div class="card-title">🛡️ 보험</div>
                <div class="options-list">
                    ${Economy.insuranceTiers.map((t, i) => `
                    <div class="option-item ${e.insurance.tier === i ? 'selected' : ''}">
                        <div class="opt-info"><strong>${t.name}</strong><br>월 보험료: ${t.premium.toLocaleString()}만원 / 보상률: ${t.coverage * 100}%</div>
                        <button class="btn-sm ${e.insurance.tier === i ? 'btn-disabled' : 'btn-secondary'}" data-insurance="${i}" ${e.insurance.tier === i ? 'disabled' : ''}>선택</button>
                    </div>`).join('')}
                </div>
            </div>
            <div class="card">
                <div class="card-title">📋 분기 실적</div>
                <div class="summary-grid">
                    <div class="sum-item"><span class="sum-l">분기 수익</span><span class="sum-v">${e.quarterlyReport.revenue.toLocaleString()}</span></div>
                    <div class="sum-item"><span class="sum-l">분기 지출</span><span class="sum-v">${e.quarterlyReport.expenses.toLocaleString()}</span></div>
                    <div class="sum-item"><span class="sum-l">세율</span><span class="sum-v">${(e.taxRate * 100).toFixed(0)}%</span></div>
                </div>
            </div>
        </div>`;
        // 이벤트
        el.querySelectorAll('[data-budget]').forEach(s => s.addEventListener('input', e2 => {
            Economy.setBudget(e2.target.dataset.budget, parseInt(e2.target.value));
            this.renderEconomy();
        }));
        el.querySelectorAll('[data-loan]').forEach(b => b.addEventListener('click', e2 => {
            const r = Economy.takeLoan(parseInt(e2.target.dataset.loan));
            this.showToast(r.msg); this.renderEconomy();
        }));
        el.querySelectorAll('[data-invest]').forEach(b => b.addEventListener('click', e2 => {
            const opt = Economy.investmentOptions.find(o => o.id === e2.target.dataset.invest);
            const r = Economy.invest(e2.target.dataset.invest, opt.minAmount);
            this.showToast(r.msg); this.renderEconomy();
        }));
        el.querySelectorAll('[data-insurance]').forEach(b => b.addEventListener('click', e2 => {
            Economy.setInsurance(parseInt(e2.target.dataset.insurance));
            this.renderEconomy();
        }));
    },

    // =====================================
    // 인사 탭
    // =====================================
    renderStaff() {
        const s = GameState.staff;
        const el = document.getElementById('tab-staff');
        el.innerHTML = `
        <div class="tab-content-grid">
            <div class="card wide-card">
                <div class="card-title">👥 부서 현황</div>
                <div class="card-desc">총 직원: ${StaffSystem.getTotalStaff()}명 | 평균 사기: ${s.avgMorale}% | 노조 강도: ${s.unionStrength}%</div>
                <div class="dept-grid">
                    ${Object.entries(StaffSystem.deptInfo).map(([k, info]) => {
            const d = s.departments[k];
            return `<div class="dept-card">
                            <div class="dept-header"><span class="dept-icon">${info.icon}</span><span class="dept-name">${info.name}</span></div>
                            <div class="dept-stats">
                                <div class="ds"><span class="ds-l">인원</span><span class="ds-v">${d.count}명</span></div>
                                <div class="ds"><span class="ds-l">숙련도</span><span class="ds-v">${d.skill.toFixed(0)}%</span></div>
                                ${this.miniBar(d.skill)}
                                <div class="ds"><span class="ds-l">사기</span><span class="ds-v">${d.morale.toFixed(0)}%</span></div>
                                ${this.miniBar(d.morale, d.morale > 60 ? 'var(--green)' : d.morale > 30 ? 'var(--yellow)' : 'var(--red)')}
                                <div class="ds"><span class="ds-l">급여</span><span class="ds-v">${info.baseSalary}만/월</span></div>
                                <div class="ds effect"><span class="ds-l">효과</span><span class="ds-v">${info.effect}</span></div>
                            </div>
                            <div class="dept-actions">
                                <button class="btn-sm btn-primary" data-hire="${k}">+1 채용</button>
                                <button class="btn-sm btn-danger" data-fire="${k}" ${d.count <= 1 ? 'disabled' : ''}>-1 해고</button>
                            </div>
                        </div>`;
        }).join('')}
                </div>
            </div>
            <div class="card">
                <div class="card-title">📚 교육 훈련</div>
                <p class="card-desc">교육 예산을 설정하면 주 1회 전 직원 숙련도가 상승합니다.</p>
                <div class="budget-row">
                    <span class="budget-label">월간 교육 예산</span>
                    <input type="range" class="slider sm" id="training-budget" min="0" max="5000" step="100" value="${s.trainingBudget}">
                    <span class="budget-val">${s.trainingBudget.toLocaleString()}만원</span>
                </div>
            </div>
        </div>`;
        el.querySelectorAll('[data-hire]').forEach(b => b.addEventListener('click', e => { const r = StaffSystem.hire(e.target.dataset.hire); this.showToast(r.msg); this.renderStaff(); }));
        el.querySelectorAll('[data-fire]').forEach(b => b.addEventListener('click', e => { const r = StaffSystem.fire(e.target.dataset.fire); this.showToast(r.msg); this.renderStaff(); }));
        document.getElementById('training-budget')?.addEventListener('input', e => { StaffSystem.setTrainingBudget(parseInt(e.target.value)); this.renderStaff(); });
    },

    // =====================================
    // 정치 탭
    // =====================================
    renderPolitics() {
        const p = GameState.politics;
        const el = document.getElementById('tab-politics');
        const partyName = ExternalSystem.parties[p.rulingParty]?.name || '중도당';
        el.innerHTML = `
        <div class="tab-content-grid">
            <div class="card">
                <div class="card-title">🏛️ 정치 상황</div>
                <div class="pol-stats">
                    ${this.polBar('시민 여론', p.publicOpinion, '👥')}
                    ${this.polBar('정부 신뢰', p.govTrust, '🏛️')}
                    ${this.polBar('국제 평판', p.intlReputation, '🌐')}
                    ${this.polBar('언론 관계', p.mediaRelations, '📰')}
                    ${this.polBar('규제 수준', p.regulationLevel, '📋')}
                </div>
                <div class="summary-grid" style="margin-top:16px">
                    <div class="sum-item"><span class="sum-l">집권 정당</span><span class="sum-v">${partyName}</span></div>
                    <div class="sum-item"><span class="sum-l">시위 수준</span><span class="sum-v" style="color:${p.protestLevel > 30 ? 'var(--red)' : 'var(--green)'}">${p.protestLevel.toFixed(0)}</span></div>
                    <div class="sum-item"><span class="sum-l">로비 파워</span><span class="sum-v">${p.lobbyPower.toFixed(1)}</span></div>
                </div>
            </div>
            <div class="card">
                <div class="card-title">🤝 로비 활동</div>
                <p class="card-desc">자금을 투입하여 정부 신뢰도를 높이고 규제를 완화합니다.</p>
                <div class="lobby-btns">
                    <button class="btn-sm btn-primary" data-lobby="3000">3,000만원</button>
                    <button class="btn-sm btn-primary" data-lobby="10000">10,000만원</button>
                    <button class="btn-sm btn-primary" data-lobby="30000">30,000만원</button>
                </div>
            </div>
            <div class="card">
                <div class="card-title">🎮 외교/협상</div>
                <p class="card-desc">정부·국제기구와 직접 협상합니다.</p>
                <button class="btn-md btn-secondary" id="start-diplomacy">🤝 협상 시작</button>
            </div>
        </div>`;
        el.querySelectorAll('[data-lobby]').forEach(b => b.addEventListener('click', e => { const r = ExternalSystem.lobby(parseInt(e.target.dataset.lobby)); this.showToast(r.msg); this.renderPolitics(); }));
        document.getElementById('start-diplomacy')?.addEventListener('click', () => { Minigames.startDiplomacy(); this.renderMinigame(); });
    },

    // =====================================
    // 연구 탭
    // =====================================
    renderResearch() {
        const el = document.getElementById('tab-research');
        el.innerHTML = `
        <div class="research-grid">
            ${Object.entries(TechTree.categories).map(([catId, cat]) => `
            <div class="tech-category-panel">
                <div class="tech-cat-title" style="color:${cat.color}">${cat.name}</div>
                <div class="tech-list">
                    ${TechTree.getTechsByCategory(catId).map(t => {
            const unlocked = GameState.hasTech(t.id);
            const canRes = TechTree.canResearch(t.id);
            const avail = TechTree.isAvailable(t.id);
            const visible = TechTree.isVisible(t.id);
            if (!visible) return ''; // 테크트리 안개: 미연구 숨김
            const disc = 1 - PrestigeSystem.getValue('techDiscount');
            const cost = Math.floor(t.cost * disc);
            const cls = unlocked ? 'unlocked' : canRes ? 'available' : avail ? 'insufficient' : 'locked';
            return `<button class="tech-node ${cls}" data-tech="${t.id}" ${unlocked || (!canRes && !avail) ? 'disabled' : ''}>
                            <div class="tn-name">${t.name}</div>
                            <div class="tn-cost">${unlocked ? '✓ 해금' : cost > 0 ? 'RP ' + cost : '기본'}</div>
                            <div class="tn-desc">${t.effects || t.desc}</div>
                            ${t.prereq?.length ? `<div class="tn-prereq">필요: ${t.prereq.map(p => TechTree.techs[p]?.name).join(', ')}</div>` : ''}
                        </button>`;
        }).join('')}
                </div>
            </div>`).join('')}
        </div>`;
        el.querySelectorAll('[data-tech]').forEach(b => b.addEventListener('click', e => {
            const r = TechTree.research(e.target.closest('[data-tech]').dataset.tech);
            r.success ? this.showToast('✅ ' + r.msg) : this.showToast(r.msg);
            SFX.play(r.success ? 'research' : 'click');
            this.renderResearch();
        }));
    },

    // =====================================
    // 시설 탭
    // =====================================
    renderFacilities() {
        const el = document.getElementById('tab-facilities');
        el.innerHTML = `
        <div class="tab-content-grid">
            ${Object.entries(FacilitySystem.facilities).map(([k, fac]) => {
            const lv = GameState.facilities[k] || 0;
            const building = GameState.facilities.constructionQueue.find(q => q.key === k);
            const maxed = lv >= fac.maxLevel;
            return `<div class="card facility-card">
                    <div class="card-title">${fac.icon} ${fac.name} <span class="fac-lv">Lv.${lv}/${fac.maxLevel}</span></div>
                    <div class="fac-desc">${lv > 0 ? fac.desc[lv - 1] : '미건설'}</div>
                    <div class="fac-effect">${fac.effect}</div>
                    ${building ? `<div class="fac-building">🔨 건설 중... (${building.daysLeft}일 남음)${this.miniBar((1 - building.daysLeft / building.totalDays) * 100, 'var(--cyan)')}</div>` :
                    maxed ? `<div class="fac-maxed">✅ 최대 레벨</div>` :
                        `<div class="fac-next">다음: ${fac.desc[lv]} | 비용: ${fac.costs[lv]?.toLocaleString()}만원 | ${fac.buildDays[lv]}일</div>
                       <button class="btn-sm btn-primary" data-build="${k}">건설</button>`
                }
                </div>`;
        }).join('')}
            <div class="card">
                <div class="card-title">🔨 건설 대기열</div>
                ${GameState.facilities.constructionQueue.length === 0 ? '<p class="card-desc">진행 중인 건설이 없습니다.</p>' :
                GameState.facilities.constructionQueue.map(q => `<div class="sub-item">${FacilitySystem.facilities[q.key].name} Lv.${q.targetLevel} - ${q.daysLeft}일 남음</div>`).join('')}
            </div>
        </div>`;
        el.querySelectorAll('[data-build]').forEach(b => b.addEventListener('click', e => {
            const r = FacilitySystem.build(e.target.dataset.build);
            this.showToast(r.msg); this.renderFacilities();
        }));
    },

    // =====================================
    // 시장 탭
    // =====================================
    renderMarket() {
        const m = GameState.market;
        const el = document.getElementById('tab-market');
        el.innerHTML = `
        <div class="tab-content-grid">
            <div class="card wide-card">
                <div class="card-title">📊 전력 시장</div>
                <div class="market-stats">
                    <div class="ms-big"><span class="ms-l">현재 가격</span><span class="ms-v price-val">${m.currentPrice} 만원/MW</span></div>
                    <div class="ms-big"><span class="ms-l">수요</span><span class="ms-v">${m.demand}</span></div>
                    <div class="ms-big"><span class="ms-l">공급</span><span class="ms-v">${m.supply}</span></div>
                    <div class="ms-big"><span class="ms-l">계절</span><span class="ms-v">${MarketSystem.getSeasonName()}</span></div>
                    <div class="ms-big"><span class="ms-l">피크</span><span class="ms-v">${m.peakHour ? '🔴 예' : '⚪ 아니오'}</span></div>
                </div>
                <div class="chart-area" id="price-chart"></div>
            </div>
            <div class="card">
                <div class="card-title">📋 전력 계약</div>
                <div class="card-desc">현재 계약: ${m.contracts.length}/3건</div>
                <div class="options-list">
                    ${MarketSystem.contractOptions.map((c, i) => `
                    <div class="option-item">
                        <div class="opt-info"><strong>${c.name}</strong><br>${c.duration}일 / 보너스 +${c.bonus * 100}% / 최소출력 ${c.minOutput}% / 페널티 ${c.penalty.toLocaleString()}</div>
                        <button class="btn-sm btn-primary" data-contract="${i}">체결</button>
                    </div>`).join('')}
                </div>
                ${m.contracts.length > 0 ? `<div class="card-sub"><strong>진행 중</strong>${m.contracts.map(c => `<div class="sub-item">${c.name}: ${c.daysLeft}일 남음 (위반: ${c.violations}회)</div>`).join('')}</div>` : ''}
            </div>
        </div>`;
        el.querySelectorAll('[data-contract]').forEach(b => b.addEventListener('click', e => {
            const r = MarketSystem.signContract(parseInt(e.target.dataset.contract));
            this.showToast(r.msg); this.renderMarket();
        }));
        this.drawPriceChart();
    },

    drawPriceChart() {
        const container = document.getElementById('price-chart');
        if (!container) return;
        const history = GameState.market.priceHistory.slice(-60);
        if (history.length < 2) { container.innerHTML = '<p style="color:var(--dim)">데이터 수집 중...</p>'; return; }
        const max = Math.max(...history.map(h => h.price), 15);
        const min = Math.min(...history.map(h => h.price), 3);
        const w = container.clientWidth || 500;
        const h = 120;
        const points = history.map((d, i) => {
            const x = (i / (history.length - 1)) * w;
            const y = h - ((d.price - min) / (max - min)) * h;
            return `${x},${y}`;
        }).join(' ');
        container.innerHTML = `<svg width="${w}" height="${h + 20}" style="width:100%">
            <polyline points="${points}" fill="none" stroke="var(--cyan)" stroke-width="2"/>
            <text x="0" y="${h + 15}" fill="var(--dim)" font-size="10">${min.toFixed(1)}</text>
            <text x="${w - 30}" y="12" fill="var(--dim)" font-size="10">${max.toFixed(1)}</text>
        </svg>`;
    },

    updateMarketChart() { this.drawPriceChart(); },

    // =====================================
    // 명성/프레스티지 탭
    // =====================================
    renderPrestige() {
        const p = GameState.prestige;
        const el = document.getElementById('tab-prestige');
        const potentialPts = PrestigeSystem.calculatePrestigePoints();
        const achProgress = Achievements.getProgress();
        el.innerHTML = `
        <div class="tab-content-grid">
            <div class="card">
                <div class="card-title">⭐ 명성 시스템</div>
                <div class="prestige-hero">
                    <div class="ph-pts">${p.points} <span class="ph-label">명성 포인트</span></div>
                    <div class="ph-sub">총 ${p.totalRuns}회 플레이 | 최고 ${p.highestYear}년 운영</div>
                    <div class="ph-potential">현재 환생 시 획득: <strong>+${potentialPts}P</strong></div>
                </div>
            </div>
            <div class="card wide-card">
                <div class="card-title">🔧 영구 업그레이드</div>
                <div class="upgrade-grid">
                    ${Object.entries(PrestigeSystem.upgrades).map(([id, u]) => {
            const lv = PrestigeSystem.getLevel(id);
            const maxed = lv >= u.maxLevel;
            const cost = maxed ? '-' : u.cost[lv];
            return `<div class="upgrade-item ${maxed ? 'maxed' : ''}">
                            <div class="ui-name">${u.name}</div>
                            <div class="ui-desc">${u.desc}</div>
                            <div class="ui-level">Lv.${lv}/${u.maxLevel}</div>
                            ${!maxed ? `<button class="btn-sm btn-accent" data-upgrade="${id}" ${p.points < cost ? 'disabled' : ''}>${cost}P</button>` : '<span class="ui-max">MAX</span>'}
                        </div>`;
        }).join('')}
                </div>
            </div>
            <div class="card wide-card">
                <div class="card-title">🏆 업적 (${achProgress.unlocked}/${achProgress.total} - ${achProgress.percent}%)</div>
                <div class="ach-grid">
                    ${Object.entries(Achievements.defs).map(([id, def]) => {
            const done = !!GameState.achievements[id];
            const hidden = def.secret && !done;
            return `<div class="ach-item ${done ? 'done' : ''} ${hidden ? 'hidden' : ''}">
                            <span class="ach-icon">${hidden ? '❓' : def.icon}</span>
                            <div class="ach-info"><div class="ach-name">${hidden ? '???' : def.name}</div><div class="ach-desc">${hidden ? '숨겨진 업적' : def.desc}</div></div>
                        </div>`;
        }).join('')}
                </div>
            </div>
        </div>`;
        el.querySelectorAll('[data-upgrade]').forEach(b => b.addEventListener('click', e => {
            const r = PrestigeSystem.buyUpgrade(e.target.dataset.upgrade);
            this.showToast(r.msg); this.renderPrestige();
        }));
    },

    // =====================================
    // 미니게임 렌더링
    // =====================================
    renderMinigame() {
        const overlay = document.getElementById('minigame-overlay');
        if (!Minigames.active) { overlay.classList.remove('visible'); overlay.innerHTML = ''; return; }
        overlay.classList.add('visible');
        GameState.paused = true; this.updateSpeedButtons();

        const mg = Minigames.active;
        switch (mg.type) {
            case 'emergency': this.renderEmergencyMG(overlay, mg.data); break;
            case 'inspection': this.renderInspectionMG(overlay, mg.data); break;
            case 'controlrod': this.renderControlRodMG(overlay, mg.data); break;
            case 'diplomacy': this.renderDiplomacyMG(overlay, mg.data); break;
            case 'pipe': this.renderPipeMG(overlay, mg.data); break;
            case 'shielding': this.renderShieldingMG(overlay, mg.data); break;
            case 'trading': this.renderTradingMG(overlay, mg.data); break;
            case 'maintenance': this.renderMaintenanceMG(overlay, mg.data); break;
            case 'paperwork': this.renderPaperworkMG(overlay, mg.data); break;
        }
    },

    renderEmergencyMG(el, data) {
        if (this._emergencyTimer) { clearInterval(this._emergencyTimer); this._emergencyTimer = null; }
        const step = data.steps[data.currentStep];
        const TIMER_SEC = 5;
        const colors = ['🔴', '🟡', '🟢'];
        el.innerHTML = `<div class="mg-content emergency-mg">
            <h2>🚨 사고 대응</h2>
            <div class="emergency-timer-bar"><div class="etb-fill" id="etb-fill"></div></div>
            <div class="emergency-timer" id="em-timer">${TIMER_SEC}</div>
            <p class="mg-step">단계 ${data.currentStep + 1}/${data.steps.length}: ${step.text}</p>
            <div class="mg-options">${step.options.map((o, i) => {
            const c = i === 0 ? colors[0] : i === step.options.length - 1 ? colors[2] : colors[1];
            return `<button class="mg-btn emergency-choice" data-mg-choice="${i}">${c} ${o}</button>`;
        }).join('')}</div>
            <div class="mg-score">현재 점수: ${data.score}/${data.currentStep}</div>
        </div>`;
        // 5초 카운트다운
        let remaining = TIMER_SEC * 10;
        const fill = document.getElementById('etb-fill');
        const timerEl = document.getElementById('em-timer');
        this._emergencyTimer = setInterval(() => {
            remaining--;
            if (fill) fill.style.width = (remaining / (TIMER_SEC * 10) * 100) + '%';
            if (timerEl) timerEl.textContent = (remaining / 10).toFixed(1);
            if (remaining <= 0) {
                clearInterval(this._emergencyTimer); this._emergencyTimer = null;
                // 시간 초과 → 최악 선택 (마지막 옵션)
                const r = Minigames.answerEmergency(step.options.length - 1);
                if (r?.completed) setTimeout(() => { Game._mgRenderedId = null; this.renderMinigame(); }, 500);
                else { Game._mgRenderedId = null; this.renderMinigame(); }
            }
        }, 100);
        el.querySelectorAll('[data-mg-choice]').forEach(b => b.addEventListener('click', e => {
            if (this._emergencyTimer) { clearInterval(this._emergencyTimer); this._emergencyTimer = null; }
            const r = Minigames.answerEmergency(parseInt(e.target.closest('[data-mg-choice]').dataset['mgChoice']));
            if (r?.completed) { setTimeout(() => { Game._mgRenderedId = null; this.renderMinigame(); }, 500); }
            else { Game._mgRenderedId = null; this.renderMinigame(); }
        }));
    },

    renderInspectionMG(el, data) {
        el.innerHTML = `<div class="mg-content inspection-mg">
            <h2>🔍 안전 점검</h2>
            <p>각 항목을 점검하세요 (${data.checkedCount}/${data.items.length})</p>
            <div class="insp-grid">${data.items.map((item, i) => `
                <button class="insp-item ${item.checked ? (item.passed ? 'pass' : 'fail') : ''}" data-insp="${i}" ${item.checked ? 'disabled' : ''}>
                    <div class="insp-name">${item.name}</div>
                    ${item.checked ? `<div class="insp-result">${item.passed ? '✅ 합격' : '❌ 불합격'} (${item.value}%)</div>` : '<div class="insp-hint">점검하기</div>'}
                </button>`).join('')}</div>
        </div>`;
        el.querySelectorAll('[data-insp]').forEach(b => b.addEventListener('click', e => {
            Minigames.checkInspectionItem(parseInt(e.target.closest('[data-insp]').dataset.insp));
            this.renderMinigame();
        }));
    },

    renderControlRodMG(el, data) {
        el.innerHTML = `<div class="mg-content controlrod-mg">
            <h2>⚖️ 제어봉 조절</h2>
            <p>목표 출력: <strong>${data.targetOutput}%</strong> (허용 오차: ±${data.tolerance}%)</p>
            <p>현재 출력: <strong style="color:${Math.abs(data.currentOutput - data.targetOutput) <= data.tolerance ? 'var(--green)' : 'var(--red)'}">${data.currentOutput.toFixed(1)}%</strong></p>
            <div class="rod-sliders">${data.rods.map((v, i) => `
                <div class="rod-row"><span>제어봉 ${i + 1}</span><input type="range" class="slider" min="0" max="100" value="${v}" data-rod="${i}"><span>${v}%</span></div>`).join('')}</div>
            <button class="btn-md btn-primary" id="confirm-rod">확정</button>
        </div>`;
        el.querySelectorAll('[data-rod]').forEach(s => s.addEventListener('input', e => {
            Minigames.adjustRod(parseInt(e.target.dataset.rod), parseInt(e.target.value));
            this.renderMinigame();
        }));
        document.getElementById('confirm-rod')?.addEventListener('click', () => { Minigames.confirmControlRod(); this.renderMinigame(); });
    },

    renderDiplomacyMG(el, data) {
        if (data.completed) { this.renderMinigame(); return; }
        const round = data.rounds[data.currentRound];
        el.innerHTML = `<div class="mg-content diplomacy-mg">
            <h2>🤝 ${data.title}</h2>
            <p class="mg-context">${data.context}</p>
            <p class="mg-question">${round.text}</p>
            <div class="mg-options">${round.options.map((o, i) => `<button class="mg-btn diplo-btn" data-diplo="${i}">
                <span>${o.text}</span>
                <span class="diplo-effects">${o.gov > 0 ? '👍' : ''}${o.gov < 0 ? '👎' : ''} ${o.cost > 0 ? `💰-${o.cost.toLocaleString()}` : ''}</span>
            </button>`).join('')}</div>
        </div>`;
        el.querySelectorAll('[data-diplo]').forEach(b => b.addEventListener('click', e => {
            Minigames.chooseDiplomacy(parseInt(e.target.closest('[data-diplo]').dataset.diplo));
            this.renderMinigame();
        }));
    },

    // =====================================
    // 게임 오버/승리 오버레이
    // =====================================
    bindOverlay() {
        document.getElementById('overlay-btn').addEventListener('click', () => {
            document.getElementById('game-overlay').classList.remove('visible');
            Minigames.close(); Game._mgRenderedId = null;
            GameState.reset(); ExternalSystem.reset();
            this.renderAllTabs(); GameState.paused = true; this.updateSpeedButtons();
        });
        document.getElementById('overlay-prestige-btn').addEventListener('click', () => {
            const pts = PrestigeSystem.prestige();
            this.showToast(`⭐ +${pts} 명성 포인트 획득!`);
            document.getElementById('game-overlay').classList.remove('visible');
            Minigames.close(); Game._mgRenderedId = null;
            GameState.reset(); ExternalSystem.reset();
            this.renderAllTabs(); GameState.paused = true; this.updateSpeedButtons();
            this.switchTab('prestige');
        });
    },

    showGameOver() {
        const reasons = {
            meltdown: { title: '☢️ 멜트다운', text: '노심 용융! 치명적 방사능 유출!' },
            shutdown: { title: '🏛️ 폐쇄 명령', text: '정부가 발전소 폐쇄를 명령했습니다.' },
            bankrupt: { title: '💸 파산', text: '기업이 파산했습니다.' },
            opinion: { title: '📢 여론 붕괴', text: '시민 여론이 완전히 무너졌습니다.' },
            victory: { title: '🏆 30년 운영 성공!', text: '축하합니다!' },
        };
        const r = reasons[GameState.gameOverReason] || reasons.meltdown;
        const stats = `<div class="go-stats">
            <p>📅 ${GameState.day.toLocaleString()}일 (${Math.ceil(GameState.day / 365)}년)</p>
            <p>💰 총 수익: ${GameState.stats.totalRevenue.toLocaleString()}</p>
            <p>🔬 기술: ${GameState.unlockedTechs.length}개</p>
            <p>🚨 사고: ${GameState.stats.totalAccidents}회</p>
            <p>🛡 최대 무사고: ${GameState.stats.maxDaysWithoutAccident}일</p>
            <p>⭐ 환생 시 획득: +${PrestigeSystem.calculatePrestigePoints()}P</p>
        </div>`;
        // ☢️ 멜트다운 시 방사능 확산 지도
        const radMap = GameState.gameOverReason === 'meltdown' ? `<div class="rad-map">
            <svg viewBox="0 0 300 200" class="rad-svg">
                <circle cx="150" cy="100" r="20" fill="rgba(255,61,61,0.9)" class="rad-c1"/>
                <circle cx="150" cy="100" r="50" fill="rgba(255,61,61,0.4)" class="rad-c2"/>
                <circle cx="150" cy="100" r="90" fill="rgba(255,171,0,0.2)" class="rad-c3"/>
                <circle cx="150" cy="100" r="130" fill="rgba(255,171,0,0.08)" class="rad-c4"/>
                <text x="150" y="105" text-anchor="middle" fill="white" font-size="12" font-weight="bold">☢️</text>
                <text x="150" y="160" text-anchor="middle" fill="var(--red)" font-size="9">오염 구역</text>
                <text x="60" y="60" fill="var(--yellow)" font-size="8">대피 구역</text>
                <text x="220" y="40" fill="var(--dim)" font-size="8">경계 구역</text>
            </svg>
        </div>` : '';
        document.getElementById('overlay-title').textContent = r.title;
        document.getElementById('overlay-text').innerHTML = r.text + radMap + stats;
        document.getElementById('overlay-prestige-btn').style.display = '';
        document.getElementById('game-overlay').classList.add('visible');
    },

    // === 유틸리티 ===
    gauge(label, valueText, percent, id) {
        const p = Math.min(100, Math.max(0, percent));
        const cls = p > 70 ? 'danger' : p > 50 ? 'warning' : '';
        return `<div class="g-item"><div class="g-head"><span class="g-l">${label}</span><span class="g-v" id="g-v-${id}">${valueText}</span></div>
        <div class="g-track"><div class="g-fill ${cls} ${id === 'aging' ? 'aging' : ''}" id="g-f-${id}" style="width:${p}%"></div></div></div>`;
    },

    updateGauge(id, percent, text) {
        const fill = document.getElementById(`g-f-${id}`);
        const val = document.getElementById(`g-v-${id}`);
        if (fill) {
            fill.style.width = Math.min(100, Math.max(0, percent)) + '%';
            fill.className = 'g-fill' + (id === 'aging' ? ' aging' : '') + (percent > 70 ? ' danger' : percent > 50 ? ' warning' : '');
        }
        if (val) val.textContent = text;
    },

    miniBar(percent, color = 'var(--cyan)') {
        return `<div class="mini-bar"><div class="mini-bar-fill" style="width:${Math.min(100, percent)}%;background:${color}"></div></div>`;
    },

    polBar(label, value, icon) {
        const color = value > 60 ? 'var(--green)' : value > 30 ? 'var(--yellow)' : 'var(--red)';
        return `<div class="pol-item"><span class="pol-icon">${icon}</span><span class="pol-label">${label}</span>
        <div class="pol-track"><div class="pol-fill" style="width:${value}%;background:${color}"></div></div>
        <span class="pol-val">${Math.round(value)}</span></div>`;
    },

    // === 📰 이벤트 카드 팝업 ===
    showEventCard(icon, title, effects) {
        const card = document.createElement('div');
        card.className = 'event-card';
        card.innerHTML = `<div class="ec-icon">${icon}</div><div class="ec-body"><div class="ec-title">${title}</div><div class="ec-effects">${effects}</div></div>`;
        document.body.appendChild(card);
        requestAnimationFrame(() => card.classList.add('show'));
        setTimeout(() => { card.classList.remove('show'); setTimeout(() => card.remove(), 400); }, 3000);
        card.addEventListener('click', () => { card.classList.remove('show'); setTimeout(() => card.remove(), 400); });
    },

    // === 🌍 지역 선택 ===
    showRegionSelect() {
        const overlay = document.getElementById('minigame-overlay');
        overlay.classList.add('visible');
        overlay.innerHTML = `<div class="mg-content region-select">
            <h2>🌍 발전소 위치 선택</h2>
            <p class="card-desc">지역마다 리스크와 보상이 다릅니다. 신중히 선택하세요.</p>
            <div class="region-grid">
                ${Object.entries(ExternalSystem.regions).map(([id, r]) => `
                <button class="region-card" data-region="${id}">
                    <div class="rc-name">${r.name}</div>
                    <div class="rc-desc">${r.desc}</div>
                    <div class="rc-stats">전력가격 x${r.priceMod} | 보조금 x${r.subsidyMod}</div>
                </button>`).join('')}
            </div>
        </div>`;
        overlay.querySelectorAll('[data-region]').forEach(b => b.addEventListener('click', e => {
            GameState.region = e.target.closest('[data-region]').dataset.region;
            overlay.classList.remove('visible');
            overlay.innerHTML = '';
            this.showToast(`🌍 ${ExternalSystem.regions[GameState.region].name} 선택!`);
            this.renderDashboard();
        }));
    },

    // === 📊 대시보드 실시간 그래프 ===
    updateDashboardGraphs() {
        this._drawMiniGraph('graph-temp', GameState.history.temp, GameState.reactor.meltdownTemp, 'var(--red)', 150);
        this._drawMiniGraph('graph-pressure', GameState.history.pressure, GameState.reactor.criticalPressure, 'var(--yellow)', 50);
        this._drawMiniGraph('graph-risk', GameState.history.risk, 50, 'var(--orange)', 0);
    },

    _drawMiniGraph(id, data, dangerLine, color, minVal) {
        const el = document.getElementById(id);
        if (!el || data.length < 2) return;
        const w = el.clientWidth || 200, h = 50;
        const max = Math.max(dangerLine * 1.1, ...data);
        const min = Math.min(minVal, ...data);
        const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / (max - min)) * h}`).join(' ');
        const dangerY = h - ((dangerLine - min) / (max - min)) * h;
        const latest = data[data.length - 1];
        el.innerHTML = `<svg width="${w}" height="${h + 14}" style="width:100%">
            <line x1="0" y1="${dangerY}" x2="${w}" y2="${dangerY}" stroke="var(--red)" stroke-width="1" stroke-dasharray="3,3" opacity="0.5"/>
            <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.5"/>
            <text x="${w - 2}" y="${h + 12}" text-anchor="end" fill="var(--dim)" font-size="9">${latest.toFixed?.(1) ?? latest}</text>
        </svg>`;
    },

    showToast(msg) {
        const t = document.createElement('div');
        t.className = 'toast'; t.textContent = msg;
        document.body.appendChild(t);
        requestAnimationFrame(() => t.classList.add('show'));
        setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2500);
    },

    // =====================================
    // 📰 뉴스 탭
    // =====================================
    renderNews() {
        const el = document.getElementById('tab-news');
        if (!el) return;
        const articles = this._generateNews();
        el.innerHTML = `
        <div class="tab-content-grid">
            <div class="card" style="grid-column:1/-1">
                <div class="card-title">📰 동균일보 <span style="font-size:11px;color:var(--dim)">v${Game.VERSION} | ${GameState.year}년차 ${GameState.day % 365}일</span></div>
                <div class="news-list">
                    ${articles.map(a => `<div class="news-article">
                        <div class="na-header"><span class="na-icon">${a.icon}</span><span class="na-title">${a.title}</span></div>
                        <div class="na-body">${a.body}</div>
                    </div>`).join('')}
                </div>
            </div>
            <div class="card">
                <div class="card-title">📊 여론 동향</div>
                <div class="news-opinion">
                    ${this.miniBar(GameState.politics.publicOpinion, GameState.politics.publicOpinion > 50 ? 'var(--green)' : 'var(--red)')}
                    <p style="font-size:11px;color:var(--dim);margin-top:8px">여론: ${Math.round(GameState.politics.publicOpinion)}%</p>
                    <p style="font-size:11px;color:var(--txt2);margin-top:4px">${ReputationSystem.getHint()}</p>
                </div>
            </div>
            <div class="card">
                <div class="card-title">🛠️ 게임 관리</div>
                <button class="btn-sm btn-primary" onclick="UI.showSaveLoad()" style="width:100%;margin:4px 0">💾 저장/불러오기</button>
                <button class="btn-sm" onclick="Tutorial.start()" style="width:100%;margin:4px 0">📖 튜토리얼 다시보기</button>
                <button class="btn-sm" onclick="SFX.toggle();UI.showToast(SFX.enabled?'🔊 사운드 ON':'🔇 사운드 OFF')" style="width:100%;margin:4px 0">${SFX.enabled ? '🔊 사운드 끄기' : '🔇 사운드 켜기'}</button>
            </div>
        </div>`;
    },

    _generateNews() {
        const articles = [];
        const r = GameState.reactor;
        const p = GameState.politics;
        // 상황 기반 뉴스 생성
        if (r.aging > 60) articles.push({ icon: '🏚️', title: '노후 원전 안전 우려', body: `현재 노후도 ${r.aging.toFixed(1)}%로 전문가들이 안전성에 우려를 표명하고 있습니다.` });
        if (GameState.greedLevel > 50) articles.push({ icon: '⚡', title: '"출력 지나치게 높다" 전문가 경고', body: '일부 엔지니어들이 현재 출력 수준에 대해 비공식적으로 우려를 표했습니다.' });
        if (p.publicOpinion > 70) articles.push({ icon: '😊', title: '원전 신뢰도 상승', body: `여론 조사 결과 ${Math.round(p.publicOpinion)}%가 원전 운영을 지지하고 있습니다.` });
        if (p.publicOpinion < 30) articles.push({ icon: '😠', title: '반핵 시위 확산', body: '시민단체들이 원전 폐쇄를 요구하며 연일 시위를 벌이고 있습니다.' });
        if (GameState.money > 100000) articles.push({ icon: '💰', title: '원전 운영사 실적 호조', body: `자금 ${GameState.money.toLocaleString()}만원으로 안정적인 재정 상태를 유지하고 있습니다.` });
        if (GameState.money < 5000) articles.push({ icon: '📉', title: '원전 운영사 재정 위기', body: '자금 부족으로 인한 정비 지연이 우려되고 있습니다.' });
        if (GameState.stats.daysWithoutAccident > 100) articles.push({ icon: '🛡️', title: `무사고 ${GameState.stats.daysWithoutAccident}일 달성`, body: '안전 운영에 대한 긍정적 평가가 이어지고 있습니다.' });
        if (ScandalSystem.activeScandals.length > 0) articles.push({ icon: '🕵️', title: '내부 비리 의혹', body: '소식통에 따르면 내부에서 불투명한 관행이 있다는 소문이 돌고 있습니다.' });
        // 기본 뉴스
        articles.push({ icon: '📋', title: '일일 브리핑', body: `${GameState.year}년차 ${GameState.day % 365}일. 출력 ${r.output}%, 온도 ${r.temperature.toFixed(0)}℃, 안전 등급 ${r.safety.toFixed(0)}.` });
        articles.push({ icon: '📡', title: '기술 리포트', body: `해금 기술 ${GameState.unlockedTechs.length}개, 연구 포인트 ${GameState.researchPoints} RP 보유 중.` });
        return articles;
    },

    // =====================================
    // 💾 저장/불러오기 UI
    // =====================================
    showSaveLoad() {
        const overlay = document.getElementById('minigame-overlay');
        overlay.classList.add('visible');
        const slots = [];
        for (let i = 1; i <= SaveSystem.SLOTS; i++) slots.push({ slot: i, info: SaveSystem.getSlotInfo(i) });
        const autoInfo = SaveSystem.getSlotInfo('auto');
        overlay.innerHTML = `<div class="mg-content save-load-ui">
            <h2>💾 저장 / 불러오기</h2>
            <div class="save-slots">
                ${autoInfo ? `<div class="save-slot"><div class="ss-header">🔄 자동 저장</div>
                    <div class="ss-info">${autoInfo.date} | ${autoInfo.year}년차 | ${autoInfo.money?.toLocaleString()}만원</div>
                    <button class="btn-sm btn-primary" data-load="auto">불러오기</button></div>` : ''}
                ${slots.map(s => `<div class="save-slot">
                    <div class="ss-header">슬롯 ${s.slot}</div>
                    <div class="ss-info">${s.info ? `${s.info.date} | ${s.info.year}년차 | ${s.info.money?.toLocaleString()}만원` : '비어있음'}</div>
                    <div class="ss-btns">
                        <button class="btn-sm btn-primary" data-save="${s.slot}">저장</button>
                        ${s.info ? `<button class="btn-sm" data-load="${s.slot}">불러오기</button>
                        <button class="btn-sm btn-danger" data-delete="${s.slot}">삭제</button>` : ''}
                    </div>
                </div>`).join('')}
            </div>
            <button class="btn-sm" onclick="document.getElementById('minigame-overlay').classList.remove('visible')" style="margin-top:12px;width:100%">닫기</button>
        </div>`;
        overlay.querySelectorAll('[data-save]').forEach(b => b.addEventListener('click', e => {
            const r = SaveSystem.save(parseInt(e.target.dataset.save));
            this.showToast(r.msg); this.showSaveLoad();
        }));
        overlay.querySelectorAll('[data-load]').forEach(b => b.addEventListener('click', e => {
            const r = SaveSystem.load(e.target.dataset.load === 'auto' ? 'auto' : parseInt(e.target.dataset.load));
            this.showToast(r.msg); overlay.classList.remove('visible');
        }));
        overlay.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', e => {
            SaveSystem.deleteSlot(parseInt(e.target.dataset.delete));
            this.showToast('🗑️ 삭제됨'); this.showSaveLoad();
        }));
    },

    // =====================================
    // 🎮 모드 선택 (일반/샌드박스)
    // =====================================
    showModeSelect() {
        const overlay = document.getElementById('minigame-overlay');
        overlay.classList.add('visible');
        overlay.innerHTML = `<div class="mg-content mode-select">
            <h2>⚛️ 동균전기 ${Game.VERSION}</h2>
            <p class="card-desc">게임 모드를 선택하세요</p>
            <div class="region-grid" style="grid-template-columns:1fr 1fr;margin-top:20px">
                <button class="region-card" data-mode="normal">
                    <div class="rc-name">🎮 일반 모드</div>
                    <div class="rc-desc">사고, 재정, 여론을 관리하며 생존하세요</div>
                    <div class="rc-stats">업적 · 명성 활성화</div>
                </button>
                <button class="region-card" data-mode="sandbox">
                    <div class="rc-name">🏖️ 샌드박스</div>
                    <div class="rc-desc">무한 자금, 사고 없음. 자유롭게 실험하세요</div>
                    <div class="rc-stats">업적 · 명성 비활성화</div>
                </button>
            </div>
        </div>`;
        overlay.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', e => {
            const mode = e.target.closest('[data-mode]').dataset.mode;
            GameState.sandbox = (mode === 'sandbox');
            if (GameState.sandbox) {
                GameState.money = 999999;
                GameState.researchPoints = 9999;
                Object.values(TechTree.techs).forEach(t => {
                    if (!GameState.hasTech(t.id)) { GameState.unlockedTechs.push(t.id); TechTree.applyEffects(t.id); }
                });
            }
            overlay.classList.remove('visible');
            overlay.innerHTML = '';
            Tutorial.start();
        }));
    },

    // =====================================
    // 새 미니게임 렌더러들
    // =====================================
    renderPipeMG(el, data) {
        const arrows = ['→', '↓', '←', '↑'];
        el.innerHTML = `<div class="mg-content"><h2>🧩 ${data.name}</h2>
            <p>파이프를 클릭하여 회전하세요. 올바른 방향으로 연결!</p>
            <div class="pipe-grid">${data.grid.map((v, i) =>
            `<button class="pipe-cell ${v === data.solution[i] ? 'correct' : ''}" data-pipe="${i}">${arrows[v]}</button>`
        ).join('')}</div>
            <div class="mg-score">이동: ${data.moves}</div>
        </div>`;
        el.querySelectorAll('[data-pipe]').forEach(b => b.addEventListener('click', e => {
            const r = Minigames.rotatePipe(parseInt(e.target.dataset.pipe));
            if (r?.completed) { this.showToast('✅ 파이프 연결 성공!'); setTimeout(() => { Game._mgRenderedId = null; this.renderMinigame(); }, 500); }
            else { Game._mgRenderedId = null; this.renderMinigame(); }
        }));
    },

    renderShieldingMG(el, data) {
        el.innerHTML = `<div class="mg-content"><h2>🎯 ${data.name}</h2>
            <p>방사선 입자를 클릭하여 차단하세요! (${data.hits}/6)</p>
            <div class="shielding-area">
                ${data.particles.map((p, i) => p.hit ? '' :
            `<button class="particle" style="left:${p.x}px;top:${p.y}px" data-particle="${i}">☢</button>`
        ).join('')}
            </div>
        </div>`;
        el.querySelectorAll('[data-particle]').forEach(b => b.addEventListener('click', e => {
            const r = Minigames.hitParticle(parseInt(e.target.dataset.particle));
            if (r?.completed) { this.showToast('✅ 차폐 성공!'); setTimeout(() => { Game._mgRenderedId = null; this.renderMinigame(); }, 500); }
            else { Game._mgRenderedId = null; this.renderMinigame(); }
        }));
    },

    renderTradingMG(el, data) {
        const prices = data.prices;
        const idx = data.currentIdx;
        const w = 280, h = 120;
        const max = Math.max(...prices) + 1, min = Math.min(...prices) - 1;
        const pts = prices.slice(0, idx + 1).map((v, i) => `${(i / (prices.length - 1)) * w},${h - ((v - min) / (max - min)) * h}`).join(' ');
        el.innerHTML = `<div class="mg-content"><h2>📊 ${data.name}</h2>
            <p>전력 가격: <strong>${prices[idx]}</strong>만원/MW (${idx + 1}/${prices.length})</p>
            <div class="trading-chart"><svg width="${w}" height="${h}" style="width:100%">
                <polyline points="${pts}" fill="none" stroke="var(--cyan)" stroke-width="2"/>
            </svg></div>
            <div class="mg-options">
                ${!data.bought ? `<button class="mg-btn" data-trade="buy">📈 매수 (${prices[idx]})</button>` :
                `<button class="mg-btn" data-trade="sell">📉 매도 (수익: ${((prices[idx] - data.buyPrice) * 1000).toFixed(0)})</button>`}
                <button class="mg-btn" data-trade="next">⏭️ 다음 턴</button>
            </div>
        </div>`;
        el.querySelectorAll('[data-trade]').forEach(b => b.addEventListener('click', e => {
            const r = Minigames.tradingAction(e.target.dataset.trade);
            if (r?.completed) { this.showToast(r.profit > 0 ? `✅ 수익 +${r.profit}` : `❌ 손실 ${r.profit}`); setTimeout(() => { Game._mgRenderedId = null; this.renderMinigame(); }, 600); }
            else { Game._mgRenderedId = null; this.renderMinigame(); }
        }));
    },

    renderMaintenanceMG(el, data) {
        el.innerHTML = `<div class="mg-content"><h2>🔧 ${data.name}</h2>
            <p>올바른 정비 순서대로 클릭하세요!</p>
            <div class="mg-selected">선택: ${data.selected.map((s, i) => `<span class="ms-step">${i + 1}. ${s}</span>`).join(' → ') || '(없음)'}</div>
            <div class="mg-options">${data.shuffled.filter(s => !data.selected.includes(s)).map(s =>
            `<button class="mg-btn" data-mstep="${s}">${s}</button>`
        ).join('')}</div>
        </div>`;
        el.querySelectorAll('[data-mstep]').forEach(b => b.addEventListener('click', e => {
            const r = Minigames.selectMaintenanceStep(e.target.dataset.mstep);
            if (r?.completed) { this.showToast(r.success ? '✅ 정비 성공!' : '❌ 순서 오류!'); setTimeout(() => { Game._mgRenderedId = null; this.renderMinigame(); }, 600); }
            else { Game._mgRenderedId = null; this.renderMinigame(); }
        }));
    },

    renderPaperworkMG(el, data) {
        const foundErrors = data.found.filter(i => !data.items[i].correct).length;
        const totalErrors = data.items.filter(i => !i.correct).length;
        el.innerHTML = `<div class="mg-content"><h2>📝 ${data.name}</h2>
            <p>오류가 있는 항목을 클릭하세요! (발견: ${foundErrors}/${totalErrors})</p>
            <div class="paperwork-list">${data.items.map((item, i) => {
            const found = data.found.includes(i);
            const cls = found ? (item.correct ? 'pw-wrong-flag' : 'pw-found') : '';
            return `<button class="pw-item ${cls}" data-pw="${i}" ${found ? 'disabled' : ''}>${item.text}</button>`;
        }).join('')}</div>
        </div>`;
        el.querySelectorAll('[data-pw]').forEach(b => b.addEventListener('click', e => {
            const r = Minigames.markPaperworkError(parseInt(e.target.dataset.pw));
            if (r?.completed) { this.showToast(r.success ? '✅ 검토 통과!' : '❌ 검토 미흡!'); setTimeout(() => { Game._mgRenderedId = null; this.renderMinigame(); }, 600); }
            else { Game._mgRenderedId = null; this.renderMinigame(); }
        }));
    },
};
