import React, { useState } from 'react';
import { GINA_STEPS, DRUG_CLASSES, DOSING_EQUATIONS, PRODUCTION_RULES } from '../data/knowledgeBase';
import styles from './GuidelinesTab.module.css';

export default function GuidelinesTab() {
  const [active, setActive] = useState('steps');

  const tabs = [
    { key: 'steps',   label: 'GINA Steps' },
    { key: 'drugs',   label: 'Drug classes' },
    { key: 'dosing',  label: 'Dosing equations' },
    { key: 'rules',   label: 'Production rules' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.subTabs}>
        {tabs.map(t => (
          <button
            key={t.key}
            className={`${styles.subTab} ${active === t.key ? styles.active : ''}`}
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {active === 'steps' && (
        <div className={styles.stepsGrid}>
          {GINA_STEPS.map(s => (
            <div key={s.step} className={styles.stepCard} style={{ borderLeftColor: s.badge }}>
              <div className={styles.stepNum} style={{ background: s.badge }}>Step {s.step}</div>
              <div className={styles.stepSev} style={{ color: s.textColor }}>{s.severity}</div>
              <div className={styles.stepRow}><strong>Controller:</strong> {s.controller}</div>
              <div className={styles.stepRow}><strong>Reliever:</strong> {s.reliever}</div>
              {s.notes && <div className={styles.stepNote}>📌 {s.notes}</div>}
            </div>
          ))}
        </div>
      )}

      {active === 'drugs' && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Class</th><th>Examples</th><th>Role</th><th>Key risks</th><th>Source</th>
              </tr>
            </thead>
            <tbody>
              {DRUG_CLASSES.map(d => (
                <tr key={d.name}>
                  <td><strong>{d.name}</strong></td>
                  <td>{d.examples}</td>
                  <td>{d.role}</td>
                  <td>{d.risks}</td>
                  <td><span className={styles.sourceChip}>{d.source}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {active === 'dosing' && (
        <div>
          {DOSING_EQUATIONS.map((d, i) => (
            <div key={i} className={styles.dosingRow}>
              <div className={styles.dosingDrug}>{d.drug}</div>
              <code className={styles.dosingEq}>{d.equation}</code>
              <div className={styles.dosingMeta}>
                <span className={styles.sourceChip}>{d.source}</span>
                {d.notes && <span className={styles.dosingNote}>{d.notes}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {active === 'rules' && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>Rule ID</th><th>Antecedent (LHS)</th><th>Consequent (RHS)</th><th>Source</th></tr>
            </thead>
            <tbody>
              {PRODUCTION_RULES.map(r => (
                <tr key={r.id}>
                  <td><code className={styles.ruleId}>{r.id}</code></td>
                  <td className={styles.mono}>{r.lhs}</td>
                  <td>{r.rhs}</td>
                  <td><span className={styles.sourceChip}>{r.source}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
