# SymptoSense AI - Dynamic AI Health Triage Agent Blueprint

SymptoSense AI is an advanced, tech-noir clinical decision support dashboard and simulation engine designed to evaluate patient symptoms and dynamically determine appropriate care pathways (Emergency, Consultation, or Home Care). It incorporates an interactive demographic modifier matrix and real-time protocol configuration sliders to serve as an engineering sandbox for medical blueprint development.

## 🛠️ Key Architectural Features

1. **Dynamic Risk Assessment Engine (The Core Math)**:
   Calculates an overall clinical urgency index ($R$) using custom user-configurable multipliers:
   
   $$R = \text{Severity} \times M_{\text{Age}} \times M_{\text{Gender}}$$
   
   - **Severity ($S$)**: The base symptom score (1-10) scaled dynamically by natural language inputs.
   - **Age Modifier ($M_{\text{Age}}$)**: Grouped into Pediatric ($\le$ 12y), Adult (13y - 59y), and Geriatric ($\ge$ 60y) brackets.
   - **Gender Modifier ($M_{\text{Gender}}$)**: General gender factors, which cascade into symptom-aware modifiers (e.g., female cardiovascular warning overrides).

2. **Client-Side Medical NLP Parser**:
   Parses natural language input on keypress to extract clinical features:
   - **Symptom Matching**: Scores text against keywords (e.g., "crushing chest pain" matches the cardiovascular Chest Pain module).
   - **Intensity Modifiers**: Flags qualifiers like "severe" (+2 base severity) or "mild" (-1 base severity).
   - **Duration Detection**: Matches duration strings (e.g., "for 3 days") to automatically update the clinical logs.
   - **Red Flag Triggers**: Detects critical symptom patterns (e.g., slurred speech, chest pain) and highlights high-urgency alarms.

3. **Interactive Anatomical System Map**:
   Features a responsive vector body silhouette that highlights active organ systems (Head/Neurological, Chest/Cardiovascular & Respiratory, Abdomen/Gastrointestinal, Limbs/General) in glowing clinical colors when related symptoms are selected or parsed.

4. **Blueprint Sandbox & Batch Simulator**:
   - **Threshold Tuner**: Allows developers to adjust $Threshold_{\text{Medium}}$ and $Threshold_{\text{High}}$ limits dynamically and witness visual changes on the radial gauge.
   - **Clinical Matrix Editor**: Allows modifying modifier constants in real-time.
   - **Symptom Registry**: Interactive database to alter base symptom severity.
   - **Batch Simulator Log**: Records evaluation cases and supports retrospective testing, showing how changing engine thresholds impacts historical case classifications.
   - **JSON Blueprint Exporter**: Supports exporting the configured rules database as a JSON profile or importing custom protocols.

---

## 📐 The Calculation Logic (Default Constants)

### A. Triage Zones
- **High Risk**: $R > Threshold_{\text{High}}$ (Default: $> 7.5$) &rarr; **Emergency Care (Immediate Action)**
- **Medium Risk**: $Threshold_{\text{Medium}} < R \le Threshold_{\text{High}}$ (Default: $4.5 < R \le 7.5$) &rarr; **Doctor Consultation (Scheduled Care)**
- **Low Risk**: $R \le Threshold_{\text{Medium}}$ (Default: $\le 4.5$) &rarr; **Home Care / Self-Management**

### B. Modifiers Matrix
- **Pediatric Modifier ($\le 12\text{y}$)**: `1.20x`
- **Adult Modifier ($13\text{y} - 59\text{y}$)**: `1.00x`
- **Geriatric Modifier ($\ge 60\text{y}$)**: `1.30x`
- **Female Cardiovascular Cascader**: Applies `1.20x` modifier if a female patient exhibits cardiovascular symptoms (e.g., chest pain), mitigating under-diagnosis of atypical cardiac symptoms in women.
- **Geriatric Neurological Cascader**: Applies `1.30x` modifier if an elderly patient exhibits neurological symptoms (e.g., sudden confusion or slurred speech) to prioritize stroke screenings.

---

## 🚀 How to Run and Test

1. **Locate the Workspace**:
   The code is placed in your workspace folder: [a:/ROBU/](file:///a:/ROBU/).

2. **Launch the Server**:
   Since your system environment has Python installed, we have created a double-clickable batch file named [run_server.bat](file:///a:/ROBU/run_server.bat) in the workspace directory. Double-clicking it will launch Python's built-in HTTP server and automatically open the dashboard in your default browser at `http://localhost:8000`. 
   
   Alternatively, you can open [index.html](file:///a:/ROBU/index.html) directly in any modern browser without a server.

3. **Demo Walkthrough**:
   - Click on the **"Clinical Case Presets"** in the left column (e.g., **"Elderly Sudden Confusion"**).
   - Observe how the input sliders move, the **Anatomical Map** highlights the head (Neurological system), the **Fired Rules Registry** lists the cerebrovascular modifier triggers, the **Math Board** calculates the score, and the **Radial Gauge** sweeps into the **Emergency Care** zone.
   - Go to the **Blueprint Sandbox** on the right column and drag the **Geriatric Multiplier** down to `0.8` or increase the **High Risk Threshold** to `12.0`.
   - Watch the score and recommendation dynamically recalculate to **Doctor Consultation** or **Home Care** in real time!
   - Export your custom rules using the **"Export Blueprint"** button.
