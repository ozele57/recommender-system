import React, { useState } from 'react';
import styles from './RecommendationOutput.module.css';

const TYPE_CONFIG = {
  controller: { label: 'Controller',  icon: '🫀', color: 'blue'   },
  reliever:   { label: 'Reliever',    icon: '💨', color: 'green'  },
  adjunct:    { label: 'Adjunct',     icon: '💊', color: 'amber'  },
  device:     { label: 'Device',      icon: '🔬', color: 'purple' },
};

const SEV_BANNER = {
  intermittent: { bg: '#E1F5EE', text: '#085041', label: 'Intermittent asthma — GINA Step 1', icon: '✅' },
  mild:         { bg: '#E6F1FB', text: '#042C53', label: 'Mild persistent — GINA Step 2',         icon: 'ℹ️' },
  moderate:     { bg: '#FAEEDA', text: '#412402', label: 'Moderate persistent — GINA Step 3',     icon: '⚠️' },
  severe:       { bg: '#FCEBEB', text: '#501313', label: 'Severe persistent — GINA Step 5',       icon: '🔴' },
};

function GuidelineChip({ g }) {
  const cls = g.includes('GINA') ? styles.chipGina : g.includes('BTS') ? styles.chipBts : styles.chipNaepp;
  return <span className={`${styles.chip} ${cls}`}>{g}</span>;
}

function MedCard({ med }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = TYPE_CONFIG[med.type] || TYPE_CONFIG.adjunct;

  return (
    <div className={`${styles.medCard} ${styles[`medCard_${cfg.color}`]}`}>
      <div className={styles.medHeader} onClick={() => setExpanded(e => !e)}>
        <div className={styles.medIcon}>{cfg.icon}</div>
        <div className={styles.medMain}>
          <div className={styles.medType}>{cfg.label}</div>
          <div className={styles.medName}>{med.name}</div>
          <div className={styles.medDose}>
            <strong>{med.dosage}</strong>
            {med.frequency ? ` · ${med.frequency}` : ''}
            {med.route     ? ` · ${med.route}` : ''}
          </div>
        </div>
        <button className={styles.expandBtn} aria-label="Toggle details">
          {expanded ? '▲' : '▼'}
        </button>
      </div>
      {expanded && (
        <div className={styles.medBody}>
          <p className={styles.rationale}>{med.rationale}</p>
          {med.duration && (
            <p className={styles.duration}><strong>Duration:</strong> {med.duration}</p>
          )}
          <div className={styles.chipRow}>
            {(med.guidelines || []).map(g => <GuidelineChip key={g} g={g} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function AlertCard({ alert }) {
  const isMajor = alert.severity === 'major';
  return (
    <div className={`${styles.alertCard} ${isMajor ? styles.alertMajor : styles.alertMod}`}>
      <div className={styles.alertIcon}>{isMajor ? '⛔' : '⚠️'}</div>
      <div className={styles.alertBody}>
        <div className={styles.alertTitle}>{alert.title}</div>
        <p className={styles.alertDesc}>{alert.description}</p>
        {alert.mechanism && (
          <p className={styles.alertMech}><em>Mechanism:</em> {alert.mechanism}</p>
        )}
        {alert.recommendation && (
          <p className={styles.alertRec}><strong>Action:</strong> {alert.recommendation}</p>
        )}
      </div>
    </div>
  );
}

export default function RecommendationOutput({ result, patientData, onReset }) {
  const [showTrace, setShowTrace] = useState(false);
  const { medications, alerts, ruleTrace, metrics } = result;
  const banner = SEV_BANNER[patientData.severity] || SEV_BANNER.moderate;

  return (
    <div className={styles.output}>
      {/* Header */}
      <div className={styles.topBar}>
        <div>
          <h2 className={styles.outputTitle}>Recommendation report</h2>
          <p className={styles.patientLine}>
            {patientData.name} · {patientData.age} yr · {patientData.weight} kg · {patientData.sex}
          </p>
        </div>
        <button className={styles.resetBtn} onClick={onReset}>← New patient</button>
      </div>

      {/* Severity banner */}
      <div className={styles.severityBanner} style={{ background: banner.bg, color: banner.text }}>
        <span>{banner.icon}</span>
        <span>{banner.label}</span>
      </div>

      {/* Metrics */}
      <div className={styles.metricsRow}>
        <div className={styles.metric}>
          <div className={styles.metricVal} style={{ color: '#0F6E56' }}>{metrics.medicationsCount}</div>
          <div className={styles.metricLbl}>Medications recommended</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.metricVal} style={{ color: alerts.length > 0 ? '#854F0B' : '#0F6E56' }}>
            {metrics.alertsCount}
          </div>
          <div className={styles.metricLbl}>Safety alerts</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.metricVal} style={{ color: '#185FA5', fontSize: 14 }}>{metrics.deviceType}</div>
          <div className={styles.metricLbl}>Required inhaler device</div>
        </div>
      </div>

      {/* Medications */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>💊 Recommended medications</div>
        {medications.length === 0 ? (
          <div className={styles.empty}>
            All candidate medications were removed by the safety layer. Review allergy and interaction inputs.
          </div>
        ) : (
          <div className={styles.medList}>
            {medications.map((med, i) => <MedCard key={i} med={med} />)}
          </div>
        )}
      </div>

      {/* Safety alerts */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>🛡 Safety alerts</div>
        {alerts.length === 0 ? (
          <div className={styles.safeOk}>✅ No clinically significant interactions or allergy contraindications detected.</div>
        ) : (
          alerts.map((a, i) => <AlertCard key={i} alert={a} />)
        )}
      </div>

      {/* Rule trace */}
      <div className={styles.section}>
        <div className={styles.sectionTitle} style={{ cursor: 'pointer' }} onClick={() => setShowTrace(t => !t)}>
          🔍 Rule trace (explainability) {showTrace ? '▲' : '▼'}
        </div>
        {showTrace && (
          <pre className={styles.traceBox}>{ruleTrace.join('\n')}</pre>
        )}
      </div>

      {/* Disclaimer */}
      <div className={styles.disclaimer}>
        ⚕ This report is generated by a clinical decision support system (final year project). All recommendations
        must be independently reviewed and approved by a qualified clinician before prescribing. The drug interaction
        matrix is a curated subset and does not substitute for a comprehensive reference (BNFc, Lexicomp).
      </div>
    </div>
  );
}
