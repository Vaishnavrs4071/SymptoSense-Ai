// SymptoSense AI - Dynamic Risk Assessment Engine Core Logic

// 1. Initial State Definitions
const DEFAULT_BLUEPRINT = {
    thresholds: {
        medium: 4.5,
        high: 7.5
    },
    modifiers: {
        pediatric: 1.20,
        adult: 1.00,
        elderly: 1.30,
        female: 1.00,
        male: 1.00,
        femaleCardio: 1.20,
        elderlyNeuro: 1.30
    },
    ssMaxVal: 15.0 // Maximum possible risk score clamp
};

const DEFAULT_SYMPTOMS = [
    { id: 'cardiac_arrest', name: 'Cardiac Arrest / Unresponsive', baseSeverity: 10, system: 'cardiovascular', keywords: ['cardiac arrest', 'unresponsive', 'not breathing', 'unconscious', 'pulseless', 'passed out', 'no pulse'] },
    { id: 'stroke', name: 'Acute Stroke Symptoms', baseSeverity: 10, system: 'neurological', keywords: ['stroke', 'slurred speech', 'facial droop', 'paralysis', 'weakness on one side', 'hemiplegia', 'unable to speak'] },
    { id: 'anaphylaxis', name: 'Severe Allergic Reaction (Anaphylaxis)', baseSeverity: 10, system: 'respiratory', keywords: ['anaphylaxis', 'allergic reaction', 'throat swelling', 'lips swelling', 'difficulty swallowing', 'hives', 'bee sting'] },
    { id: 'chest_pain', name: 'Suspected Heart Attack / Chest Pain', baseSeverity: 9, system: 'cardiovascular', keywords: ['chest pain', 'crushing chest', 'heart attack', 'left arm pain', 'chest tightness', 'angina', 'pressure in chest'] },
    { id: 'meningitis', name: 'Suspected Meningitis', baseSeverity: 9, system: 'neurological', keywords: ['meningitis', 'stiff neck', 'photophobia', 'sensitivity to light', 'high fever', 'severe headache', 'nuchal rigidity'] },
    { id: 'sepsis', name: 'Severe Infection / Sepsis', baseSeverity: 9, system: 'general', keywords: ['sepsis', 'septic', 'extreme shivering', 'confusion', 'high heart rate', 'clammy skin', 'severe infection'] },
    { id: 'pulmonary_embolism', name: 'Suspected Pulmonary Embolism', baseSeverity: 9, system: 'respiratory', keywords: ['pulmonary embolism', 'sharp chest pain', 'coughing blood', 'sudden shortness of breath', 'rapid breathing', 'deep vein thrombosis', 'dvt'] },
    { id: 'appendicitis', name: 'Acute Appendicitis / Abdominal Pain', baseSeverity: 7, system: 'gastrointestinal', keywords: ['appendicitis', 'right lower quadrant', 'rlq pain', 'abdominal pain', 'rebound tenderness', 'nausea', 'fever'] },
    { id: 'kidney_stones', name: 'Kidney Stones (Renal Colic)', baseSeverity: 7, system: 'gastrointestinal', keywords: ['kidney stone', 'renal colic', 'severe flank pain', 'back pain', 'blood in urine', 'hematuria', 'sharp side pain'] },
    { id: 'asthma_attack', name: 'Severe Asthma Exacerbation', baseSeverity: 8, system: 'respiratory', keywords: ['asthma attack', 'severe asthma', 'wheezing', 'tight chest', 'difficulty breathing', 'struggling to breathe', 'gasping'] },
    { id: 'dka', name: 'Diabetic Ketoacidosis (DKA)', baseSeverity: 8, system: 'general', keywords: ['dka', 'diabetic ketoacidosis', 'fruity breath', 'excessive thirst', 'frequent urination', 'confusion', 'nausea', 'vomiting'] },
    { id: 'hypertensive_crisis', name: 'Hypertensive Crisis', baseSeverity: 8, system: 'cardiovascular', keywords: ['hypertensive crisis', 'severe headache', 'blurry vision', 'nosebleed', 'high blood pressure', 'hypertension', 'extreme bp'] },
    { id: 'pneumonia', name: 'Pneumonia', baseSeverity: 6, system: 'respiratory', keywords: ['pneumonia', 'cough with phlegm', 'fever', 'chills', 'shortness of breath', 'chest pain when coughing'] },
    { id: 'cholecystitis', name: 'Acute Cholecystitis (Gallstones)', baseSeverity: 6, system: 'gastrointestinal', keywords: ['cholecystitis', 'gallstones', 'right upper quadrant', 'ruq pain', 'pain after eating fat', 'shoulder blade pain'] },
    { id: 'gastroenteritis', name: 'Gastroenteritis (Stomach Flu)', baseSeverity: 3, system: 'gastrointestinal', keywords: ['gastroenteritis', 'stomach flu', 'food poisoning', 'diarrhea', 'vomiting', 'stomach cramps', 'nausea'] },
    { id: 'headache', name: 'Headache / Migraine', baseSeverity: 4, system: 'neurological', keywords: ['migraine', 'throbbing headache', 'aura', 'sensitivity to light', 'nausea', 'severe headache', 'headache', 'head pain'] },
    { id: 'sore_throat', name: 'Strep Throat / Sore Throat', baseSeverity: 2, system: 'respiratory', keywords: ['strep throat', 'pharyngitis', 'white spots in throat', 'fever', 'pain swallowing', 'sore throat', 'scratchy throat'] },
    { id: 'bronchitis', name: 'Acute Bronchitis', baseSeverity: 3, system: 'respiratory', keywords: ['bronchitis', 'cough with mucus', 'sore chest', 'mild wheezing', 'chest congestion'] },
    { id: 'fever', name: 'High Fever / Infection', baseSeverity: 3, system: 'general', keywords: ['influenza', 'flu', 'body aches', 'fever', 'chills', 'fatigue', 'dry cough', 'high temperature', 'feverish', 'sweating'] },
    { id: 'otitis_media', name: 'Otitis Media (Ear Infection)', baseSeverity: 2, system: 'general', keywords: ['ear infection', 'otitis media', 'ear pain', 'fluid from ear', 'hearing loss'] },
    { id: 'common_cold', name: 'Common Cold Symptoms', baseSeverity: 1, system: 'general', keywords: ['cold', 'common cold', 'runny nose', 'sneeze', 'sneezing', 'congested', 'sniffles', 'mild sore throat'] },
    { id: 'urinary_infection', name: 'Urinary Tract Infection (UTI)', baseSeverity: 3, system: 'general', keywords: ['uti', 'urinary tract infection', 'burning urination', 'frequent urination', 'cloudy urine', 'pelvic pain'] },
    { id: 'mild_fracture', name: 'Mild Bone Fracture / Sprain', baseSeverity: 4, system: 'general', keywords: ['fracture', 'sprain', 'broken bone', 'swollen ankle', 'wrist pain', 'unable to bear weight'] },
    { id: 'laceration', name: 'Laceration / Minor Cut', baseSeverity: 3, system: 'general', keywords: ['laceration', 'cut', 'bleeding', 'wound', 'stitches needed'] },
    { id: 'skin_rash', name: 'Minor Skin Rash / Hives', baseSeverity: 2, system: 'general', keywords: ['skin rash', 'itchy skin', 'hives', 'eczema', 'red spots', 'contact dermatitis'] },
    { id: 'confusion', name: 'Confusion / Slurred Speech', baseSeverity: 8, system: 'neurological', keywords: ['confusion', 'disorientation', 'slurred speech', 'dizzy', 'unsteady', 'fainting', 'syncope'] }
];

const PRESETS = [
    {
        title: "Elderly Persistent Headache",
        name: "Martha Vance",
        demographics: "65F (65 Years, Female)",
        desc: "Persistent headache, mild nausea, general fatigue for 3 days.",
        text: "I have had a persistent headache, mild nausea, and general fatigue for the past 3 days.",
        age: 65,
        gender: "female",
        severity: 4,
        duration: 3,
        symptom: "headache",
        expected: "medium",
        spo2: 97,
        hr: 82,
        sbp: 135,
        temp: 98.6,
        rr: 16,
        avpu: "alert",
        history: ["hypertension"],
        risks: []
    },
    {
        title: "Acute Chest Pain",
        name: "Robert Miller",
        demographics: "45M (45 Years, Male)",
        desc: "Crushing chest pain and sweating for 1 hour.",
        text: "I am experiencing crushing chest pain that started suddenly about 1 hour ago. I am sweating and feel a bit dizzy.",
        age: 45,
        gender: "male",
        severity: 9,
        duration: 0,
        symptom: "chest_pain",
        expected: "high",
        spo2: 93,
        hr: 110,
        sbp: 145,
        temp: 98.9,
        rr: 20,
        avpu: "alert",
        history: ["heartDisease", "hypertension"],
        risks: []
    },
    {
        title: "Mild Cold Symptoms",
        name: "Clara Oswald",
        demographics: "20F (20 Years, Female)",
        desc: "Mild sore throat and occasional cough for 2 days.",
        text: "I have a mild sore throat and occasional dry cough. No fever or shortness of breath. Started 2 days ago.",
        age: 20,
        gender: "female",
        severity: 2,
        duration: 2,
        symptom: "sore_throat",
        expected: "low",
        spo2: 99,
        hr: 72,
        sbp: 115,
        temp: 98.4,
        rr: 14,
        avpu: "alert",
        history: [],
        risks: []
    },
    {
        title: "Pediatric High Fever",
        name: "Tommy Jenkins",
        demographics: "5M (5 Years, Male)",
        desc: "High fever (102F) and nausea since last night.",
        text: "High fever and nauseous feeling since last night. He is very sluggish and refusing to eat.",
        age: 5,
        gender: "male",
        severity: 5,
        duration: 1,
        symptom: "fever",
        expected: "medium",
        spo2: 98,
        hr: 125,
        sbp: 95,
        temp: 102.5,
        rr: 24,
        avpu: "alert",
        history: [],
        risks: []
    },
    {
        title: "Elderly Sudden Confusion",
        name: "Eleanor Vance",
        demographics: "72F (72 Years, Female)",
        desc: "Sudden confusion and slurred speech for 3 hours.",
        text: "Sudden confusion and slurred speech starting 3 hours ago, with a mild headache.",
        age: 72,
        gender: "female",
        severity: 8,
        duration: 0,
        symptom: "confusion",
        expected: "high",
        spo2: 95,
        hr: 88,
        sbp: 98,
        temp: 97.8,
        rr: 18,
        avpu: "voice",
        history: ["diabetes"],
        risks: []
    },
    {
        title: "Post-op Shortness of Breath",
        name: "David Sterling",
        demographics: "52M (52 Years, Male)",
        desc: "Sudden shortness of breath 5 days post knee replacement surgery.",
        text: "I had knee replacement surgery 5 days ago. Today I suddenly developed severe shortness of breath and a sharp pain on the right side of my chest when breathing.",
        age: 52,
        gender: "male",
        severity: 8,
        duration: 0,
        symptom: "pulmonary_embolism",
        expected: "high",
        spo2: 91,
        hr: 104,
        sbp: 118,
        temp: 99.1,
        rr: 26,
        avpu: "alert",
        history: [],
        risks: ["recentSurgery"]
    }
];

