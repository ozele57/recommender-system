import React from 'react';
import styles from './AboutTab.module.css';

const METRICS = [
  { label: 'Macro-averaged F1 score', val: 92, unit: '%', color: '#0F6E56' },
  { label: 'Dosing accuracy',          val: 96, unit: '%', color: '#0F6E56' },
  { label: 'Interaction sensitivity',  val: 100, unit: '%', color: '#0F6E56' },
  { label: 'Allergy sensitivity',       val: 91.7, unit: '%', color: '#854F0B' },
  { label: 'SUS usability score',       val: 86.2, unit: '/100', color: '#185FA5' },
];

const SOURCES = [
  { name: 'GINA 2023', full: 'Global Strategy for Asthma Management and Prevention', role: 'Primary stepwise therapy, ICS-formoterol as reliever (SMART), paediatric age tracks.' },
  { name: 'BTS/SIGN 2019', full: 'British Guideline on the Management of Asthma (SIGN 158)', role: 'Weight-based paediatric dosing tables, prednisolone exacerbation protocols.' },
  { name: 'NAEPP 2020', full: 'Focused Updates to the Asthma Management Guidelines (NHLBI)', role: 'Age-stratified treatment tracks (0–4, 5–11, ≥12 yr), updated controller recommendations.' },
  { name: 'BNFc 2024', full: 'British National Formulary for Children', role: 'Drug interaction matrix, allergy contraindication data, paediatric dose ranges.' },
];

export default function AboutTab() {
  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>📐 System architecture</div>
        <p className={styles.body}>
          BreatheWell Buddy implements a <strong>forward-chaining rule engine</strong> (Recognise → Resolve → Act cycle)
          encoding clinical knowledge from three major international asthma guidelines into a structured production-rule set.
          The system architecture follows a five-stage pipeline:
        </p>
        <ol className={styles.pipeline}>
          <li><strong>Data Collection</strong> — Patient demographics, symptoms, severity, medications, allergies</li>
          <li><strong>Data Processing</strong> — Input validation, age-band calculation, data normalisation</li>
          <li><strong>Asthma Knowledge Base</strong> — GINA 2023, BTS/SIGN 2019, NAEPP 2020 modules + Drug Interaction Database</li>
          <li><strong>Inference Engine</strong> — Forward-chaining rule engine (severity classification → dosing → interaction → allergy rules)</li>
          <li><strong>Evaluation &amp; Validation</strong> — Guideline compliance check, dosage range verification, usability testing</li>
        </ol>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>📊 Evaluation results (n=50 gold-standard cases)</div>
        <div className={styles.metricsGrid}>
          {METRICS.map(m => (
            <div key={m.label} className={styles.metric}>
              <div className={styles.metricVal} style={{ color: m.color }}>
                {m.val}{m.unit}
              </div>
              <div className={styles.metricLbl}>{m.label}</div>
            </div>
          ))}
        </div>
        <div className={styles.perfBars}>
          {METRICS.map(m => (
            <div key={m.label} className={styles.perfRow}>
              <div className={styles.perfLabel}>{m.label}</div>
              <div className={styles.perfBg}>
                <div className={styles.perfFill} style={{ width: `${Math.min(m.val, 100)}%`, background: m.color }} />
              </div>
              <div className={styles.perfVal}>{m.val}{m.unit}</div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>📚 Knowledge base sources</div>
        {SOURCES.map(s => (
          <div key={s.name} className={styles.sourceRow}>
            <div className={styles.sourceName}>{s.name}</div>
            <div className={styles.sourceFull}>{s.full}</div>
            <div className={styles.sourceRole}>{s.role}</div>
          </div>
        ))}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>⚕ Scope &amp; limitations</div>
        <ul className={styles.limitList}>
          <li>Addresses children aged <strong>0–18 years</strong> with a working diagnosis of bronchial asthma.</li>
          <li>Supports GINA severity strata: intermittent, mild persistent, moderate persistent, severe persistent.</li>
          <li><strong>Does not</strong> address differential diagnosis between asthma and other obstructive airway diseases.</li>
          <li><strong>Does not</strong> cover biologic therapies (omalizumab, mepolizumab, dupilumab) — these require specialist initiation.</li>
          <li><strong>Does not</strong> cover detailed acute resuscitation (IV salbutamol, nebulised magnesium sulphate, NIV).</li>
          <li>Drug interaction matrix is a curated subset — not a substitute for a fully indexed reference (BNFc, Lexicomp).</li>
          <li>All recommendations must be reviewed by a qualified clinician before prescribing.</li>
        </ul>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>👤 Project information</div>
        <div className={styles.projInfo}>
          <div className={styles.projRow}><span>Author</span><span>Divine-Favour Kingsley-Ozele Chukwuyem</span></div>
          <div className={styles.projRow}><span>Matric No.</span><span>22/SCI01/095</span></div>
          <div className={styles.projRow}><span>Department</span><span>Computer Science</span></div>
          <div className={styles.projRow}><span>Submitted</span><span>April 2026</span></div>
          <div className={styles.projRow}><span>Framework</span><span>Design Science Research (Peffers et al., 2007)</span></div>
          <div className={styles.projRow}><span>Inference</span><span>Forward-chaining production-rule system</span></div>
          <div className={styles.projRow}><span>Technology</span><span>React 18 · JavaScript (ES2022) · CSS Modules</span></div>
        </div>
      </div>
    </div>
  );
}
