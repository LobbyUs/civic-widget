/**
 * CivicWidget — Open Source Civic Transparency Component
 * 
 * A standalone React component for displaying representative data,
 * voting records, and bill information by ZIP code.
 * 
 * Data sources: Congress.gov API (public), Google Civic Information API (public)
 * No proprietary pipelines. No backend required.
 * 
 * MIT License — Free to use, modify, and distribute.
 * 
 * @see https://github.com/LobbyUs/civic-widget
 */

import { useState } from 'react'
import RepLookup from './RepLookup'
import VoteRecord from './VoteRecord'
import BillTracker from './BillTracker'
import './CivicWidget.css'

const TABS = [
  { id: 'reps',  label: '🏛️ Representatives', desc: 'Find who represents you' },
  { id: 'votes', label: '🗳️ Vote Record',       desc: 'See how they voted' },
  { id: 'bills', label: '📋 Bills',             desc: 'Track legislation' },
]

export default function CivicWidget({
  // API Keys — bring your own (free to obtain)
  congressApiKey = 'DEMO_KEY',       // https://api.congress.gov/sign-up
  googleCivicKey = '',               // https://console.cloud.google.com

  // Appearance
  theme = 'dark',                    // 'dark' | 'light'
  accentColor = '#4f8ef7',
  fontFamily = 'system-ui, sans-serif',

  // Behavior
  defaultZip = '',
  showBranding = true,
}) {
  const [zip, setZip] = useState(defaultZip)
  const [inputZip, setInputZip] = useState(defaultZip)
  const [activeTab, setActiveTab] = useState('reps')
  const [selectedRep, setSelectedRep] = useState(null)

  const handleZipSubmit = (e) => {
    e.preventDefault()
    if (/^\d{5}$/.test(inputZip)) setZip(inputZip)
  }

  return (
    <div
      className={`civic-widget civic-widget--${theme}`}
      style={{ '--accent': accentColor, '--font': fontFamily }}
    >
      {/* Header */}
      <div className="cw-header">
        <div className="cw-header-top">
          {showBranding && (
            <span className="cw-brand">
              <span className="cw-brand-dot" />
              CivicWidget
            </span>
          )}
          <form onSubmit={handleZipSubmit} className="cw-zip-form">
            <input
              type="text"
              value={inputZip}
              onChange={e => setInputZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
              placeholder="Enter ZIP code"
              className="cw-zip-input"
              maxLength={5}
            />
            <button type="submit" className="cw-zip-btn">
              Find My Reps →
            </button>
          </form>
        </div>

        {/* Tabs */}
        <div className="cw-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`cw-tab ${activeTab === tab.id ? 'cw-tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="cw-content">
        {!zip ? (
          <div className="cw-empty">
            <div className="cw-empty-icon">🗺️</div>
            <h3>Enter your ZIP code to get started</h3>
            <p>Find your federal, state, and local representatives — and see how they vote on the issues that matter to you.</p>
          </div>
        ) : (
          <>
            {activeTab === 'reps' && (
              <RepLookup
                zip={zip}
                congressApiKey={congressApiKey}
                googleCivicKey={googleCivicKey}
                onSelectRep={(rep) => {
                  setSelectedRep(rep)
                  setActiveTab('votes')
                }}
              />
            )}
            {activeTab === 'votes' && (
              <VoteRecord
                rep={selectedRep}
                congressApiKey={congressApiKey}
                onBack={() => setActiveTab('reps')}
              />
            )}
            {activeTab === 'bills' && (
              <BillTracker
                zip={zip}
                congressApiKey={congressApiKey}
              />
            )}
          </>
        )}
      </div>

      {showBranding && (
        <div className="cw-footer">
          <a href="https://github.com/LobbyUs/civic-widget" target="_blank" rel="noopener noreferrer">
            Open Source · MIT License
          </a>
          <span>Data: Congress.gov Public API</span>
        </div>
      )}
    </div>
  )
}