// App State
let state = {
    blueprint: JSON.parse(JSON.stringify(DEFAULT_BLUEPRINT)),
    symptoms: JSON.parse(JSON.stringify(DEFAULT_SYMPTOMS)),
    currentPatient: {
        name: 'Jane Doe',
        age: 30,
        gender: 'female',
        symptomText: '',
        selectedSymptomId: '',
        severity: 4,
        duration: 3,
        spo2: 98,
        hr: 75,
        sbp: 120,
        temp: 98.6,
        rr: 16,
        avpu: 'alert',
        history: {
            diabetes: false,
            hypertension: false,
            copdAsthma: false,
            heartDisease: false,
            immunocompromised: false,
            anticoagulants: false
        },
        risks: {
            recentSurgery: false,
            recentTrauma: false,
            recentTravel: false
        }
    },
    apiKey: localStorage.getItem('gemini_api_key') || '',
    activeModel: localStorage.getItem('gemini_active_model') || 'gemma-4-e2b-it',
    historyLogs: [],
    rulesFired: []
};

// 2. DOM Elements
const elements = {
    nameInput: document.getElementById('input-name'),
    ageInput: document.getElementById('input-age'),
    ageDisplay: document.getElementById('age-display'),
    genderButtons: document.querySelectorAll('.gender-selector .btn-select'),
    symptomText: document.getElementById('symptom-text'),
    symptomSelect: document.getElementById('symptom-select'),
    severityInput: document.getElementById('input-severity'),
    severityDisplay: document.getElementById('severity-display'),
    durationInput: document.getElementById('input-duration'),
    durationDisplay: document.getElementById('duration-display'),
    featureTags: document.getElementById('feature-tags'),
    
    // Vitals Inputs
    vitalSpo2: document.getElementById('vital-spo2'),
    vitalSpo2Display: document.getElementById('vital-spo2-display'),
    vitalSpo2Badge: document.getElementById('vital-spo2-badge'),
    
    vitalHr: document.getElementById('vital-hr'),
    vitalHrDisplay: document.getElementById('vital-hr-display'),
    vitalHrBadge: document.getElementById('vital-hr-badge'),
    
    vitalSbp: document.getElementById('vital-sbp'),
    vitalSbpDisplay: document.getElementById('vital-sbp-display'),
    vitalSbpBadge: document.getElementById('vital-sbp-badge'),
    
    vitalTemp: document.getElementById('vital-temp'),
    vitalTempDisplay: document.getElementById('vital-temp-display'),
    vitalTempBadge: document.getElementById('vital-temp-badge'),
    
    vitalRr: document.getElementById('vital-rr'),
    vitalRrDisplay: document.getElementById('vital-rr-display'),
    vitalRrBadge: document.getElementById('vital-rr-badge'),
    
    reportVitals: document.getElementById('report-vitals'),
    
    // SVG Map
    bodyParts: document.querySelectorAll('.body-part'),
    
    // Formula Breakdown
    formSeverity: document.getElementById('formula-severity'),
    formAge: document.getElementById('formula-age'),
    formGender: document.getElementById('formula-gender'),
    formSirs: document.getElementById('formula-sirs'),
    formQsofa: document.getElementById('formula-qsofa'),
    formAvpu: document.getElementById('formula-avpu'),
    formHistory: document.getElementById('formula-history'),
    formScore: document.getElementById('formula-score'),
    
    // SVG Gauge
    gaugeFill: document.getElementById('gauge-fill'),
    gaugeScoreVal: document.getElementById('gauge-score-val'),
    gaugeTierLabel: document.getElementById('gauge-tier-label'),
    tickMed: document.getElementById('tick-med'),
    tickHigh: document.getElementById('tick-high'),
    
    // Report Elements
    reportName: document.getElementById('report-name'),
    reportDemographics: document.getElementById('report-demographics'),
    reportSymptom: document.getElementById('report-symptom'),
    reportDuration: document.getElementById('report-duration'),
    reportTimestamp: document.getElementById('report-timestamp'),
    reportUrgencyBadge: document.getElementById('report-urgency-tier-badge'),
    reportTriageTitle: document.getElementById('report-triage-title'),
    reportTriageScore: document.getElementById('report-score-val'),
    reportTriageBadgePanel: document.getElementById('report-triage-badge-panel'),
    reportMatrixSeverity: document.getElementById('report-matrix-severity'),
    reportMatrixDemographics: document.getElementById('report-matrix-demographics'),
    reportMatrixSirs: document.getElementById('report-matrix-sirs'),
    reportMatrixQsofa: document.getElementById('report-matrix-qsofa'),
    reportMatrixOverride: document.getElementById('report-matrix-override'),
    reportMatrixScore: document.getElementById('report-matrix-score'),
    reportClinicalNotes: document.getElementById('report-clinical-notes'),
    reportActionChecklist: document.getElementById('report-action-checklist'),
    btnDownloadPDF: document.getElementById('btn-download-pdf'),
    reportPdfArea: document.getElementById('triage-report-pdf-area'),
    
    // Logs
    ruleLogList: document.getElementById('rule-log-list'),

    btnResetApp: document.getElementById('btn-reset-app'),
    presetList: document.getElementById('preset-list'),
    
    // New clinical history & risk factors elements
    avpuSelect: document.getElementById('input-avpu'),
    historyDiabetes: document.getElementById('history-diabetes'),
    historyHypertension: document.getElementById('history-hypertension'),
    historyCopd: document.getElementById('history-copd'),
    historyHeart: document.getElementById('history-heart'),
    historyImmuno: document.getElementById('history-immuno'),
    historyAnticoag: document.getElementById('history-anticoag'),
    riskSurgery: document.getElementById('risk-surgery'),
    riskTrauma: document.getElementById('risk-trauma'),
    riskTravel: document.getElementById('risk-travel'),
    
    // AI Elements
    btnAnalyzeAI: document.getElementById('btn-analyze-ai'),
    btnToggleAIConfig: document.getElementById('btn-toggle-ai-config'),
    aiConfigPanel: document.getElementById('ai-config-panel'),
    inputAPIKey: document.getElementById('input-api-key'),
    aiKeyStatus: document.getElementById('ai-key-status'),
    aiModeBadge: document.getElementById('ai-mode-badge'),
    aiClinicalExplanation: document.getElementById('ai-clinical-explanation'),
    aiModelSelect: document.getElementById('ai-model-select')
};

// 3. Initialize App Data
function init() {
    setupEventListeners();
    populateSymptomDropdown();
    renderPresets();
    resetState();
    loadPreset(PRESETS[0]); // Load initial scenario
    
    // Load and check stored API key
    if (state.apiKey) {
        elements.inputAPIKey.value = state.apiKey;
        elements.aiKeyStatus.textContent = 'Configured';
        elements.aiKeyStatus.style.color = 'var(--color-low)';
    } else {
        elements.aiKeyStatus.textContent = 'Not Configured';
        elements.aiKeyStatus.style.color = 'var(--text-muted)';
    }

    // Sync active model selector
    if (elements.aiModelSelect) {
        elements.aiModelSelect.value = state.activeModel;
    }
}

// Populate Symptom Selector
function populateSymptomDropdown() {
    elements.symptomSelect.innerHTML = '<option value="">-- Choose Symptom --</option>';
    state.symptoms.forEach(sym => {
        const opt = document.createElement('option');
        opt.value = sym.id;
        opt.textContent = `${sym.name} (Base: ${sym.baseSeverity})`;
        elements.symptomSelect.appendChild(opt);
    });
}

// Symptom editor removed

// Render Presets
function renderPresets() {
    elements.presetList.innerHTML = '';
    PRESETS.forEach((preset, idx) => {
        const card = document.createElement('div');
        card.className = 'preset-card';
        card.dataset.idx = idx;
        
        let tagClass = 'low';
        let tagName = 'Low Risk';
        if (preset.expected === 'medium') { tagClass = 'medium'; tagName = 'Med Risk'; }
        if (preset.expected === 'high') { tagClass = 'high'; tagName = 'High Risk'; }
        
        card.innerHTML = `
            <div class="preset-header">
                <span class="preset-title">${preset.title}</span>
                <span class="preset-tag ${tagClass}">${tagName}</span>
            </div>
            <span class="preset-demographics">${preset.demographics}</span>
            <span class="preset-desc">${preset.desc}</span>
        `;
        elements.presetList.appendChild(card);
        card.addEventListener('click', () => loadPreset(preset));
    });
}

