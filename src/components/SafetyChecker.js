import React, { useState } from 'react';
import { INTERACTION_DATABASE } from '../data/knowledgeBase';
import styles from './SafetyChecker.module.css';

export default function SafetyChecker() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState(null);

  function check() {
    const tokens = input.toLowerCase().split(/[\n,;]+/).map(t => t.trim()).filter(Boolean);
    const found = [];

    tokens.forEach(tok => {
      Object.entries(INTERACTION_DATABASE).forEach(([drug, interactions]) => {
        if (!tok.includes(drug) && !drug.includes(tok)) return;
        interactions.forEach(ix => {
          tokens.forEach(tok2 => {
            if (tok2 === tok) return;
            const matches = ix.interactsWith.some(k => tok2.includes(k) || k.includes(tok2));
            if (!matches) return;
            const matchedKw = ix.interactsWith.find(k => tok2.includes(k) || k.includes(tok2));
            const key = `${drug}-${matchedKw}`;
            if (found.some(f => f.key === key)) return;
            found.push({ key, drug, interactsWith: matchedKw, ...ix });
          });
        });
      });
    });

    setResults(found);
  }

  const allInteractions = Object.entries(INTERACTION_DATABASE).flatMap(([drug, ixs]) =>
    ixs.map(ix => ({ drug, ...ix }))
  );

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>🔍 Drug interaction lookup</div>
        <label className={styles.label}>Enter drug names to check (comma or newline separated)</label>
        <textarea
          className={styles.textarea}
          rows={3}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="e.g. salbutamol, propranolol, prednisolone, theophylline..."
        />
        <button className={styles.btn} onClick={check}>Check interactions</button>
      </div>

      {results !== null && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Results</div>
          {results.length === 0 ? (
            <div className={styles.ok}>✅ No interactions detected between the entered drugs in the knowledge base.</div>
          ) : (
            results.map((r, i) => (
              <div key={i} className={`${styles.alertCard} ${r.severity === 'major' ? styles.major : styles.moderate}`}>
                <div className={styles.alertIcon}>{r.severity === 'major' ? '⛔' : '⚠️'}</div>
                <div>
                  <div className={styles.alertTitle}>
                    {r.severity === 'major' ? 'Major' : 'Moderate'} interaction: {r.drug} ↔ {r.interactsWith}
                  </div>
                  <p className={styles.alertDesc}>{r.description}</p>
                  <p className={styles.alertMech}><em>Mechanism:</em> {r.mechanism}</p>
                  <p className={styles.alertRec}><strong>Recommendation:</strong> {r.recommendation}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className={styles.section}>
        <div className={styles.sectionTitle}>📋 Encoded interaction matrix</div>
        <p className={styles.note}>High-priority interactions in the knowledge base. Not a substitute for BNFc or Lexicomp.</p>
        {allInteractions.map((ix, i) => (
          <div key={i} className={styles.matrixRow}>
            <span className={`${styles.sevBadge} ${ix.severity === 'major' ? styles.sevMajor : styles.sevMod}`}>
              {ix.severity}
            </span>
            <div>
              <div className={styles.matrixDrugs}>{ix.drug} ↔ {ix.interactsWith.join(', ')}</div>
              <div className={styles.matrixDesc}>{ix.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
