import React, { useState } from 'react';
import PatientForm from './components/PatientForm';
import RecommendationOutput from './components/RecommendationOutput';
import GuidelinesTab from './components/GuidelinesTab';
import SafetyChecker from './components/SafetyChecker';
import AboutTab from './components/AboutTab';
import { generateRecommendations } from './utils/ruleEngine';
import './App.css';

const TABS = [
  { key: 'recommender', label: '🩺 Recommender' },
  { key: 'safety',      label: '🛡 Safety checker' },
  { key: 'guidelines',  label: '📖 GINA guidelines' },
  { key: 'about',       label: 'ℹ About' },
];

export default function App() {
  const [activeTab, setActiveTab]     = useState('recommender');
  const [result, setResult]           = useState(null);
  const [patientData, setPatientData] = useState(null);

  function handleFormSubmit(data) {
    const rec = generateRecommendations(data);
    setPatientData(data);
    setResult(rec);
  }

  function handleReset() {
    setResult(null);
    setPatientData(null);
  }

  return (
    <div className="app-shell">
      {/* Sidebar / Header */}
      <header className="app-header">
        <div className="app-logo">
          <div className="logo-icon">🫁</div>
          <div>
            <div className="logo-title">BreatheWell Buddy</div>
            <div className="logo-sub">Paediatric Asthma Drug Recommender · GINA 2023</div>
          </div>
        </div>
        <nav className="app-nav">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`nav-btn ${activeTab === t.key ? 'nav-btn--active' : ''}`}
              onClick={() => { setActiveTab(t.key); }}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main content */}
      <main className="app-main">
        <div className="app-content">
          {activeTab === 'recommender' && (
            result
              ? <RecommendationOutput result={result} patientData={patientData} onReset={handleReset} />
              : <PatientForm onSubmit={handleFormSubmit} />
          )}
          {activeTab === 'safety'      && <SafetyChecker />}
          {activeTab === 'guidelines'  && <GuidelinesTab />}
          {activeTab === 'about'       && <AboutTab />}
        </div>
      </main>

      <footer className="app-footer">
        Forward-chaining rule engine · GINA 2023 · BTS/SIGN 2019 · NAEPP 2020 ·
        Final Year Project — Department of Computer Science · April 2026
      </footer>
    </div>
  );
}