// Load Preset Scenario
function loadPreset(preset) {
    state.currentPatient.name = preset.name || 'Jane Doe';
    elements.nameInput.value = preset.name || 'Jane Doe';

    elements.symptomText.value = preset.text;
    state.currentPatient.symptomText = preset.text;
    
    state.currentPatient.age = preset.age;
    elements.ageInput.value = preset.age;
    elements.ageDisplay.textContent = preset.age;
    
    state.currentPatient.gender = preset.gender;
    elements.genderButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.gender === preset.gender);
    });
    
    state.currentPatient.selectedSymptomId = preset.symptom;
    elements.symptomSelect.value = preset.symptom;
    
    state.currentPatient.severity = preset.severity;
    elements.severityInput.value = preset.severity;
    elements.severityDisplay.textContent = preset.severity;
    
    state.currentPatient.duration = preset.duration;
    elements.durationInput.value = preset.duration;
    elements.durationDisplay.textContent = preset.duration;

    state.currentPatient.spo2 = preset.spo2 !== undefined ? preset.spo2 : 98;
    state.currentPatient.hr = preset.hr !== undefined ? preset.hr : 75;
    state.currentPatient.sbp = preset.sbp !== undefined ? preset.sbp : 120;
    state.currentPatient.temp = preset.temp !== undefined ? preset.temp : 98.6;
    state.currentPatient.rr = preset.rr !== undefined ? preset.rr : 16;

    // Load new clinical history features
    state.currentPatient.avpu = preset.avpu || 'alert';
    if (elements.avpuSelect) elements.avpuSelect.value = state.currentPatient.avpu;

    state.currentPatient.history = {
        diabetes: preset.history?.includes('diabetes') || false,
        hypertension: preset.history?.includes('hypertension') || false,
        copdAsthma: preset.history?.includes('copdAsthma') || false,
        heartDisease: preset.history?.includes('heartDisease') || false,
        immunocompromised: preset.history?.includes('immunocompromised') || false,
        anticoagulants: preset.history?.includes('anticoagulants') || false
    };

    state.currentPatient.risks = {
        recentSurgery: preset.risks?.includes('recentSurgery') || false,
        recentTrauma: preset.risks?.includes('recentTrauma') || false,
        recentTravel: preset.risks?.includes('recentTravel') || false
    };

    syncCheckboxesUI();

    const printIdEl = document.getElementById('print-report-id');
    if (printIdEl) delete printIdEl.dataset.generatedId;
    const printMrnEl = document.getElementById('print-mrn');
    if (printMrnEl) delete printMrnEl.dataset.generatedMrn;

    updateVitalsUI();
    
    evaluateTriage(); // Evaluate triage without logging to history
}

// Reset Protocol configuration back to defaults
function resetState() {
    state.blueprint = JSON.parse(JSON.stringify(DEFAULT_BLUEPRINT));
    state.symptoms = JSON.parse(JSON.stringify(DEFAULT_SYMPTOMS));
    
    state.currentPatient.name = 'Jane Doe';
    if (elements.nameInput) elements.nameInput.value = 'Jane Doe';

    state.currentPatient.spo2 = 98;
    state.currentPatient.hr = 75;
    state.currentPatient.sbp = 120;
    state.currentPatient.temp = 98.6;
    state.currentPatient.rr = 16;

    // Reset new clinical history features
    state.currentPatient.avpu = 'alert';
    if (elements.avpuSelect) elements.avpuSelect.value = 'alert';

    state.currentPatient.history = {
        diabetes: false,
        hypertension: false,
        copdAsthma: false,
        heartDisease: false,
        immunocompromised: false,
        anticoagulants: false
    };

    state.currentPatient.risks = {
        recentSurgery: false,
        recentTrauma: false,
        recentTravel: false
    };

    syncCheckboxesUI();
    
    updateVitalsUI();
    
    const printIdEl = document.getElementById('print-report-id');
    if (printIdEl) delete printIdEl.dataset.generatedId;
    const printMrnEl = document.getElementById('print-mrn');
    if (printMrnEl) delete printMrnEl.dataset.generatedMrn;

    populateSymptomDropdown();
    renderSymptomEditor();
}

function syncCheckboxesUI() {
    const historyKeys = {
        diabetes: { el: elements.historyDiabetes, lbl: 'lbl-history-diabetes' },
        hypertension: { el: elements.historyHypertension, lbl: 'lbl-history-hypertension' },
        copdAsthma: { el: elements.historyCopd, lbl: 'lbl-history-copd' },
        heartDisease: { el: elements.historyHeart, lbl: 'lbl-history-heart' },
        immunocompromised: { el: elements.historyImmuno, lbl: 'lbl-history-immuno' },
        anticoagulants: { el: elements.historyAnticoag, lbl: 'lbl-history-anticoag' }
    };
    
    const riskKeys = {
        recentSurgery: { el: elements.riskSurgery, lbl: 'lbl-risk-surgery' },
        recentTrauma: { el: elements.riskTrauma, lbl: 'lbl-risk-trauma' },
        recentTravel: { el: elements.riskTravel, lbl: 'lbl-risk-travel' }
    };

    for (let key in historyKeys) {
        const val = state.currentPatient.history[key];
        const item = historyKeys[key];
        if (item.el) {
            item.el.checked = val;
            const lbl = document.getElementById(item.lbl);
            if (lbl) lbl.classList.toggle('active', val);
        }
    }

    for (let key in riskKeys) {
        const val = state.currentPatient.risks[key];
        const item = riskKeys[key];
        if (item.el) {
            item.el.checked = val;
            const lbl = document.getElementById(item.lbl);
            if (lbl) lbl.classList.toggle('active', val);
        }
    }
}

function updateVitalsUI() {
    // 1. SpO2
    const spo2 = state.currentPatient.spo2;
    if (elements.vitalSpo2) elements.vitalSpo2.value = spo2;
    if (elements.vitalSpo2Display) elements.vitalSpo2Display.textContent = `${spo2}%`;
    let spo2Status = 'normal';
    if (spo2 < 92) {
        spo2Status = 'critical';
    } else if (spo2 < 95) {
        spo2Status = 'warning';
    }
    if (elements.vitalSpo2Badge) {
        elements.vitalSpo2Badge.className = `vital-badge ${spo2Status}`;
        elements.vitalSpo2Badge.textContent = spo2Status.toUpperCase();
    }
    if (elements.vitalSpo2Display) {
        elements.vitalSpo2Display.className = `slider-val text-${spo2Status === 'normal' ? 'low' : (spo2Status === 'warning' ? 'medium' : 'high')}`;
    }

    // 2. HR
    const hr = state.currentPatient.hr;
    if (elements.vitalHr) elements.vitalHr.value = hr;
    if (elements.vitalHrDisplay) elements.vitalHrDisplay.textContent = `${hr} bpm`;
    let hrStatus = 'normal';
    if (hr < 50 || hr > 120) {
        hrStatus = 'critical';
    } else if (hr < 60 || hr > 90) {
        hrStatus = 'warning';
    }
    if (elements.vitalHrBadge) {
        elements.vitalHrBadge.className = `vital-badge ${hrStatus}`;
        elements.vitalHrBadge.textContent = hrStatus.toUpperCase();
    }
    if (elements.vitalHrDisplay) {
        elements.vitalHrDisplay.className = `slider-val text-${hrStatus === 'normal' ? 'low' : (hrStatus === 'warning' ? 'medium' : 'high')}`;
    }

    // 3. SBP
    const sbp = state.currentPatient.sbp;
    if (elements.vitalSbp) elements.vitalSbp.value = sbp;
    if (elements.vitalSbpDisplay) elements.vitalSbpDisplay.textContent = `${sbp} mmHg`;
    let sbpStatus = 'normal';
    if (sbp < 90 || sbp > 180) {
        sbpStatus = 'critical';
    } else if (sbp < 100 || sbp > 140) {
        sbpStatus = 'warning';
    }
    if (elements.vitalSbpBadge) {
        elements.vitalSbpBadge.className = `vital-badge ${sbpStatus}`;
        elements.vitalSbpBadge.textContent = sbpStatus.toUpperCase();
    }
    if (elements.vitalSbpDisplay) {
        elements.vitalSbpDisplay.className = `slider-val text-${sbpStatus === 'normal' ? 'low' : (sbpStatus === 'warning' ? 'medium' : 'high')}`;
    }

    // 4. Temperature
    const temp = state.currentPatient.temp;
    if (elements.vitalTemp) elements.vitalTemp.value = temp;
    if (elements.vitalTempDisplay) elements.vitalTempDisplay.textContent = `${temp.toFixed(1)}°F`;
    let tempStatus = 'normal';
    if (temp < 95.0 || temp > 103.0) {
        tempStatus = 'critical';
    } else if (temp < 96.8 || temp > 100.4) {
        tempStatus = 'warning';
    }
    if (elements.vitalTempBadge) {
        elements.vitalTempBadge.className = `vital-badge ${tempStatus}`;
        elements.vitalTempBadge.textContent = tempStatus.toUpperCase();
    }
    if (elements.vitalTempDisplay) {
        elements.vitalTempDisplay.className = `slider-val text-${tempStatus === 'normal' ? 'low' : (tempStatus === 'warning' ? 'medium' : 'high')}`;
    }

    // 5. RR
    const rr = state.currentPatient.rr;
    if (elements.vitalRr) elements.vitalRr.value = rr;
    if (elements.vitalRrDisplay) elements.vitalRrDisplay.textContent = `${rr} bpm`;
    let rrStatus = 'normal';
    if (rr < 10 || rr > 29) {
        rrStatus = 'critical';
    } else if (rr < 12 || rr > 20) {
        rrStatus = 'warning';
    }
    if (elements.vitalRrBadge) {
        elements.vitalRrBadge.className = `vital-badge ${rrStatus}`;
        elements.vitalRrBadge.textContent = rrStatus.toUpperCase();
    }
    if (elements.vitalRrDisplay) {
        elements.vitalRrDisplay.className = `slider-val text-${rrStatus === 'normal' ? 'low' : (rrStatus === 'warning' ? 'medium' : 'high')}`;
    }

    // 6. Update Report Vitals Text
    if (elements.reportVitals) {
        elements.reportVitals.innerHTML = `
            SpO₂: <span class="text-${spo2Status === 'normal' ? 'low' : (spo2Status === 'warning' ? 'medium' : 'high')}">${spo2}%</span> | 
            HR: <span class="text-${hrStatus === 'normal' ? 'low' : (hrStatus === 'warning' ? 'medium' : 'high')}">${hr} bpm</span> | 
            SBP: <span class="text-${sbpStatus === 'normal' ? 'low' : (sbpStatus === 'warning' ? 'medium' : 'high')}">${sbp} mmHg</span> | 
            Temp: <span class="text-${tempStatus === 'normal' ? 'low' : (tempStatus === 'warning' ? 'medium' : 'high')}">${temp.toFixed(1)}°F</span> | 
            RR: <span class="text-${rrStatus === 'normal' ? 'low' : (rrStatus === 'warning' ? 'medium' : 'high')}">${rr} bpm</span>
        `;
    }
}

