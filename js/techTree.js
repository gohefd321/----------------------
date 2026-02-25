// ===== 동균전기 - 대규모 확장 테크트리 (12계열 80+기술) =====

const TechTree = {
    techs: {
        // ===== ⚛️ 원자로 계열 =====
        reactor_gen1: { id: 'reactor_gen1', name: '1세대 가압경수로', category: 'reactor', desc: '구형 수동 제어 원자로', cost: 0, prereq: [], effects: '기본 원자로', unlocked: true },
        reactor_gen2: { id: 'reactor_gen2', name: '2세대 원자로', category: 'reactor', desc: '자동 제어 + 이중 격납건물', cost: 300, prereq: ['reactor_gen1'], effects: '효율+0.2 / 안전+15' },
        reactor_pressure: { id: 'reactor_pressure', name: '고압 운전 모드', category: 'reactor', desc: '고압 운전으로 효율 향상', cost: 400, prereq: ['reactor_gen2'], effects: '효율+0.1 / 임계압력+30' },
        reactor_gen3: { id: 'reactor_gen3', name: '3세대 원자로', category: 'reactor', desc: '수동안전계통, 노심용융 방지', cost: 800, prereq: ['reactor_gen2'], effects: '효율+0.15 / 안전+30' },
        reactor_gen3p: { id: 'reactor_gen3p', name: '3세대+ 원자로', category: 'reactor', desc: '향상된 수동 안전', cost: 1000, prereq: ['reactor_gen3'], effects: '안전+20 / 멜트다운온도+100' },
        reactor_fast: { id: 'reactor_fast', name: '고속증식로', category: 'reactor', desc: '연료 재활용, 후반 강함', cost: 1500, prereq: ['reactor_gen3'], effects: '효율+0.4 / 연료비-50%' },
        reactor_smr: { id: 'reactor_smr', name: 'SMR (소형모듈)', category: 'reactor', desc: '안전↑ 출력↓ 유지비↓', cost: 1200, prereq: ['reactor_gen3'], effects: '안전+50 / 출력-20' },
        reactor_htgr: { id: 'reactor_htgr', name: '초고온가스로', category: 'reactor', desc: '수소 생산 부수입', cost: 1800, prereq: ['reactor_gen3'], effects: '부수입+30%' },
        reactor_sodium: { id: 'reactor_sodium', name: '소듐냉각로', category: 'reactor', desc: '고효율 고위험', cost: 1400, prereq: ['reactor_gen3'], effects: '효율+0.5 / 안전-20' },
        reactor_molten: { id: 'reactor_molten', name: '용융염 원자로', category: 'reactor', desc: '진보적 설계, 폐기물 감소', cost: 2000, prereq: ['reactor_fast'], effects: '효율+0.3 / 안전+25' },
        reactor_fusion: { id: 'reactor_fusion', name: '핵융합', category: 'reactor', desc: '궁극의 에너지원', cost: 5000, prereq: ['reactor_fast', 'reactor_smr', 'mat_superconductor'], effects: '효율x3 / 사고 거의 제거' },
        // 2호기/3호기 해금
        reactor_unit2: { id: 'reactor_unit2', name: '2호기 건설 허가', category: 'reactor', desc: '두 번째 원자로 건설 가능', cost: 2000, prereq: ['reactor_gen3'], effects: '2호기 운영 가능' },
        reactor_unit3: { id: 'reactor_unit3', name: '3호기 건설 허가', category: 'reactor', desc: '세 번째 원자로 건설 가능', cost: 4000, prereq: ['reactor_unit2', 'reactor_fast'], effects: '3호기 운영 가능' },

        // ===== 🌡️ 냉각 기술 =====
        cooling_basic: { id: 'cooling_basic', name: '기본 냉각 펌프', category: 'cooling', desc: '기본 냉각수 순환', cost: 0, prereq: [], effects: '기본 냉각', unlocked: true },
        cooling_dual: { id: 'cooling_dual', name: '이중 냉각 펌프', category: 'cooling', desc: '이중 안전 냉각', cost: 200, prereq: ['cooling_basic'], effects: '안전+10' },
        cooling_seawater: { id: 'cooling_seawater', name: '해수 냉각', category: 'cooling', desc: '해수 활용 비상 냉각', cost: 350, prereq: ['cooling_dual'], effects: '비상 냉각력+30%' },
        cooling_passive: { id: 'cooling_passive', name: '패시브 냉각', category: 'cooling', desc: '전력 없이 작동, 전력상실 면역', cost: 600, prereq: ['cooling_dual'], effects: '안전+25 / 전력상실 면역' },
        cooling_spray: { id: 'cooling_spray', name: '격납건물 살수', category: 'cooling', desc: '격납건물 내부 살수 시스템', cost: 500, prereq: ['cooling_passive'], effects: '비상 온도 감소+20' },
        cooling_ai: { id: 'cooling_ai', name: 'AI 냉각 최적화', category: 'cooling', desc: 'AI가 냉각 자동 최적화', cost: 1200, prereq: ['cooling_passive', 'control_ai'], effects: '냉각+50% / 자동 조절' },
        cooling_quantum: { id: 'cooling_quantum', name: '양자 냉각', category: 'cooling', desc: '혁신적 냉각 기술', cost: 3000, prereq: ['cooling_ai', 'mat_superconductor'], effects: '온도 상한 -30%' },

        // ===== 🧠 제어 시스템 =====
        control_analog: { id: 'control_analog', name: '아날로그 계기판', category: 'control', desc: '수동 아날로그 제어', cost: 0, prereq: [], effects: '기본 제어', unlocked: true },
        control_digital: { id: 'control_digital', name: '디지털 제어', category: 'control', desc: '디지털 계측 시스템', cost: 250, prereq: ['control_analog'], effects: '안전+10 / 정밀도↑' },
        control_scada: { id: 'control_scada', name: 'SCADA 시스템', category: 'control', desc: '중앙 감시 제어', cost: 350, prereq: ['control_digital'], effects: '모니터링 정확도+20%' },
        control_auto: { id: 'control_auto', name: '자동 출력 조절', category: 'control', desc: '출력 자동 조절 시스템', cost: 500, prereq: ['control_digital'], effects: '출력 안정화' },
        control_failsafe: { id: 'control_failsafe', name: '페일세이프 시스템', category: 'control', desc: '고장 시 자동 안전 모드', cost: 700, prereq: ['control_auto'], effects: '비상 정지 자동화' },
        control_ai: { id: 'control_ai', name: 'AI 예측 안전', category: 'control', desc: 'AI가 사고 전 경고/대응', cost: 1000, prereq: ['control_auto', 'data_bigdata'], effects: '사고 확률-40%' },
        control_quantum_ai: { id: 'control_quantum_ai', name: '양자 AI 제어', category: 'control', desc: '양자 컴퓨팅 기반 완전 자동', cost: 2500, prereq: ['control_ai', 'data_ai_predict'], effects: '사고 확률-80%' },

        // ===== 🧱 방호/구조 =====
        shield_single: { id: 'shield_single', name: '단일 격납', category: 'shield', desc: '기본 격납 구조', cost: 150, prereq: [], effects: '기본 방호' },
        shield_double: { id: 'shield_double', name: '이중 격납', category: 'shield', desc: '이중 격납건물', cost: 400, prereq: ['shield_single'], effects: '안전+15' },
        shield_concrete: { id: 'shield_concrete', name: '강화 콘크리트', category: 'shield', desc: '초고강도 격납', cost: 700, prereq: ['shield_double'], effects: '안전+20' },
        shield_lead: { id: 'shield_lead', name: '납 차폐벽', category: 'shield', desc: '방사선 누출 방지', cost: 600, prereq: ['shield_double'], effects: '방사능 누출 피해-50%' },
        shield_seismic: { id: 'shield_seismic', name: '지진 면진 설계', category: 'shield', desc: '지진 피해 대폭 감소', cost: 1000, prereq: ['shield_concrete'], effects: '지진 피해-80%' },
        shield_tsunami: { id: 'shield_tsunami', name: '해일 방벽', category: 'shield', desc: '해일/홍수 완전 방어', cost: 1200, prereq: ['shield_concrete'], effects: '수해 면역' },
        shield_bunker: { id: 'shield_bunker', name: '지하 벙커', category: 'shield', desc: '극단적 비상 시 대피소', cost: 1500, prereq: ['shield_seismic', 'shield_tsunami'], effects: '최종 방호 수단' },

        // ===== ☢️ 연료 기술 =====
        fuel_low: { id: 'fuel_low', name: '저농축 우라늄', category: 'fuel', desc: '안정적, 효율 낮음', cost: 0, prereq: [], effects: '기본 연료', unlocked: true },
        fuel_high: { id: 'fuel_high', name: '고농축 우라늄', category: 'fuel', desc: '출력↑ 위험↑', cost: 250, prereq: ['fuel_low'], effects: '효율+0.3 / 위험↑' },
        fuel_pellet: { id: 'fuel_pellet', name: '고밀도 펠릿', category: 'fuel', desc: '연료 밀도 증가', cost: 350, prereq: ['fuel_high'], effects: '효율+0.1 / 연료비-10%' },
        fuel_mox: { id: 'fuel_mox', name: 'MOX 연료', category: 'fuel', desc: '플루토늄 혼합, 재활용', cost: 500, prereq: ['fuel_high'], effects: '효율+0.2 / 안전+5' },
        fuel_thorium: { id: 'fuel_thorium', name: '토륨 연료', category: 'fuel', desc: '매우 안전, 초기비용↑', cost: 800, prereq: ['fuel_mox'], effects: '안전+30 / 효율+0.1' },
        fuel_breed: { id: 'fuel_breed', name: '증식 연료 사이클', category: 'fuel', desc: '사용후 연료 재활용', cost: 1200, prereq: ['fuel_thorium', 'reactor_fast'], effects: '연료비-50%' },
        fuel_reprocess: { id: 'fuel_reprocess', name: '연료 재처리', category: 'fuel', desc: '장기 연료비 대폭 절감', cost: 1500, prereq: ['fuel_breed'], effects: '연료비-70%' },

        // ===== 🏗️ 건설 기술 =====
        build_basic: { id: 'build_basic', name: '기본 건설', category: 'build', desc: '표준 건설 공법', cost: 100, prereq: [], effects: '기본 건설' },
        build_modular: { id: 'build_modular', name: '모듈러 건설', category: 'build', desc: '건설 기간 단축', cost: 400, prereq: ['build_basic'], effects: '건설기간-30%' },
        build_prefab: { id: 'build_prefab', name: '프리패브 공법', category: 'build', desc: '공장 사전 제작', cost: 600, prereq: ['build_modular'], effects: '건설비-15%' },
        build_advanced: { id: 'build_advanced', name: '첨단 건설', category: 'build', desc: '건설비 절감', cost: 800, prereq: ['build_modular'], effects: '건설비-20%' },
        build_mega: { id: 'build_mega', name: '초대형 프로젝트', category: 'build', desc: '대형 시설 건설 가능', cost: 1500, prereq: ['build_advanced'], effects: '시설 최대레벨+1' },

        // ===== 📡 자동화 =====
        auto_monitor: { id: 'auto_monitor', name: '원격 감시', category: 'automation', desc: '원격 모니터링 시스템', cost: 300, prereq: [], effects: '사고 감지↑' },
        auto_robot: { id: 'auto_robot', name: '로봇 정비', category: 'automation', desc: '로봇이 설비 정비', cost: 600, prereq: ['auto_monitor'], effects: '정비비-30% / 노후도↓' },
        auto_drone: { id: 'auto_drone', name: '드론 점검', category: 'automation', desc: '드론 자동 점검', cost: 900, prereq: ['auto_robot'], effects: '점검 자동화' },
        auto_full: { id: 'auto_full', name: '완전 자동화', category: 'automation', desc: '무인 운전 가능', cost: 2000, prereq: ['auto_drone', 'control_ai'], effects: '인건비-50%' },
        auto_autonomous: { id: 'auto_autonomous', name: '🤖 자율운전 시스템', category: 'automation', desc: '원자로 완전 자율 운영', cost: 4000, prereq: ['auto_full', 'control_quantum_ai', 'data_ai_predict'], effects: '완전자동운전 해금' },

        // ===== 🔋 에너지 저장 =====
        store_battery: { id: 'store_battery', name: '대형 배터리', category: 'storage', desc: '전력 저장 시스템', cost: 500, prereq: [], effects: '피크 시 추가 수익' },
        store_flywheel: { id: 'store_flywheel', name: '플라이휠 저장', category: 'storage', desc: '회전 관성 에너지 저장', cost: 700, prereq: ['store_battery'], effects: '전력 안정성+15%' },
        store_hydrogen: { id: 'store_hydrogen', name: '수소 저장', category: 'storage', desc: '수소 생산/판매', cost: 1000, prereq: ['store_battery'], effects: '부수입 추가' },
        store_grid: { id: 'store_grid', name: '스마트 그리드', category: 'storage', desc: '전력망 최적화', cost: 1800, prereq: ['store_hydrogen', 'data_bigdata'], effects: '전력 판매 효율+20%' },

        // ===== 🔬 재료공학 (신규) =====
        mat_alloy: { id: 'mat_alloy', name: '고강도 합금', category: 'material', desc: '내열 합금 소재', cost: 400, prereq: [], effects: '노후도 진행-10%' },
        mat_ceramic: { id: 'mat_ceramic', name: '세라믹 코팅', category: 'material', desc: '고온 내식성 코팅', cost: 600, prereq: ['mat_alloy'], effects: '멜트다운 온도+50' },
        mat_nano: { id: 'mat_nano', name: '나노 소재', category: 'material', desc: '나노기술 적용', cost: 1000, prereq: ['mat_ceramic'], effects: '전반적 효율+10%' },
        mat_graphene: { id: 'mat_graphene', name: '그래핀 복합재', category: 'material', desc: '초강력 경량 소재', cost: 1500, prereq: ['mat_nano'], effects: '건설비-25% / 내구성↑' },
        mat_superconductor: { id: 'mat_superconductor', name: '초전도체', category: 'material', desc: '상온 초전도 기술', cost: 3000, prereq: ['mat_graphene'], effects: '전력 전송 효율+30%' },

        // ===== 🛡️ 환경안전 (신규) =====
        env_monitor: { id: 'env_monitor', name: '환경 모니터링', category: 'environment', desc: '주변 환경 감시', cost: 200, prereq: [], effects: '여론 안정화' },
        env_filter: { id: 'env_filter', name: '배기 필터', category: 'environment', desc: '방사성 배기 여과', cost: 400, prereq: ['env_monitor'], effects: '여론+5' },
        env_waste_basic: { id: 'env_waste_basic', name: '폐기물 저장', category: 'environment', desc: '사용후 연료 임시 저장', cost: 500, prereq: ['env_monitor'], effects: '폐기물 관리 기본' },
        env_waste_deep: { id: 'env_waste_deep', name: '심층 처분', category: 'environment', desc: '지하 영구 처분장', cost: 1200, prereq: ['env_waste_basic', 'build_advanced'], effects: '폐기물 문제 해결' },
        env_decontam: { id: 'env_decontam', name: '오염제거 기술', category: 'environment', desc: '방사능 오염 제거', cost: 800, prereq: ['env_filter'], effects: '사고 피해-30%' },
        env_cleanup: { id: 'env_cleanup', name: '생태 복원', category: 'environment', desc: '주변 생태계 복원', cost: 1500, prereq: ['env_decontam'], effects: '여론+15 / 국제 평판+10' },

        // ===== 📊 데이터/디지털 (신규) =====
        data_sensor: { id: 'data_sensor', name: 'IoT 센서망', category: 'data', desc: '시설 전역 센서 설치', cost: 300, prereq: [], effects: '모니터링 정밀도↑' },
        data_bigdata: { id: 'data_bigdata', name: '빅데이터 분석', category: 'data', desc: '운전 데이터 분석', cost: 600, prereq: ['data_sensor'], effects: '효율 최적화+5%' },
        data_digital_twin: { id: 'data_digital_twin', name: '디지털 트윈', category: 'data', desc: '원자로 가상 모델', cost: 1000, prereq: ['data_bigdata'], effects: '사고 예측 정밀도↑↑' },
        data_ai_predict: { id: 'data_ai_predict', name: 'AI 예측 모델', category: 'data', desc: '고장 예측 AI', cost: 1500, prereq: ['data_digital_twin', 'control_ai'], effects: '사고 확률-20% 추가' },
        data_blockchain: { id: 'data_blockchain', name: '블록체인 기록', category: 'data', desc: '변조 불가 운전 기록', cost: 800, prereq: ['data_bigdata'], effects: '스캔들 폭로 방지+50%' },

        // ===== 🌐 외교/협력 (신규) =====
        diplo_iaea: { id: 'diplo_iaea', name: 'IAEA 협력', category: 'diplomacy', desc: '국제 핵안전 기구 협력', cost: 500, prereq: [], effects: '국제 평판+10' },
        diplo_export: { id: 'diplo_export', name: '기술 수출', category: 'diplomacy', desc: '원전 기술 수출 계약', cost: 1000, prereq: ['diplo_iaea', 'reactor_gen3'], effects: '수익+20%' },
        diplo_joint: { id: 'diplo_joint', name: '국제 공동연구', category: 'diplomacy', desc: '해외 연구기관 협력', cost: 800, prereq: ['diplo_iaea'], effects: 'RP 생산+30%' },
        diplo_training: { id: 'diplo_training', name: '해외 인력 교류', category: 'diplomacy', desc: '선진국 기술자 교류', cost: 600, prereq: ['diplo_iaea'], effects: '직원 스킬+10' },
        diplo_alliance: { id: 'diplo_alliance', name: '핵안전 동맹', category: 'diplomacy', desc: '다국적 안전 협약', cost: 2000, prereq: ['diplo_export', 'diplo_joint'], effects: '규제 완화 / 평판+20' },
    },

    categories: {
        reactor: { name: '⚛️ 원자로', color: '#00e5ff' },
        cooling: { name: '🌡️ 냉각', color: '#00e676' },
        control: { name: '🧠 제어', color: '#7c4dff' },
        shield: { name: '🧱 방호', color: '#ff6e40' },
        fuel: { name: '☢️ 연료', color: '#ffab00' },
        build: { name: '🏗️ 건설', color: '#8d6e63' },
        automation: { name: '📡 자동화', color: '#26c6da' },
        storage: { name: '🔋 저장', color: '#66bb6a' },
        material: { name: '🔬 재료', color: '#ef5350' },
        environment: { name: '🛡️ 환경', color: '#4caf50' },
        data: { name: '📊 데이터', color: '#42a5f5' },
        diplomacy: { name: '🌐 외교', color: '#ab47bc' },
    },

    research(techId) {
        const tech = this.techs[techId];
        if (!tech) return { success: false, msg: '존재하지 않는 기술' };
        if (GameState.hasTech(techId)) return { success: false, msg: '이미 해금됨' };
        for (const p of (tech.prereq || [])) {
            if (!GameState.hasTech(p)) return { success: false, msg: `선행 기술 [${this.techs[p]?.name}] 필요` };
        }
        const discount = 1 - PrestigeSystem.getValue('techDiscount');
        const cost = Math.floor(tech.cost * discount);
        if (GameState.researchPoints < cost) return { success: false, msg: `RP 부족 (필요: ${cost})` };

        GameState.researchPoints -= cost;
        GameState.unlockedTechs.push(techId);
        GameState.stats.techsResearched++;
        GameState.addLog('tech', `🔬 [${tech.name}] 해금!`);
        SFX.play('research');
        this.applyEffects(techId);
        return { success: true, msg: `[${tech.name}] 연구 완료!` };
    },

    applyEffects(techId) {
        const r = GameState.reactor;
        switch (techId) {
            case 'reactor_gen3': r.meltdownTemp = 800; break;
            case 'reactor_gen3p': r.meltdownTemp += 100; break;
            case 'reactor_fast': r.maxOutput = 140; r.efficiency += 0.4; break;
            case 'reactor_smr': r.maxOutput = 80; r.safety += 50; break;
            case 'reactor_htgr': r.maxOutput = 110; break;
            case 'reactor_sodium': r.maxOutput = 150; r.safety -= 20; break;
            case 'reactor_molten': r.efficiency += 0.3; r.safety += 25; break;
            case 'reactor_fusion': r.maxOutput = 200; r.efficiency *= 3; r.meltdownTemp = 2000; break;
            case 'reactor_pressure': r.criticalPressure += 30; break;
            case 'fuel_high': r.maxOutput = 120; break;
            case 'cooling_quantum': r.meltdownTemp += 200; break;
            case 'mat_ceramic': r.meltdownTemp += 50; break;
        }
    },

    canResearch(id) {
        const t = this.techs[id];
        if (!t || GameState.hasTech(id)) return false;
        for (const p of (t.prereq || [])) if (!GameState.hasTech(p)) return false;
        const discount = 1 - PrestigeSystem.getValue('techDiscount');
        return GameState.researchPoints >= Math.floor(t.cost * discount);
    },

    isAvailable(id) {
        const t = this.techs[id];
        if (!t || GameState.hasTech(id)) return false;
        for (const p of (t.prereq || [])) if (!GameState.hasTech(p)) return false;
        return true;
    },

    // 테크트리 가시성: 선행기술 해금 시에만 표시
    isVisible(id) {
        const t = this.techs[id];
        if (!t) return false;
        if (t.unlocked || GameState.hasTech(id)) return true;
        // 선행기술 중 하나라도 해금되어 있으면 보임
        if (!t.prereq || t.prereq.length === 0) return true;
        return t.prereq.some(p => GameState.hasTech(p));
    },

    getTechsByCategory(cat) { return Object.values(this.techs).filter(t => t.category === cat); },
};
