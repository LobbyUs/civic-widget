/**
 * RepLookup — Find representatives by ZIP code
 * Uses Google Civic Information API (free, public key)
 * Falls back to Congress.gov for federal reps
 */

import { useState, useEffect } from 'react'

const PARTY_COLORS = {
  'Democratic Party':  '#3b82f6',
  'Republican Party':  '#ef4444',
  'Independent':       '#8b5cf6',
  'Libertarian Party': '#f59e0b',
}

const PARTY_SHORT = {
  'Democratic Party':  'D',
  'Republican Party':  'R',
  'Independent':       'I',
  'Libertarian Party': 'L',
}

export default function RepLookup({ zip, congressApiKey, googleCivicKey, onSelectRep }) {
  const [reps, setReps] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (zip?.length === 5) fetchReps(zip)
  }, [zip])

  async function fetchReps(zip) {
    setLoading(true)
    setError(null)

    try {
      // 1. Try Google Civic API first (covers all levels)
      if (googleCivicKey) {
        const url = `https://www.googleapis.com/civicinfo/v2/representatives?key=${googleCivicKey}&address=${zip}`
        const res = await fetch(url)
        const data = await res.json()

        if (data.officials && data.offices) {
          const mapped = []
          data.offices.forEach(office => {
            office.officialIndices?.forEach(idx => {
              const official = data.officials[idx]
              if (official) {
                mapped.push({
                  name: official.name,
                  office: office.name,
                  party: official.party,
                  photoUrl: official.photoUrl,
                  website: official.urls?.[0],
                  phone: official.phones?.[0],
                  email: official.emails?.[0],
                  level: office.levels?.[0] || 'unknown',
                  role: office.roles?.[0] || '',
                  source: 'google-civic',
                })
              }
            })
          })
          setReps(mapped)
          setLoading(false)
          return
        }
      }

      // 2. Fallback: Congress.gov for federal reps
      const members = await fetchFederalReps(zip, congressApiKey)
      setReps(members)

    } catch (err) {
      setError('Unable to load representatives. Please check your API key or try again.')
      console.error('[CivicWidget] RepLookup error:', err)
    }

    setLoading(false)
  }

  async function fetchFederalReps(zip, apiKey) {
    // Get state from ZIP via public zip-codes API
    const stateRes = await fetch(`https://api.zippopotam.us/us/${zip}`)
    const stateData = await stateRes.json()
    const state = stateData?.places?.[0]?.['state abbreviation']
    if (!state) return []

    // Fetch members from Congress.gov
    const res = await fetch(
      `https://api.congress.gov/v3/member?stateCode=${state}&limit=10&api_key=${apiKey}`
    )
    const data = await res.json()

    return (data.members || []).map(m => ({
      name: m.name,
      office: `${m.terms?.item?.[m.terms?.item?.length - 1]?.chamber === 'Senate' ? 'U.S. Senator' : 'U.S. Representative'} — ${state}`,
      party: m.partyName,
      photoUrl: `https://www.congress.gov/img/member/${m.bioguideId?.toLowerCase()}_200.jpg`,
      website: m.officialWebsiteUrl,
      bioguideId: m.bioguideId,
      level: 'country',
      source: 'congress-gov',
    }))
  }

  if (loading) return (
    <div className="cw-state cw-loading">
      <div className="cw-spinner" />
      <p>Finding your representatives for {zip}…</p>
    </div>
  )

  if (error) return (
    <div className="cw-state cw-error">
      <span>⚠️</span>
      <p>{error}</p>
      {!googleCivicKey && (
        <p className="cw-hint">
          For full local rep coverage, add a free <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer">Google Civic API key</a>.
        </p>
      )}
    </div>
  )

  if (!reps.length) return (
    <div className="cw-state">
      <p>No representatives found for ZIP {zip}.</p>
    </div>
  )

  // Group by level
  const grouped = {
    country: reps.filter(r => r.level === 'country' || r.level === 'federal'),
    administrativeArea1: reps.filter(r => r.level === 'administrativeArea1'),
    administrativeArea2: reps.filter(r => r.level === 'administrativeArea2'),
    locality: reps.filter(r => r.level === 'locality' || r.level === 'subLocality1'),
  }

  const LEVEL_LABELS = {
    country: '🏛️ Federal',
    administrativeArea1: '🏛️ State',
    administrativeArea2: '🏢 County',
    locality: '🏘️ City / Local',
  }

  return (
    <div className="cw-rep-lookup">
      {Object.entries(grouped).map(([level, levelReps]) => {
        if (!levelReps.length) return null
        return (
          <div key={level} className="cw-rep-group">
            <h4 className="cw-group-label">{LEVEL_LABELS[level]}</h4>
            <div className="cw-rep-grid">
              {levelReps.map((rep, i) => {
                const partyColor = PARTY_COLORS[rep.party] || '#6b7280'
                const partyCode = PARTY_SHORT[rep.party] || '?'
                const initials = rep.name?.split(' ').map(n => n[0]).join('').slice(0, 2)
                const bgHex = partyColor.replace('#', '')

                return (
                  <div
                    key={i}
                    className="cw-rep-card"
                    style={{ borderLeftColor: partyColor }}
                    onClick={() => onSelectRep?.(rep)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && onSelectRep?.(rep)}
                  >
                    <div className="cw-rep-photo">
                      <img
                        src={rep.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=${bgHex}&color=fff&size=80&bold=true`}
                        alt={rep.name}
                        onError={e => {
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=${bgHex}&color=fff&size=80&bold=true`
                        }}
                      />
                      <span className="cw-party-badge" style={{ backgroundColor: partyColor }}>
                        {partyCode}
                      </span>
                    </div>
                    <div className="cw-rep-info">
                      <strong className="cw-rep-name">{rep.name}</strong>
                      <span className="cw-rep-office">{rep.office}</span>
                      {rep.party && (
                        <span className="cw-rep-party" style={{ color: partyColor }}>
                          {rep.party}
                        </span>
                      )}
                    </div>
                    <div className="cw-rep-actions">
                      {rep.phone && (
                        <a href={`tel:${rep.phone}`} className="cw-action-btn" onClick={e => e.stopPropagation()} title="Call">📞</a>
                      )}
                      {rep.website && (
                        <a href={rep.website} target="_blank" rel="noopener noreferrer" className="cw-action-btn" onClick={e => e.stopPropagation()} title="Website">🌐</a>
                      )}
                    </div>
                    {rep.source === 'congress-gov' && (
                      <span className="cw-vote-cta">View Voting Record →</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