// 4. Clinical Natural Language Processing Engine (Client-side keyword scanner)
function runSymptomNLP(text) {
    const cleanText = text.toLowerCase();
    let detectedSymptom = null;
    let severityMod = 0; // Modifier to severity: "severe" = +2, "mild" = -1
    let extractedDuration = null;
    
    // A. Match Symptoms based on keywords list
    let highestScore = 0;
    state.symptoms.forEach(sym => {
        let score = 0;
        sym.keywords.forEach(kw => {
            if (cleanText.includes(kw)) {
                score += kw.length; // Priority given to longer keyword matches
            }
        });
        if (score > highestScore) {
            highestScore = score;
            detectedSymptom = sym;
        }
    });

    // B. Detect severity qualifiers
    const severeQualifiers = ['severe', 'crushing', 'intense', 'extreme', 'terrible', 'excruciating', 'sudden', 'acute', 'sharp', 'heavy'];
    const mildQualifiers = ['mild', 'slight', 'minor', 'vague', 'moderate', 'low', 'little'];
    
    severeQualifiers.forEach(kw => {
        if (cleanText.includes(kw)) severityMod = 2;
    });
    mildQualifiers.forEach(kw => {
        if (cleanText.includes(kw)) severityMod = -1;
    });
    
    // C. Detect duration keywords
    // Look for numbers preceding "hour", "day", "week"
    const hrRegex = /(\d+)\s*(hour|hr)/i;
    const dayRegex = /(\d+)\s*(day)/i;
    const weekRegex = /(\d+)\s*(week|wk)/i;
    
    let hrMatch = cleanText.match(hrRegex);
    let dayMatch = cleanText.match(dayRegex);
    let wkMatch = cleanText.match(weekRegex);
    
    if (wkMatch) {
        extractedDuration = parseInt(wkMatch[1]) * 7;
    } else if (dayMatch) {
        extractedDuration = parseInt(dayMatch[1]);
    } else if (hrMatch) {
        // Less than 24 hours. We evaluate as 0 or 1 day depending on urgency
        extractedDuration = 0;
    }
    
    // D. Extract custom phrases for warning alerts
    const hasWarningRedFlags = cleanText.includes('chest pain') || cleanText.includes('difficulty breathing') || cleanText.includes('slurred speech') || cleanText.includes('unable to wake') || cleanText.includes('blue lips');

    return {
        symptom: detectedSymptom,
        severityMod: severityMod,
        duration: extractedDuration,
        warningTrigger: hasWarningRedFlags
    };
}

