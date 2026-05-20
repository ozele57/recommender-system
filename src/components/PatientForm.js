import React, { useState } from 'react';
import { SYMPTOMS_LIST, SEVERITY_OPTIONS } from '../data/knowledgeBase';
import styles from './PatientForm.module.css';

export default function PatientForm({ onSubmit }) {
  const [form, setForm] = useState({
    name: '',
    age: '',
    weight: '',
    sex: '',
    severity: '',
    symptoms: [],
    currentMedications: '',
    allergies: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  function set(field, val) {
    setForm(prev => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  }

  function toggleSymptom(sym) {
    setForm(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(sym)
        ? prev.symptoms.filter(s => s !== sym)
        : [...prev.symptoms, sym],
    }));
  }

  function validate() {
    const e = {};
    if (!form.name.trim())   e.name     = 'Patient name is required';
    if (!form.age)           e.age      = 'Age is required';
    else if (form.age < 0 || form.age > 18) e.age = 'Age must be between 0 and 18';
    if (!form.weight)        e.weight   = 'Weight is required';
    else if (form.weight <= 0 || form.weight > 200) e.weight = 'Weight must be between 1 and 200 kg';
    if (!form.sex)           e.sex      = 'Sex is required';
    if (!form.severity)      e.severity = 'Please select an asthma severity level';
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSubmit({
      ...form,
      age: parseFloat(form.age),
      weight: parseFloat(form.weight),
    });
  }

  const sevColors = {
    green: { border: '#1D9E75', bg: '#E1F5EE', text: '#085041' },
    blue:  { border: '#378ADD', bg: '#E6F1FB', text: '#042C53' },
    amber: { border: '#BA7517', bg: '#FAEEDA', text: '#412402' },
    red:   { border: '#A32D2D', bg: '#FCEBEB', text: '#501313' },
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>

      {/* Demographics */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>👤</span>
          Patient demographics
        </div>
        <div className={styles.fieldGrid}>
          <div className={`${styles.field} ${styles.full}`}>
            <label>Patient name *</label>
            <input
              type="text"
              placeholder="e.g. Chukwuemeka A."
              value={form.name}
              onChange={e => set('name', e.target.value)}
              className={errors.name ? styles.inputError : ''}
            />
            {errors.name && <span className={styles.error}>{errors.name}</span>}
          </div>

          <div className={styles.field}>
            <label>Age (years) *</label>
            <input
              type="number"
              min="0" max="18" step="0.1"
              placeholder="0 – 18"
              value={form.age}
              onChange={e => set('age', e.target.value)}
              className={errors.age ? styles.inputError : ''}
            />
            {errors.age && <span className={styles.error}>{errors.age}</span>}
          </div>

          <div className={styles.field}>
            <label>Weight (kg) *</label>
            <input
              type="number"
              min="1" max="200" step="0.1"
              placeholder="e.g. 24"
              value={form.weight}
              onChange={e => set('weight', e.target.value)}
              className={errors.weight ? styles.inputError : ''}
            />
            {errors.weight && <span className={styles.error}>{errors.weight}</span>}
          </div>

          <div className={styles.field}>
            <label>Sex *</label>
            <select value={form.sex} onChange={e => set('sex', e.target.value)}
              className={errors.sex ? styles.inputError : ''}>
              <option value="">Select…</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            {errors.sex && <span className={styles.error}>{errors.sex}</span>}
          </div>
        </div>
      </div>

      {/* Severity */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>📊</span>
          Asthma severity classification *
        </div>
        {errors.severity && <span className={styles.error} style={{marginBottom:8,display:'block'}}>{errors.severity}</span>}
        <div className={styles.severityGrid}>
          {SEVERITY_OPTIONS.map(opt => {
            const c = sevColors[opt.color];
            const isActive = form.severity === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => set('severity', opt.key)}
                className={styles.sevBtn}
                style={isActive ? {
                  border: `2px solid ${c.border}`,
                  background: c.bg,
                } : {}}
              >
                <div className={styles.sevStep} style={isActive ? { background: c.border, color: '#fff' } : {}}>
                  Step {opt.step}
                </div>
                <div className={styles.sevLabel} style={isActive ? { color: c.text } : {}}>
                  {opt.label}
                </div>
                <div className={styles.sevDesc}>{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Symptoms */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>🫁</span>
          Presenting symptoms (select all that apply)
        </div>
        <div className={styles.chipGrid}>
          {SYMPTOMS_LIST.map(sym => (
            <button
              key={sym}
              type="button"
              onClick={() => toggleSymptom(sym)}
              className={`${styles.chip} ${form.symptoms.includes(sym) ? styles.chipOn : ''}`}
            >
              {sym}
            </button>
          ))}
        </div>
        {form.symptoms.includes('Acute exacerbation') && (
          <div className={styles.exacerbationNote}>
            ⚠ Acute exacerbation selected — oral prednisolone (1 mg/kg) will be added to the recommendation.
          </div>
        )}
      </div>

      {/* Medications & Allergies */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>💊</span>
          Current medications &amp; allergies
        </div>
        <div className={styles.fieldGrid}>
          <div className={`${styles.field} ${styles.full}`}>
            <label>Current medications</label>
            <textarea
              rows={3}
              placeholder="e.g. salbutamol, propranolol, prednisolone, theophylline..."
              value={form.currentMedications}
              onChange={e => set('currentMedications', e.target.value)}
            />
            <span className={styles.hint}>Separate with commas or new lines. Used for drug interaction checking.</span>
          </div>
          <div className={`${styles.field} ${styles.full}`}>
            <label>Known drug allergies</label>
            <textarea
              rows={2}
              placeholder="e.g. penicillin, aspirin, sulfonamides..."
              value={form.allergies}
              onChange={e => set('allergies', e.target.value)}
            />
            <span className={styles.hint}>Any documented drug allergies or sensitivities.</span>
          </div>
          <div className={`${styles.field} ${styles.full}`}>
            <label>Additional clinical notes (optional)</label>
            <textarea
              rows={2}
              placeholder="e.g. known atopy, recent viral URTI, exercise-induced pattern..."
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
            />
          </div>
        </div>
      </div>

      <button type="submit" className={styles.submitBtn}>
        <span>▶</span> Enter
      </button>

      <p className={styles.disclaimer}>
        ⚕ Clinical decision support aid only. All recommendations must be reviewed by a qualified clinician before prescribing.
      </p>
    </form>
  );
}
