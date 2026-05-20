// ============================================================
// BreatheWell Buddy — Forward-Chaining Rule Engine
// Implements the Recognise-Resolve-Act cycle
// Sources: GINA 2023, BTS/SIGN 2019, NAEPP 2020
// ============================================================

import { INTERACTION_DATABASE, ALLERGEN_DRUG_MAP } from '../data/knowledgeBase';

// ── Dosing helper functions (pure, deterministic) ─────────────
export function icsDose(age) {
  if (age < 2)  return '100 mcg/day';
  if (age < 6)  return '100–200 mcg/day';
  if (age < 12) return '200–400 mcg/day';
  return '400–800 mcg/day';
}

export function icsLabaDose(age) {
  if (age < 6)  return '80/4.5 mcg BD (2 puffs of 40/2.25 mcg)';
  if (age < 12) return '160/4.5 mcg BD';
  return '320/9 mcg BD';
}

export function icsLabaHighDose(age) {
  return age < 12 ? '320/9 mcg BD' : '640/18 mcg BD';
}

export function prednisoloneDose(weight) {
  const dose = Math.min(Math.round(weight * 1.0), 40);
  return `${dose} mg once daily (morning)`;
}

export function sabaDose(age) {
  if (age < 2)  return '100 mcg (1 puff) via spacer + face mask';
  if (age < 6)  return '100–200 mcg via spacer + face mask';
  if (age < 12) return '200–400 mcg via large-volume spacer';
  return '400 mcg via large-volume spacer or pMDI';
}

export function montelukastDose(age) {
  if (age < 6)  return '4 mg once daily (evening) — oral granules';
  if (age < 15) return '5 mg once daily (evening) — chewable tablet';
  return '10 mg once daily (evening) — tablet';
}

export function deviceRecommendation(age) {
  if (age < 6) return 'Pressurised MDI (pMDI) with spacer and face mask';
  return 'Large-volume spacer with mouthpiece (pMDI)';
}

// ── Token parser for free-text drug / allergy fields ─────────
function tokenise(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .split(/[\n,;/]+/)
    .map(t => t.trim())
    .filter(Boolean);
}

function containsAny(tokens, keywords) {
  return tokens.some(t => keywords.some(k => t.includes(k) || k.includes(t)));
}

// ── Main engine function ──────────────────────────────────────
/**
 * generateRecommendations
 * @param {Object} patientData
 * @returns {{ medications: Array, alerts: Array, ruleTrace: string[], metrics: Object }}
 */