// 5. Core Mathematical Risk Score & Triage Evaluator
function evaluateTriage(logToHistory = false) {
    state.rulesFired = [];
    
    let baseSeverity = state.currentPatient.severity;
    let system = 'general';
    let symptomName = 'Unspecified Symptom';
    
    // Lookup selected symptom configuration
    const activeSymptom = state.symptoms.find(s => s.id === state.currentPatient.selectedSymptomId);
    if (activeSymptom) {
        system = activeSymptom.system;
        symptomName = activeSymptom.name;
        
        // Log symptom activation
        state.rulesFired.push(`[Symptom Code: ${activeSymptom.id.toUpperCase()}] base severity set to ${baseSeverity} (Anatomical: ${system.toUpperCase()}).`);
    } else {
        state.rulesFired.push(`[Unspecified Symptom] Default base severity set to ${baseSeverity}.`);
    }
    
    // A. Demographic Modifiers
    let ageMod = 1.0;
    let age = state.currentPatient.age;
    
    if (age <= 12) {
        ageMod = state.blueprint.modifiers.pediatric;
        state.rulesFired.push(`[Rule AGE-12] Pediatric threshold matched. Applied age modifier: ${ageMod.toFixed(2)}x.`);
    } else if (age >= 60) {
        ageMod = state.blueprint.modifiers.elderly;
        state.rulesFired.push(`[Rule AGE-60] Geriatric threshold matched. Applied age modifier: ${ageMod.toFixed(2)}x.`);
    } else {
        ageMod = state.blueprint.modifiers.adult;
        state.rulesFired.push(`[Rule AGE-ADULT] Adult bracket matched. Applied age modifier: ${ageMod.toFixed(2)}x.`);
    }
    
    // B. Gender Modifiers
    let genderMod = 1.0;
    let gender = state.currentPatient.gender;
    
    if (gender === 'female') {
        genderMod = state.blueprint.modifiers.female;
        state.rulesFired.push(`[Rule GEND-F] Female general modifier applied: ${genderMod.toFixed(2)}x.`);
    } else if (gender === 'male') {
        genderMod = state.blueprint.modifiers.male;
        state.rulesFired.push(`[Rule GEND-M] Male general modifier applied: ${genderMod.toFixed(2)}x.`);
    }
    
    // C. Advanced Symptom-demographics Cross-Modifiers (The Clinical Matrix)
    let crossMod = 1.0;
    if (gender === 'female' && system === 'cardiovascular') {
        crossMod = state.blueprint.modifiers.femaleCardio;
        genderMod = genderMod * crossMod;
        state.rulesFired.push(`[Warning CARDIO-FEMALE] Female patient with Cardiovascular symptoms triggers cardiac profile modifier: +${((crossMod - 1)*100).toFixed(0)}% urgency (${crossMod.toFixed(2)}x modifier cascade).`);
    }
    if (age >= 60 && system === 'neurological') {
        crossMod = state.blueprint.modifiers.elderlyNeuro;
        ageMod = ageMod * crossMod;
        state.rulesFired.push(`[Warning NEURO-GERIATRIC] Geriatric neurological warning rules active: +${((crossMod - 1)*100).toFixed(0)}% cerebrovascular multiplier (${crossMod.toFixed(2)}x modifier cascade).`);
    }
    
    // D. Compute SIRS Criteria Score (max 3 in this panel: Temp, HR, RR)
    let sirsScore = 0;
    let sirsIndicators = [];
    const temp = state.currentPatient.temp;
    const hr = state.currentPatient.hr;
    const rr = state.currentPatient.rr;
    const sbp = state.currentPatient.sbp;
    const spo2 = state.currentPatient.spo2;

    if (temp > 100.4 || temp < 96.8) {
        sirsScore++;
        sirsIndicators.push(`Temp: ${temp.toFixed(1)}°F`);
    }
    if (hr > 90) {
        sirsScore++;
        sirsIndicators.push(`HR: ${hr} bpm`);
    }
    if (rr > 20) {
        sirsScore++;
        sirsIndicators.push(`RR: ${rr} bpm`);
    }

    if (sirsScore > 0) {
        state.rulesFired.push(`[SIRS Criteria] Matched ${sirsScore}/3 parameters (${sirsIndicators.join(', ')}). Urgency component added: +${(sirsScore * 1.0).toFixed(1)}.`);
        if (sirsScore >= 2) {
            state.rulesFired.push(`[SIRS Warning] Systemic Inflammatory Response Syndrome detected!`);
        }
    }

    // E. Compute qSOFA Score (max 3: SBP, RR, Altered Mental Status)
    let qsofaScore = 0;
    let qsofaIndicators = [];
    
    if (rr >= 22) {
        qsofaScore++;
        qsofaIndicators.push(`RR: ${rr} bpm`);
    }
    if (sbp <= 100) {
        qsofaScore++;
        qsofaIndicators.push(`SBP: ${sbp} mmHg`);
    }
    
    // Check Altered Mental Status
    const activeSymId = state.currentPatient.selectedSymptomId;
    const symptomTxtLower = (state.currentPatient.symptomText || '').toLowerCase();
    const hasAlteredMentalStatus = activeSymId === 'confusion' || 
                                   activeSymId === 'stroke' || 
                                   symptomTxtLower.includes('confus') || 
                                   symptomTxtLower.includes('disorient') || 
                                   symptomTxtLower.includes('slur') ||
                                   symptomTxtLower.includes('unrespons');
    if (hasAlteredMentalStatus) {
        qsofaScore++;
        qsofaIndicators.push('Altered Mental Status');
    }

    if (qsofaScore > 0) {
        state.rulesFired.push(`[qSOFA Criteria] Matched ${qsofaScore}/3 parameters (${qsofaIndicators.join(', ')}). Urgency component added: +${(qsofaScore * 1.5).toFixed(1)}.`);
        if (qsofaScore >= 2) {
            state.rulesFired.push(`[qSOFA ALERT] Potential sepsis screening alert active! High risk of poor outcomes.`);
        }
    }

    // F. Compute Clinical History & AVPU consciousness modifiers
    let clinicalHistoryPoints = 0;
    let avpuPoints = 0;
    const avpu = state.currentPatient.avpu || 'alert';
    
    if (avpu === 'voice') {
        avpuPoints = 1.5;
        state.rulesFired.push(`[AVPU consciousness] Level 'Voice' detected. Responds only to verbal prompts: +1.5.`);
    } else if (avpu === 'pain') {
        avpuPoints = 3.0;
        state.rulesFired.push(`[AVPU consciousness] Level 'Pain' detected. Responds only to painful stimulus: +3.0.`);
    } else if (avpu === 'unresponsive') {
        state.rulesFired.push(`[CRITICAL AVPU] Patient is UNRESPONSIVE! Flagged for immediate emergency resuscitation floor.`);
    }

    // Check pre-existing comorbidities
    const history = state.currentPatient.history || {};
    if (history.immunocompromised && (temp > 100.4 || temp < 96.8)) {
        clinicalHistoryPoints += 2.0;
        state.rulesFired.push(`[Warning NEUTROPENIC SEPSIS] Immunocompromised state presenting with abnormal temp (${temp.toFixed(1)}°F): +2.0 risk weight.`);
    }
    if (history.heartDisease && (system === 'cardiovascular' || symptomName.toLowerCase().includes('chest'))) {
        clinicalHistoryPoints += 1.2;
        state.rulesFired.push(`[Cardiac History Warning] Existing heart disease with cardiovascular symptoms: +1.2 risk weight.`);
    }
    if (history.diabetes && (hasAlteredMentalStatus || system === 'gastrointestinal' || activeSymptom?.id === 'dka')) {
        clinicalHistoryPoints += 1.0;
        state.rulesFired.push(`[DKA Risk Warning] Diabetic patient presenting with confusion or nausea/vomiting: +1.0 risk weight.`);
    }
    if (history.copdAsthma && (system === 'respiratory' || spo2 < 95)) {
        clinicalHistoryPoints += 1.5;
        state.rulesFired.push(`[Respiratory Warning] Chronic lung disease with active respiratory stress or hypoxia: +1.5 risk weight.`);
    }
    if (history.anticoagulants && (state.currentPatient.risks?.recentTrauma || state.currentPatient.risks?.recentSurgery)) {
        clinicalHistoryPoints += 2.0;
        state.rulesFired.push(`[Internal Bleeding Alert] Patient on blood thinners with recent surgical or traumatic injury: +2.0 risk weight.`);
    }

    // Check recent risk exposures
    const risks = state.currentPatient.risks || {};
    if ((risks.recentSurgery || risks.recentTravel) && (system === 'respiratory' || system === 'cardiovascular')) {
        clinicalHistoryPoints += 1.5;
        state.rulesFired.push(`[Pulmonary Embolism Warning] Cardiorespiratory symptoms post-surgery or long-distance travel: +1.5 risk weight.`);
    }

    // G. Hypoxic Triage Override
    const hypoxicOverride = spo2 < 92;

    // H. Compute Risk Score (R)
    let riskScore = (baseSeverity * ageMod * genderMod) + (sirsScore * 1.0) + (qsofaScore * 1.5) + avpuPoints + clinicalHistoryPoints;
    
    if (avpu === 'unresponsive') {
        riskScore = Math.max(riskScore, 15.0);
        state.rulesFired.push(`[UNRESPONSIVE CONSCIOUSNESS] Critical AVPU state: forced to maximum priority triage floor (R = 15.0).`);
    } else if (hypoxicOverride) {
        riskScore = Math.max(riskScore, 10.5);
        state.rulesFired.push(`[HYPOXIC OVERRIDE] Critical oxygen saturation SpO₂: ${spo2}% (< 92%) detected! Triage score forced to EMERGENCY floor value (R >= 10.5).`);
    }

    // Clamp score
    riskScore = Math.min(riskScore, state.blueprint.ssMaxVal);
    riskScore = Math.round(riskScore * 100) / 100;
    
    // I. Dynamic Threshold Evaluation
    const medThreshold = state.blueprint.thresholds.medium;
    const highThreshold = state.blueprint.thresholds.high;
    let decision = 'low';
    
    if (riskScore > highThreshold || hypoxicOverride || avpu === 'unresponsive') {
        decision = 'high';
    } else if (riskScore > medThreshold) {
        decision = 'medium';
    }
    
    // Update Math formula output boards
    if (elements.formSeverity) elements.formSeverity.textContent = baseSeverity;
    if (elements.formAge) elements.formAge.textContent = ageMod.toFixed(2);
    if (elements.formGender) elements.formGender.textContent = genderMod.toFixed(2);
    if (elements.formSirs) elements.formSirs.textContent = `+${(sirsScore * 1.0).toFixed(1)}`;
    if (elements.formQsofa) elements.formQsofa.textContent = `+${(qsofaScore * 1.5).toFixed(1)}`;
    if (elements.formAvpu) elements.formAvpu.textContent = `+${avpuPoints.toFixed(1)}`;
    if (elements.formHistory) elements.formHistory.textContent = `+${clinicalHistoryPoints.toFixed(1)}`;
    if (elements.formScore) elements.formScore.textContent = riskScore.toFixed(2);
    
    // Update Triage Report matrix & notes fields
    if (elements.reportMatrixSeverity) {
        elements.reportMatrixSeverity.textContent = `${baseSeverity} / 10`;
    }
    if (elements.reportMatrixDemographics) {
        elements.reportMatrixDemographics.textContent = `${(ageMod * genderMod).toFixed(2)}x`;
    }
    if (elements.reportMatrixSirs) {
        elements.reportMatrixSirs.textContent = `+${(sirsScore * 1.0).toFixed(1)} (Score: ${sirsScore}/3)`;
    }
    if (elements.reportMatrixQsofa) {
        elements.reportMatrixQsofa.textContent = `+${(qsofaScore * 1.5).toFixed(1)} (Score: ${qsofaScore}/3)`;
    }
    if (elements.reportMatrixOverride) {
        elements.reportMatrixOverride.textContent = hypoxicOverride ? `ACTIVE (SpO₂: ${spo2}%)` : 'Inactive';
        elements.reportMatrixOverride.className = hypoxicOverride ? 'text-high' : '';
    }
    if (elements.reportMatrixScore) {
        elements.reportMatrixScore.textContent = riskScore.toFixed(2);
    }
    
    if (elements.reportClinicalNotes) {
        if (elements.aiClinicalExplanation && elements.aiClinicalExplanation.style.display !== 'none') {
            elements.reportClinicalNotes.textContent = elements.aiClinicalExplanation.textContent;
            elements.reportClinicalNotes.style.fontStyle = 'normal';
        } else {
            elements.reportClinicalNotes.textContent = `Assessed using the deterministic clinical rules engine blueprint. Physiology metrics: SpO₂ ${spo2}%, HR ${hr} bpm, SBP ${sbp} mmHg, Temp ${temp.toFixed(1)}°F, RR ${rr} bpm. SIRS: ${sirsScore}, qSOFA: ${qsofaScore}.`;
            elements.reportClinicalNotes.style.fontStyle = 'italic';
        }
    }
    
    // Render Gauge
    updateGauge(riskScore, decision);
    
    // Render Recommendation Screen
    updateRecommendationUI(decision, riskScore, symptomName);
    
    // Render Fired Rule Logs
    updateRuleLogsUI();
    
    // Highlight Anatomical SVG body map parts
    updateAnatomicalMap(system);
    
    // History logging removed
}

// 6. UI Rendering & Synchronization

// Update SVG Gauge values and thresholds markers
function updateGauge(score, decision) {
    elements.gaugeScoreVal.textContent = score.toFixed(1);
    
    // Convert decision back to text labels
    let label = 'Low Risk';
    if (decision === 'medium') label = 'Medium Risk';
    if (decision === 'high') label = 'High Risk';
    
    elements.gaugeTierLabel.textContent = label;
    
    // SVG radial fill math
    // Track length of arc is ~352 units
    const totalGaugeArc = 352; 
    const scorePercentage = Math.min(score / state.blueprint.ssMaxVal, 1.0);
    const strokeDashoffset = totalGaugeArc - (scorePercentage * totalGaugeArc);
    
    elements.gaugeFill.style.strokeDashoffset = strokeDashoffset;
    elements.gaugeFill.className.baseVal = `gauge-fill ${decision}`;
    
    // Dynamic tick marks rotation mapping
    const medPercent = state.blueprint.thresholds.medium / state.blueprint.ssMaxVal;
    const highPercent = state.blueprint.thresholds.high / state.blueprint.ssMaxVal;
    
    // SVG rotation angle goes from 225 deg (0 score) to 495 deg (15 score)
    const medAngle = 225 + (medPercent * 270);
    const highAngle = 225 + (highPercent * 270);
    
    // Ticks positioning
    // Circle center is 90,90. Top vertical line at x=90, from y=20 to y=10
    elements.tickMed.setAttribute('x1', '90');
    elements.tickMed.setAttribute('y1', '18');
    elements.tickMed.setAttribute('x2', '90');
    elements.tickMed.setAttribute('y2', '8');
    elements.tickMed.setAttribute('transform', `rotate(${medAngle}, 90, 90)`);
    
    elements.tickHigh.setAttribute('x1', '90');
    elements.tickHigh.setAttribute('y1', '18');
    elements.tickHigh.setAttribute('x2', '90');
    elements.tickHigh.setAttribute('y2', '8');
    elements.tickHigh.setAttribute('transform', `rotate(${highAngle}, 90, 90)`);
}

// Highlight body map SVG nodes
function updateAnatomicalMap(activeSystem) {
    elements.bodyParts.forEach(node => {
        const sys = node.dataset.system;
        const classes = node.className.baseVal.split(' ');
        
        // Remove active class
        const index = classes.indexOf('active-system');
        if (index > -1) {
            classes.splice(index, 1);
        }
        
        // Check if matching system
        if (sys === activeSystem || (activeSystem === 'cardiovascular' && sys === 'cardiovascular') || (activeSystem === 'respiratory' && sys === 'respiratory')) {
            classes.push('active-system');
        }
        
        node.className.baseVal = classes.join(' ');
    });
}