export function generateRecommendations(patientData) {
  const { age, weight, severity, symptoms = [], currentMedications = '', allergies = '' } = patientData;

  const isExacerbation = symptoms.includes('Acute exacerbation');
  const medTokens      = tokenise(currentMedications);
  const allergyTokens  = tokenise(allergies);

  // Working memory
  const WM = {
    age,
    weight,
    severity,
    symptoms,
    isExacerbation,
    medTokens,
    allergyTokens,
    medications: [],
    alerts: [],
    rulesFired: [],
  };

  const trace = [];
  trace.push('=== BreatheWell Buddy — Forward-Chaining Inference Engine ===');
  trace.push(`FACTS ASSERTED → age: ${age} yr | weight: ${weight} kg | severity: "${severity}" | exacerbation: ${isExacerbation}`);
  trace.push('');
  trace.push('─── Phase 1: Severity Classification & Controller Therapy ───');

  // ── PHASE 1: Severity rules (R-CTRL-1 through R-SEV-2) ──────
  if (severity === 'intermittent') {
    trace.push('[R-CTRL-1] LHS: severity=intermittent → RHS: ICS-SABA PRN (GINA 2023 §4.1)');
    WM.medications.push({
      type: 'controller',
      name: 'ICS + SABA (as-needed combination)',
      dosage: `Budesonide ${icsDose(age)} taken with each SABA dose`,
      frequency: 'As needed (PRN) — not regular daily dosing',
      route: 'Inhalation',
      duration: 'Take whenever a reliever is needed',
      rationale:
        'GINA 2023 paradigm shift: even for intermittent disease, low-dose ICS should accompany every SABA dose to reduce the risk of severe exacerbations. SABA-only therapy is no longer recommended.',
      guidelines: ['GINA 2023 §4.1'],
    });
    WM.rulesFired.push('R-CTRL-1');
  }

  if (severity === 'mild') {
    const ruleId = age < 6 ? 'R-CTRL-2' : age < 12 ? 'R-CTRL-3' : 'R-CTRL-3b';
    trace.push(`[${ruleId}] LHS: severity=mild, age=${age} → RHS: daily low-dose ICS (GINA 2023 §4.2)`);
    WM.medications.push({
      type: 'controller',
      name: 'Budesonide (inhaled corticosteroid — daily controller)',
      dosage: icsDose(age),
      frequency: 'Once or twice daily',
      route: 'Inhalation',
      duration: 'Ongoing — reassess every 3 months',
      rationale:
        `Low-dose ICS is the cornerstone first-line controller for mild persistent asthma. Dose is age-stratified per BTS/SIGN 2019 paediatric dosing tables. Current dose band: ${icsDose(age)}.`,
      guidelines: ['GINA 2023 §4.2', 'BTS/SIGN 2019', 'NAEPP 2020'],
    });
    WM.rulesFired.push(ruleId);

    trace.push('[R-REL-MILD] Asserting SABA reliever for mild persistent');
    WM.medications.push({
      type: 'reliever',
      name: 'Salbutamol (SABA — reliever)',
      dosage: sabaDose(age),
      frequency: 'As needed (PRN)',
      route: 'Inhalation',
      duration: 'PRN — if used >2×/week, review and step up',
      rationale:
        'Short-acting beta-2 agonist for rapid symptom relief. Frequent use indicates inadequate controller therapy.',
      guidelines: ['GINA 2023 §4.1'],
    });
  }

  if (severity === 'moderate') {
    const ruleId = age < 6 ? 'R-CTRL-4' : age < 12 ? 'R-CTRL-5' : 'R-CTRL-6';
    trace.push(`[${ruleId}] LHS: severity=moderate, age=${age} → RHS: ICS-LABA SMART (GINA 2023 §4.3)`);
    WM.medications.push({
      type: 'controller',
      name: 'Budesonide / Formoterol (ICS-LABA — SMART regimen)',
      dosage: icsLabaDose(age),
      frequency: 'Twice daily (maintenance) + as needed (reliever)',
      route: 'Inhalation',
      duration: 'Daily — SMART: same inhaler for both maintenance and relief',
      rationale:
        `SMART (Single Maintenance And Reliever Therapy): ICS-formoterol serves as both the scheduled controller and the as-needed reliever. Evidence shows SMART reduces severe exacerbation frequency compared with ICS-LABA + separate SABA. Dose: ${icsLabaDose(age)}.`,
      guidelines: ['GINA 2023 §4.3', 'BTS/SIGN 2019'],
    });
    WM.rulesFired.push(ruleId);

    trace.push('[R-REL-MOD] Asserting SMART reliever instruction');
    WM.medications.push({
      type: 'reliever',
      name: 'Budesonide / Formoterol (SMART reliever — same inhaler)',
      dosage: '1–2 additional puffs as needed',
      frequency: 'As needed (PRN) on top of scheduled twice-daily doses',
      route: 'Inhalation',
      duration: 'PRN — do not use a separate SABA',
      rationale:
        'In the SMART regimen, no separate SABA is prescribed. The same ICS-formoterol inhaler provides as-needed relief, ensuring anti-inflammatory coverage with every reliever dose.',
      guidelines: ['GINA 2023 §4.3'],
    });
  }

  if (severity === 'severe') {
    const ruleId = age < 12 ? 'R-SEV-1' : 'R-SEV-2';
    trace.push(`[${ruleId}] LHS: severity=severe, age=${age} → RHS: high-dose ICS-LABA (GINA 2023 §4.4)`);
    WM.medications.push({
      type: 'controller',
      name: 'Budesonide / Formoterol (high-dose ICS-LABA)',
      dosage: icsLabaHighDose(age),
      frequency: 'Twice daily',
      route: 'Inhalation',
      duration: 'Daily — monitor for systemic corticosteroid effects',
      rationale:
        `High-dose ICS-LABA for severe persistent asthma (GINA Step 5). Dose: ${icsLabaHighDose(age)}. Monitor growth velocity, bone density (long-term), and adrenal function. Refer for specialist review and biologic assessment.`,
      guidelines: ['GINA 2023 §4.4', 'BTS/SIGN 2019'],
    });
    WM.rulesFired.push(ruleId);

    trace.push('[R-ADJ-1] LHS: severity=severe → RHS: add LTRA montelukast (GINA 2023 §4.5)');
    WM.medications.push({
      type: 'adjunct',
      name: 'Montelukast (LTRA — add-on controller)',
      dosage: montelukastDose(age),
      frequency: 'Once daily (evening)',
      route: 'Oral',
      duration: 'Add-on controller — review response at 3 months',
      rationale:
        `Leukotriene receptor antagonist add-on for severe asthma. Dose: ${montelukastDose(age)}. Monitor for neuropsychiatric adverse effects: nightmares, mood changes, suicidal ideation (MHRA advisory, 2019). Inform parents/caregivers.`,
      guidelines: ['GINA 2023 §4.5'],
    });
    WM.rulesFired.push('R-ADJ-1');

    trace.push('[R-REL-SEV] Asserting SMART reliever for severe asthma');
    WM.medications.push({
      type: 'reliever',
      name: 'Budesonide / Formoterol (SMART reliever)',
      dosage: '1–2 puffs as needed',
      frequency: 'As needed (PRN)',
      route: 'Inhalation',
      duration: 'PRN',
      rationale: 'ICS-formoterol as reliever within the SMART regimen for severe persistent asthma.',
      guidelines: ['GINA 2023 §4.4'],
    });
  }

  // ── PHASE 2: Exacerbation rules (R-DOSE-1, R-DOSE-2) ────────
  trace.push('');
  trace.push('─── Phase 2: Exacerbation Rules ───');
  if (isExacerbation) {
    const ruleId = weight <= 40 ? 'R-DOSE-1' : 'R-DOSE-2';
    trace.push(`[${ruleId}] LHS: exacerbation=true, weight=${weight}kg → RHS: ${prednisoloneDose(weight)} (BTS/SIGN §6)`);
    WM.medications.push({
      type: 'adjunct',
      name: 'Prednisolone (oral corticosteroid — acute exacerbation)',
      dosage: prednisoloneDose(weight),
      frequency: 'Once daily (morning)',
      route: 'Oral',
      duration: '3–5 days (no taper required for short course)',
      rationale:
        `1 mg/kg/day oral prednisolone, maximum 40 mg. Calculated dose: ${prednisoloneDose(weight)}. BTS/SIGN: no dose taper needed for courses ≤5 days. Begin at first sign of significant exacerbation. If vomiting, switch to IV hydrocortisone.`,
      guidelines: ['GINA 2023', 'BTS/SIGN §6'],
    });
    WM.rulesFired.push(ruleId);
  } else {
    trace.push('[SKIP] exacerbation=false → prednisolone rules not fired');
  }

  // ── PHASE 3: Device rules (R-DEV-1, R-DEV-2) ────────────────
  trace.push('');
  trace.push('─── Phase 3: Device Recommendation Rules ───');
  const devRuleId = age < 6 ? 'R-DEV-1' : 'R-DEV-2';
  trace.push(`[${devRuleId}] LHS: age=${age} → RHS: ${deviceRecommendation(age)} (GINA 2023 App A)`);
  WM.medications.push({
    type: 'device',
    name: 'Inhaler device',
    dosage: deviceRecommendation(age),
    frequency: 'Required with every inhaled dose',
    route: 'Inhalation',
    duration: 'All inhaled medications',
    rationale:
      age < 6
        ? 'Children under 6 cannot reliably co-ordinate pMDI actuation. A spacer with face mask ensures adequate lung deposition and reduces oropharyngeal absorption. Check mask seal at every visit.'
        : 'A large-volume spacer (with mouthpiece, not mask) improves lung deposition and reduces oropharyngeal side effects. Assess inhaler technique at every clinic visit.',
    guidelines: ['GINA 2023 App A', 'BTS/SIGN 2019'],
  });
  WM.rulesFired.push(devRuleId);

  // ── PHASE 4: Safety validation layer ─────────────────────────
  trace.push('');
  trace.push('─── Phase 4: Safety Validation Layer ───');

  // Drug-drug interaction checking
  let interactionCount = 0;
  Object.entries(INTERACTION_DATABASE).forEach(([drug, interactions]) => {
    const recHasDrug = WM.medications.some(m =>
      m.name.toLowerCase().includes(drug) || drug.includes(m.name.toLowerCase().split(' ')[0])
    );
    if (!recHasDrug) return;

    interactions.forEach(ix => {
      const patientHasInteractor = containsAny(medTokens, ix.interactsWith);
      if (!patientHasInteractor) return;

      interactionCount++;
      const matchedMed = ix.interactsWith.find(k => medTokens.some(t => t.includes(k) || k.includes(t)));
      trace.push(`[R-SAFE] Interaction: ${drug} ↔ ${matchedMed} → severity: ${ix.severity}`);

      WM.alerts.push({
        severity: ix.severity,
        drug1: drug,
        drug2: matchedMed,
        title: `${ix.severity === 'major' ? '⛔ Major' : '⚠ Moderate'} interaction: ${drug} + ${matchedMed}`,
        description: ix.description,
        mechanism: ix.mechanism,
        recommendation: ix.recommendation,
      });

      if (ix.severity === 'major') {
        trace.push(`[R-SAFE] MAJOR → removing ${drug} from working memory`);
        WM.medications = WM.medications.filter(m => !m.name.toLowerCase().includes(drug));
      }
    });
  });

  // Allergy contraindication checking
  allergyTokens.forEach(allergen => {
    Object.entries(ALLERGEN_DRUG_MAP).forEach(([allergyClass, blockedDrugs]) => {
      if (!allergen.includes(allergyClass) && !allergyClass.includes(allergen)) return;

      blockedDrugs.forEach(blockedDrug => {
        const affectedMed = WM.medications.find(m => m.name.toLowerCase().includes(blockedDrug));
        if (!affectedMed) return;

        trace.push(`[R-SAFE] Allergy contraindication: "${allergen}" → removing ${affectedMed.name}`);
        WM.alerts.push({
          severity: 'major',
          drug1: allergen,
          drug2: affectedMed.name,
          title: `⛔ Allergy contraindication: ${allergen}`,
          description: `Patient has documented allergy to ${allergen}. Medication "${affectedMed.name}" has been removed from the recommendation set.`,
          mechanism: 'Documented drug allergy — class exclusion applied',
          recommendation: `Choose an alternative from a different pharmacological class. Document allergy in patient records.`,
        });

        WM.medications = WM.medications.filter(m => m.name !== affectedMed.name);
      });
    });
  });

  if (interactionCount === 0 && WM.alerts.length === 0) {
    trace.push('[SAFE] No clinically significant interactions or allergy contraindications detected.');
  }

  trace.push('');
  trace.push(`=== Engine complete. Rules fired: ${WM.rulesFired.join(', ')}. Medications in final set: ${WM.medications.length}. ===`);

  return {
    medications: WM.medications,
    alerts: WM.alerts,
    ruleTrace: trace,
    rulesFired: WM.rulesFired,
    metrics: {
      medicationsCount: WM.medications.length,
      alertsCount: WM.alerts.length,
      deviceType: age < 6 ? 'pMDI + spacer + mask' : 'pMDI + large spacer',
    },
  };
}