// Render dynamic recommendation text
function updateRecommendationUI(decision, score, symptomName) {
    let badge = '';
    let title = '';
    let actions = [];
    
    if (decision === 'low') {
        badge = 'Home Care / self-care';
        title = 'Home Care Recommended';
        actions = [
            `Rest and monitor symptoms closely for the next 24-48 hours.`,
            `Ensure adequate hydration and take over-the-counter supportive medications (e.g. acetaminophen) if indicated.`,
            `Seek professional consultation if symptoms persist past 3 days or show any progression.`
        ];
    } else if (decision === 'medium') {
        badge = 'Scheduled Consultation';
        title = 'Doctor Appointment Recommended';
        actions = [
            `Contact your primary doctor or schedule a virtual care visit within 24 hours.`,
            `If primary care is unavailable, seek care at a local walk-in Urgent Care Clinic.`,
            `Frequently evaluate body temperature, hydration status, and report new onset symptoms to clinic staff.`,
            `Seek emergency services immediately if you develop breathing difficulties or sudden severe pains.`
        ];
    } else if (decision === 'high') {
        badge = 'EMERGENCY - IMMEDIATE ACTION';
        title = 'Emergency Care Recommended';
        actions = [
            `CALL 911 OR PROCEED TO THE NEAREST HOSPITAL EMERGENCY DEPARTMENT IMMEDIATELY.`,
            `Do NOT drive yourself. Arrange for ambulance transport or have someone drive you.`,
            `Clearly communicate to emergency department reception that symptoms include severe ${symptomName}.`,
            `If waiting for paramedics, stay in a resting seated position and unlock the entrance door.`
        ];
    }
    
    // Populate Triage Report metadata fields
    elements.reportName.textContent = state.currentPatient.name;
    elements.reportDemographics.textContent = `${state.currentPatient.age} Years, ${state.currentPatient.gender.charAt(0).toUpperCase() + state.currentPatient.gender.slice(1)}`;
    elements.reportSymptom.textContent = symptomName || 'Unspecified';
    elements.reportDuration.textContent = `${state.currentPatient.duration} Day(s)`;
    elements.reportTimestamp.textContent = new Date().toLocaleString();
    elements.reportTriageScore.textContent = score.toFixed(2);
    
    // Reset and style recommendation card
    elements.reportTriageBadgePanel.className = `report-triage-badge-panel ${decision}`;
    
    // Style settings based on decision
    if (decision === 'low') {
        elements.reportTriageBadgePanel.style.background = 'rgba(16, 185, 129, 0.08)';
        elements.reportTriageBadgePanel.style.borderColor = 'rgba(16, 185, 129, 0.2)';
        elements.reportUrgencyBadge.style.background = 'rgba(16, 185, 129, 0.2)';
        elements.reportUrgencyBadge.style.color = 'var(--color-low)';
        elements.reportTriageTitle.style.color = 'var(--color-low)';
    } else if (decision === 'medium') {
        elements.reportTriageBadgePanel.style.background = 'rgba(245, 158, 11, 0.08)';
        elements.reportTriageBadgePanel.style.borderColor = 'rgba(245, 158, 11, 0.2)';
        elements.reportUrgencyBadge.style.background = 'rgba(245, 158, 11, 0.2)';
        elements.reportUrgencyBadge.style.color = 'var(--color-medium)';
        elements.reportTriageTitle.style.color = 'var(--color-medium)';
    } else if (decision === 'high') {
        elements.reportTriageBadgePanel.style.background = 'rgba(239, 68, 68, 0.08)';
        elements.reportTriageBadgePanel.style.borderColor = 'rgba(239, 68, 68, 0.2)';
        elements.reportUrgencyBadge.style.background = 'rgba(239, 68, 68, 0.2)';
        elements.reportUrgencyBadge.style.color = 'var(--color-high)';
        elements.reportTriageTitle.style.color = 'var(--color-high)';
    }
    
    elements.reportUrgencyBadge.textContent = badge;
    elements.reportTriageTitle.textContent = title;
    
    // Actions list
    elements.reportActionChecklist.innerHTML = '';
    actions.forEach((act, idx) => {
        const item = document.createElement('div');
        item.className = 'action-item';
        item.innerHTML = `
            <span class="action-bullet">${idx + 1}</span>
            <span style="font-size: 0.8rem; color: var(--text-secondary);">${act}</span>
        `;
        elements.reportActionChecklist.appendChild(item);
    });

    // Populate Hidden Professional PDF Print Template
    const printIdEl = document.getElementById('print-report-id');
    if (printIdEl) {
        if (!printIdEl.dataset.generatedId) {
            printIdEl.dataset.generatedId = `TR-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
        }
        printIdEl.textContent = printIdEl.dataset.generatedId;
    }
    
    const printTimestampEl = document.getElementById('print-timestamp');
    if (printTimestampEl) printTimestampEl.textContent = new Date().toLocaleString();
    
    const printNameEl = document.getElementById('print-name');
    if (printNameEl) printNameEl.textContent = state.currentPatient.name;
    
    const printGenderEl = document.getElementById('print-gender');
    if (printGenderEl) printGenderEl.textContent = state.currentPatient.gender.toUpperCase();
    
    const printAgeEl = document.getElementById('print-age');
    if (printAgeEl) printAgeEl.textContent = `${state.currentPatient.age} Years`;
    
    const printMrnEl = document.getElementById('print-mrn');
    if (printMrnEl) {
        if (!printMrnEl.dataset.generatedMrn) {
            printMrnEl.dataset.generatedMrn = `MRN-${Math.floor(100000 + Math.random() * 900000)}-${state.currentPatient.gender.charAt(0).toUpperCase()}`;
        }
        printMrnEl.textContent = printMrnEl.dataset.generatedMrn;
    }
    
    const printSymptomEl = document.getElementById('print-symptom');
    if (printSymptomEl) printSymptomEl.textContent = symptomName || 'Unspecified';
    
    const printDurationEl = document.getElementById('print-duration');
    if (printDurationEl) printDurationEl.textContent = `${state.currentPatient.duration} Day(s)`;
    
    const printSymptomTextEl = document.getElementById('print-symptom-text');
    if (printSymptomTextEl) printSymptomTextEl.textContent = state.currentPatient.symptomText ? `"${state.currentPatient.symptomText}"` : '"No description provided."';

    // Consciousness / Comorbidities rendering in PDF
    const printAvpuEl = document.getElementById('print-avpu');
    if (printAvpuEl) {
        const avpuLabels = {
            alert: 'Alert (Normal)',
            voice: 'Responds to Voice',
            pain: 'Responds to Pain',
            unresponsive: 'Unresponsive'
        };
        printAvpuEl.textContent = avpuLabels[state.currentPatient.avpu] || 'Alert (Normal)';
        printAvpuEl.style.color = state.currentPatient.avpu === 'alert' ? '#1e293b' : '#b91c1c';
    }

    const printComorbiditiesEl = document.getElementById('print-comorbidities');
    if (printComorbiditiesEl) {
        const list = [];
        const labels = {
            diabetes: 'Diabetes',
            hypertension: 'Hypertension',
            copdAsthma: 'Chronic Lung Disease',
            heartDisease: 'Heart Disease',
            immunocompromised: 'Immunocompromised',
            anticoagulants: 'On Anticoagulants'
        };
        for (let k in labels) {
            if (state.currentPatient.history[k]) {
                list.push(labels[k]);
            }
        }
        printComorbiditiesEl.textContent = list.length > 0 ? list.join(', ') : 'None reported';
    }

    const printRisksEl = document.getElementById('print-risks');
    if (printRisksEl) {
        const list = [];
        const labels = {
            recentSurgery: 'Recent Surgery',
            recentTrauma: 'Recent Trauma',
            recentTravel: 'Recent Long Travel'
        };
        for (let k in labels) {
            if (state.currentPatient.risks[k]) {
                list.push(labels[k]);
            }
        }
        printRisksEl.textContent = list.length > 0 ? list.join(', ') : 'None reported';
    }
    
    // Sync Vitals
    const spo2 = state.currentPatient.spo2;
    const hr = state.currentPatient.hr;
    const sbp = state.currentPatient.sbp;
    const temp = state.currentPatient.temp;
    const rr = state.currentPatient.rr;
    
    const printVitalSpo2 = document.getElementById('print-vital-val-spo2');
    if (printVitalSpo2) printVitalSpo2.textContent = `${spo2}%`;
    const spo2Status = spo2 < 92 ? 'critical' : (spo2 < 95 ? 'warning' : 'normal');
    const spo2Badge = document.getElementById('print-vital-status-spo2');
    if (spo2Badge) {
        spo2Badge.textContent = spo2Status.toUpperCase();
        spo2Badge.className = `print-status-badge ${spo2Status}`;
    }
    
    const printVitalHr = document.getElementById('print-vital-val-hr');
    if (printVitalHr) printVitalHr.textContent = `${hr} bpm`;
    const hrStatus = (hr < 50 || hr > 120) ? 'critical' : ((hr < 60 || hr > 90) ? 'warning' : 'normal');
    const hrBadge = document.getElementById('print-vital-status-hr');
    if (hrBadge) {
        hrBadge.textContent = hrStatus.toUpperCase();
        hrBadge.className = `print-status-badge ${hrStatus}`;
    }
    
    const printVitalSbp = document.getElementById('print-vital-val-sbp');
    if (printVitalSbp) printVitalSbp.textContent = `${sbp} mmHg`;
    const sbpStatus = (sbp < 90 || sbp > 180) ? 'critical' : ((sbp < 100 || sbp > 140) ? 'warning' : 'normal');
    const sbpBadge = document.getElementById('print-vital-status-sbp');
    if (sbpBadge) {
        sbpBadge.textContent = sbpStatus.toUpperCase();
        sbpBadge.className = `print-status-badge ${sbpStatus}`;
    }
    
    const printVitalTemp = document.getElementById('print-vital-val-temp');
    if (printVitalTemp) printVitalTemp.textContent = `${temp.toFixed(1)}°F`;
    const tempStatus = (temp < 95.0 || temp > 103.0) ? 'critical' : ((temp < 96.8 || temp > 100.4) ? 'warning' : 'normal');
    const tempBadge = document.getElementById('print-vital-status-temp');
    if (tempBadge) {
        tempBadge.textContent = tempStatus.toUpperCase();
        tempBadge.className = `print-status-badge ${tempStatus}`;
    }
    
    const printVitalRr = document.getElementById('print-vital-val-rr');
    if (printVitalRr) printVitalRr.textContent = `${rr} bpm`;
    const rrStatus = (rr < 10 || rr > 29) ? 'critical' : ((rr < 12 || rr > 20) ? 'warning' : 'normal');
    const rrBadge = document.getElementById('print-vital-status-rr');
    if (rrBadge) {
        rrBadge.textContent = rrStatus.toUpperCase();
        rrBadge.className = `print-status-badge ${rrStatus}`;
    }
    
    // SIRS / qSOFA scores (recalculate locally)
    let printSirsScore = 0;
    let printSirsInds = [];
    if (temp > 100.4 || temp < 96.8) { printSirsScore++; printSirsInds.push(`Temp: ${temp.toFixed(1)}°F`); }
    if (hr > 90) { printSirsScore++; printSirsInds.push(`HR: ${hr} bpm`); }
    if (rr > 20) { printSirsScore++; printSirsInds.push(`RR: ${rr} bpm`); }
    
    const printSirsScoreEl = document.getElementById('print-sirs-score');
    if (printSirsScoreEl) printSirsScoreEl.textContent = `${printSirsScore} / 3`;
    const printSirsDetailsEl = document.getElementById('print-sirs-details');
    if (printSirsDetailsEl) printSirsDetailsEl.textContent = printSirsInds.length > 0 ? `(${printSirsInds.join(', ')})` : '(No criteria met)';
    
    let printQsofaScore = 0;
    let printQsofaInds = [];
    if (rr >= 22) { printQsofaScore++; printQsofaInds.push(`RR: ${rr} bpm`); }
    if (sbp <= 100) { printQsofaScore++; printQsofaInds.push(`SBP: ${sbp} mmHg`); }
    const activeSym = state.currentPatient.selectedSymptomId;
    const txtLower = (state.currentPatient.symptomText || '').toLowerCase();
    const printAms = activeSym === 'confusion' || activeSym === 'stroke' || txtLower.includes('confus') || txtLower.includes('disorient') || txtLower.includes('slur') || txtLower.includes('unrespons');
    if (printAms) { printQsofaScore++; printQsofaInds.push('Altered Mental Status'); }
    
    const printQsofaScoreEl = document.getElementById('print-qsofa-score');
    if (printQsofaScoreEl) printQsofaScoreEl.textContent = `${printQsofaScore} / 3`;
    const printQsofaDetailsEl = document.getElementById('print-qsofa-details');
    if (printQsofaDetailsEl) printQsofaDetailsEl.textContent = printQsofaInds.length > 0 ? `(${printQsofaInds.join(', ')})` : '(No criteria met)';
    
    const hypoxicOverride = spo2 < 92;
    const printOverride = document.getElementById('print-override-status');
    if (printOverride) {
        printOverride.textContent = hypoxicOverride ? 'ACTIVE (Critical Hypoxia)' : 'Inactive';
        printOverride.style.color = hypoxicOverride ? '#b91c1c' : '#64748b';
    }
    
    // Triage decision panel
    const printDecisionPanel = document.getElementById('print-decision-panel');
    if (printDecisionPanel) {
        printDecisionPanel.className = `print-decision-box ${decision}`;
    }
    
    const printTriageTier = document.getElementById('print-triage-tier');
    if (printTriageTier) {
        printTriageTier.textContent = decision === 'low' ? 'HOME CARE RECOMMENDED' : (decision === 'medium' ? 'DOCTOR APPOINTMENT RECOMMENDED' : 'EMERGENCY CARE RECOMMENDED - IMMEDIATE ACTION');
    }
    
    const printUrgencyScoreEl = document.getElementById('print-urgency-score');
    if (printUrgencyScoreEl) printUrgencyScoreEl.textContent = score.toFixed(2);
    const printTriageScoreDetails = document.getElementById('print-triage-score-details');
    if (printTriageScoreDetails) {
        printTriageScoreDetails.textContent = `Calculated Urgency Index: ${score.toFixed(2)} (Thresholds: Med ${state.blueprint.thresholds.medium.toFixed(1)}, High ${state.blueprint.thresholds.high.toFixed(1)})`;
    }
    
    // Actions Checklist
    const printChecklist = document.getElementById('print-actions-checklist');
    if (printChecklist) {
        printChecklist.innerHTML = '';
        actions.forEach((act, idx) => {
            const item = document.createElement('div');
            item.className = 'print-checklist-item';
            item.innerHTML = `
                <span class="print-checklist-bullet">${idx + 1}</span>
                <span>${act}</span>
            `;
            printChecklist.appendChild(item);
        });
    }
    
    // Justification notes
    const printJustification = document.getElementById('print-clinical-justification');
    if (printJustification) {
        if (elements.aiClinicalExplanation && elements.aiClinicalExplanation.style.display !== 'none') {
            printJustification.textContent = elements.aiClinicalExplanation.textContent;
        } else {
            printJustification.textContent = `Assessed using the deterministic clinical rules engine blueprint. Physiology metrics: SpO₂ ${spo2}%, HR ${hr} bpm, SBP ${sbp} mmHg, Temp ${temp.toFixed(1)}°F, RR ${rr} bpm. SIRS: ${printSirsScore}, qSOFA: ${printQsofaScore}.`;
        }
    }
}

// Display Fired Rules
function updateRuleLogsUI() {
    elements.ruleLogList.innerHTML = '';
    state.rulesFired.forEach(rule => {
        const div = document.createElement('div');
        div.className = 'rule-item';
        if (rule.includes('Warning')) {
            div.className = 'rule-item warn';
            if (rule.includes('EMERGENCY') || rule.includes('Severity')) {
                div.className = 'rule-item danger';
            }
        }
        div.textContent = rule;
        elements.ruleLogList.appendChild(div);
    });
}

// History log rendering removed

// 7. Event Listeners Setup
function setupEventListeners() {
    // Name input change
    elements.nameInput.addEventListener('input', (e) => {
        state.currentPatient.name = e.target.value;
        evaluateTriage();
    });

    // Age input change
    elements.ageInput.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        elements.ageDisplay.textContent = val;
        state.currentPatient.age = val;
        evaluateTriage();
    });

    // Gender buttons selector
    elements.genderButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            elements.genderButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            state.currentPatient.gender = e.target.dataset.gender;
            evaluateTriage();
        });
    });

    // Text Description (Natural Language Input Parser)
    elements.symptomText.addEventListener('input', (e) => {
        const text = e.target.value;
        state.currentPatient.symptomText = text;
        
        if (!text.trim()) {
            elements.featureTags.innerHTML = '<span style="color: var(--text-muted); font-size: 0.75rem; font-style: italic;">No features extracted yet. Start typing above.</span>';
            return;
        }
        
        // Execute NLP keyword matcher
        const nlpResult = runSymptomNLP(text);
        
        elements.featureTags.innerHTML = '';
        
        if (nlpResult.symptom) {
            // Found a matching symptom
            state.currentPatient.selectedSymptomId = nlpResult.symptom.id;
            elements.symptomSelect.value = nlpResult.symptom.id;
            
            // Adjust severity slider based on base severity + severity modifiers extracted
            let finalSeverity = nlpResult.symptom.baseSeverity + nlpResult.severityMod;
            finalSeverity = Math.max(1, Math.min(10, finalSeverity));
            
            state.currentPatient.severity = finalSeverity;
            elements.severityInput.value = finalSeverity;
            elements.severityDisplay.textContent = finalSeverity;
            
            // Render feature tags in UI
            const tagSymptom = document.createElement('span');
            tagSymptom.className = 'feature-tag';
            tagSymptom.innerHTML = `<span style="font-weight:700;">Symptom:</span> ${nlpResult.symptom.name}`;
            elements.featureTags.appendChild(tagSymptom);
            
            const tagSev = document.createElement('span');
            tagSev.className = 'feature-tag';
            tagSev.innerHTML = `<span style="font-weight:700;">Intensity:</span> ${finalSeverity}/10 (${nlpResult.severityMod >= 2 ? 'Severe' : (nlpResult.severityMod < 0 ? 'Mild' : 'Moderate')})`;
            elements.featureTags.appendChild(tagSev);
        }
        
        if (nlpResult.duration !== null) {
            state.currentPatient.duration = nlpResult.duration;
            elements.durationInput.value = nlpResult.duration;
            elements.durationDisplay.textContent = nlpResult.duration;
            
            const tagDur = document.createElement('span');
            tagDur.className = 'feature-tag';
            tagDur.innerHTML = `<span style="font-weight:700;">Duration:</span> ${nlpResult.duration} Day(s)`;
            elements.featureTags.appendChild(tagDur);
        }
        
        if (nlpResult.warningTrigger) {
            const tagWarn = document.createElement('span');
            tagWarn.className = 'feature-tag';
            tagWarn.style.borderColor = 'rgba(239, 68, 68, 0.4)';
            tagWarn.style.color = '#fca5a5';
            tagWarn.style.background = 'rgba(239, 68, 68, 0.1)';
            tagWarn.innerHTML = `<span style="font-weight:800;">🚨 Warning Sign Detected</span>`;
            elements.featureTags.appendChild(tagWarn);
        }
        
        if (elements.featureTags.children.length === 0) {
            elements.featureTags.innerHTML = '<span style="color: var(--text-muted); font-size: 0.75rem; font-style: italic;">Parsing text... matching keywords not found yet.</span>';
        }
        
        evaluateTriage();
    });

    // Dropdown Select override
    elements.symptomSelect.addEventListener('change', (e) => {
        const symId = e.target.value;
        state.currentPatient.selectedSymptomId = symId;
        
        const sym = state.symptoms.find(s => s.id === symId);
        if (sym) {
            state.currentPatient.severity = sym.baseSeverity;
            elements.severityInput.value = sym.baseSeverity;
            elements.severityDisplay.textContent = sym.baseSeverity;
        }
        evaluateTriage();
    });

    // Manual severity slider
    elements.severityInput.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        elements.severityDisplay.textContent = val;
        state.currentPatient.severity = val;
        evaluateTriage();
    });

    // Manual duration slider
    elements.durationInput.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        elements.durationDisplay.textContent = val;
        state.currentPatient.duration = val;
        evaluateTriage();
    });

    // Vital signs sliders listeners
    elements.vitalSpo2.addEventListener('input', (e) => {
        state.currentPatient.spo2 = parseInt(e.target.value);
        updateVitalsUI();
        evaluateTriage();
    });

    elements.vitalHr.addEventListener('input', (e) => {
        state.currentPatient.hr = parseInt(e.target.value);
        updateVitalsUI();
        evaluateTriage();
    });

    elements.vitalSbp.addEventListener('input', (e) => {
        state.currentPatient.sbp = parseInt(e.target.value);
        updateVitalsUI();
        evaluateTriage();
    });

    elements.vitalTemp.addEventListener('input', (e) => {
        state.currentPatient.temp = parseFloat(e.target.value);
        updateVitalsUI();
        evaluateTriage();
    });

    elements.vitalRr.addEventListener('input', (e) => {
        state.currentPatient.rr = parseInt(e.target.value);
        updateVitalsUI();
        evaluateTriage();
    });

    // Tab selector removed



    // Batch logs and simulation reprocess listeners removed

    // Toggle AI Configuration panel
    elements.btnToggleAIConfig.addEventListener('click', () => {
        const isHidden = elements.aiConfigPanel.style.display === 'none';
        elements.aiConfigPanel.style.display = isHidden ? 'block' : 'none';
    });

    // API Key input change
    elements.inputAPIKey.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        state.apiKey = val;
        localStorage.setItem('gemini_api_key', val);
        
        if (val) {
            elements.aiKeyStatus.textContent = 'Configured';
            elements.aiKeyStatus.style.color = 'var(--color-low)';
        } else {
            elements.aiKeyStatus.textContent = 'Not Configured';
            elements.aiKeyStatus.style.color = 'var(--text-muted)';
        }
    });

    // Active model change listener
    elements.aiModelSelect.addEventListener('change', (e) => {
        state.activeModel = e.target.value;
        localStorage.setItem('gemini_active_model', e.target.value);
    });

    // Download PDF Report listener
    elements.btnDownloadPDF.addEventListener('click', () => {
        const printTemplate = document.getElementById('triage-report-print-template');
        if (!printTemplate) {
            console.error("Print template element not found.");
            return;
        }
        
        const opt = {
            margin:       [0.3, 0.3, 0.3, 0.3],
            filename:     `clinical-triage-report-${state.currentPatient.name.replace(/\s+/g, '_')}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2.5, useCORS: true, backgroundColor: '#ffffff' },
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        
        // Execute PDF generation
        html2pdf().set(opt).from(printTemplate).save().catch(err => {
            console.error("PDF generation error: ", err);
        });
    });

    // Evaluate with Gemini AI Trigger
    elements.btnAnalyzeAI.addEventListener('click', async () => {
        const text = elements.symptomText.value.trim();
        if (!text) {
            alert("Please describe patient symptoms before requesting AI analysis.");
            return;
        }

        // Disable UI during AI call
        elements.btnAnalyzeAI.disabled = true;
        const originalHTML = elements.btnAnalyzeAI.innerHTML;
        elements.btnAnalyzeAI.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="rotating-icon" style="margin-right: 4px; vertical-align: middle; animation: spin-symbol 1.5s linear infinite;"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
            Gemini is evaluating...
        `;
        
        // Hide previous explanation
        elements.aiClinicalExplanation.style.display = 'none';

        try {
            let result;
            let isCloud = false;
            
            if (state.apiKey) {
                try {
                    result = await runRealGeminiAI(text);
                    isCloud = true;
                } catch (err) {
                    console.error("Gemini API call failed, using simulator.", err);
                    alert(`Gemini Live API Error: ${err.message}. Running in simulated AI mode instead.`);
                    result = await runSimulatedGeminiAI(text);
                }
            } else {
                result = await runSimulatedGeminiAI(text);
            }
            
            // Sync values to UI
            if (result.symptomId) {
                state.currentPatient.selectedSymptomId = result.symptomId;
                elements.symptomSelect.value = result.symptomId;
            } else {
                state.currentPatient.selectedSymptomId = '';
                elements.symptomSelect.value = '';
            }
            
            state.currentPatient.severity = result.baseSeverity;
            elements.severityInput.value = result.baseSeverity;
            elements.severityDisplay.textContent = result.baseSeverity;
            
            if (result.durationDays !== null) {
                state.currentPatient.duration = result.durationDays;
                elements.durationInput.value = result.durationDays;
                elements.durationDisplay.textContent = result.durationDays;
            }
            
            // Render clinical explanation
            elements.aiClinicalExplanation.textContent = result.explanation;
            elements.aiClinicalExplanation.style.display = 'block';
            
            // Update mode badge
            elements.aiModeBadge.textContent = isCloud ? 'Gemini 1.5 Cloud' : 'Simulated AI';
            elements.aiModeBadge.style.color = isCloud ? 'var(--color-low)' : 'var(--color-medium)';
            
            // Trigger rule engine run
            evaluateTriage();
            
        } catch (error) {
            alert(`Error analyzing symptoms: ${error.message}`);
        } finally {
            // Restore button
            elements.btnAnalyzeAI.disabled = false;
            elements.btnAnalyzeAI.innerHTML = originalHTML;
        }
    });

    // Reset Engine button
    elements.btnResetApp.addEventListener('click', () => {
        if (confirm("Reset clinical protocol settings and symptoms back to medical blueprint defaults?")) {
            resetState();
            loadPreset(PRESETS[0]);
        }
    });

    // AVPU select change listener
    if (elements.avpuSelect) {
        elements.avpuSelect.addEventListener('change', (e) => {
            state.currentPatient.avpu = e.target.value;
            evaluateTriage();
        });
    }

    // Helper to add checkbox listener
    const bindCheckbox = (el, type, key, labelId) => {
        if (el) {
            el.addEventListener('change', (e) => {
                state.currentPatient[type][key] = e.target.checked;
                const lbl = document.getElementById(labelId);
                if (lbl) {
                    lbl.classList.toggle('active', e.target.checked);
                }
                evaluateTriage();
            });
        }
    };

    bindCheckbox(elements.historyDiabetes, 'history', 'diabetes', 'lbl-history-diabetes');
    bindCheckbox(elements.historyHypertension, 'history', 'hypertension', 'lbl-history-hypertension');
    bindCheckbox(elements.historyCopd, 'history', 'copdAsthma', 'lbl-history-copd');
    bindCheckbox(elements.historyHeart, 'history', 'heartDisease', 'lbl-history-heart');
    bindCheckbox(elements.historyImmuno, 'history', 'immunocompromised', 'lbl-history-immuno');
    bindCheckbox(elements.historyAnticoag, 'history', 'anticoagulants', 'lbl-history-anticoag');

    bindCheckbox(elements.riskSurgery, 'risks', 'recentSurgery', 'lbl-risk-surgery');
    bindCheckbox(elements.riskTrauma, 'risks', 'recentTrauma', 'lbl-risk-trauma');
    bindCheckbox(elements.riskTravel, 'risks', 'recentTravel', 'lbl-risk-travel');


}

// 8. Start Application
window.addEventListener('DOMContentLoaded', init);

// 9. Gemini AI Integration Engine
async function runRealGeminiAI(symptomText) {
    const key = state.apiKey;
    const model = state.activeModel;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
    
    const symptomsContext = state.symptoms.map(s => `- ${s.name} (id: ${s.id}, default base severity: ${s.baseSeverity}, system: ${s.system})`).join('\n');
    
    const prompt = `You are SymptoSense AI Assistant, an advanced clinical classification AI.
Analyze the following patient symptom text:
"${symptomText}"

Map this description to one of the following symptom categories if applicable:
${symptomsContext}

Evaluate the clinical severity. Note that severity score must be an integer between 1 (extremely mild) and 10 (life threatening).

Return a JSON object containing exactly these fields (no other fields, no nested objects):
{
    "symptomId": "one of the symptom IDs from the list, or null if none match",
    "baseSeverity": 1-10 integer,
    "durationDays": integer duration if mentioned, or null if not mentioned,
    "explanation": "a brief 2-sentence professional clinical explanation justifying the severity and system categorization",
    "redFlags": true/false boolean indicating if any life-threatening symptoms are present
}

Response format: Return ONLY the JSON object. Do not wrap it in markdown code fences or backticks.`;

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        })
    });

    if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    const textResponse = data.candidates[0].content.parts[0].text;
    return JSON.parse(textResponse);
}

function runSimulatedGeminiAI(symptomText) {
    const nlp = runSymptomNLP(symptomText);
    
    let symptomId = nlp.symptom ? nlp.symptom.id : null;
    let baseSeverity = nlp.symptom ? nlp.symptom.baseSeverity + nlp.severityMod : 4;
    baseSeverity = Math.max(1, Math.min(10, baseSeverity));
    let durationDays = nlp.duration !== null ? nlp.duration : (state.currentPatient.duration || 3);
    
    let explanation = "";
    let redFlags = nlp.warningTrigger;
    
    if (nlp.symptom) {
        explanation = `[SIMULATED GEMINI AI CLASSIFIER]: Symptoms successfully mapped to clinical profile '${nlp.symptom.name}'. The severity index was estimated at ${baseSeverity}/10 based on keywords. Pathological systems classification: '${nlp.symptom.system.toUpperCase()}'.`;
    } else {
        explanation = `[SIMULATED GEMINI AI CLASSIFIER]: Unclassified symptom features detected. Map defaults to general health profile with severity ${baseSeverity}/10. Enter a valid Google AI Studio Key to unlock live cloud LLM analyses.`;
    }
    
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                symptomId,
                baseSeverity,
                durationDays,
                explanation,
                redFlags
            });
        }, 1200); // simulate 1.2s API delay
    });
}
