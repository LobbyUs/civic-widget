/**
 * VoteRecord — Display voting history for a representative
 * Uses Congress.gov public API directly
 */

import { useState, useEffect } from 'react'

const VOTE_EMOJI = {
  'Yes':     { icon: '✅', color: '#22c55e', label: 'Yes' },
  'No':      { icon: '❌', color: '#ef4444', label: 'No' },
  'Present': { icon: '🟡', color: '#f59e0b', label: 'Present' },
  'Not Voting': { icon: '⬜', color: '#6b7280', label: 'Abstained' },
}

export default function VoteRecord({ rep, congressApiKey, onBack }) {
  const [votes, setVotes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(0)
  const PAGE_SIZE = 10

  useEffect(() => {
    if (rep?.bioguideId) fetchVotes(rep.bioguideId)
  }, [rep])

  async function fetchVotes(bioguideId) {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `https://api.congress.gov/v3/member/${bioguideId}/votes?limit=50&api_key=${congressApiKey}`
      )
      const data = await res.json()
      setVotes(data.votes || [])
    } catch (err) {
      setError('Could not load voting record.')
    }
    setLoading(false)
  }

  if (!rep) return (
    <div className="cw-state">
      <p>Select a representative to view their voting record.</p>
      {onBack && <button className="cw-btn" onClick={onBack}>← Back to Representatives</button>}
    </div>
  )

  const paginated = votes.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const totalPages = Math.ceil(votes.length / PAGE_SIZE)

  return (
    <div className="cw-vote-record">
      <div className="cw-vote-header">
        {onBack && (
          <button className="cw-back-btn" onClick={onBack}>← Back</button>
        )}
        <div className="cw-rep-mini">
          <strong>{rep.name}</strong>
          <span>{rep.office}</span>
        </div>
      </div>

      {loading && (
        <div className="cw-state cw-loading">
          <div className="cw-spinner" />
          <p>Loading voting record…</p>
        </div>
      )}

      {error && <div className="cw-state cw-error"><p>{error}</p></div>}

      {!loading && !error && (
        <>
          {votes.length === 0 ? (
            <div className="cw-state">
              <p>No voting records available for {rep.name}.</p>
              <p className="cw-hint">
                Voting data is available for members of Congress via <a href="https://api.congress.gov" target="_blank" rel="noopener noreferrer">Congress.gov</a>.
              </p>
            </div>
          ) : (
            <>
              <div className="cw-votes-summary">
                <span>{votes.length} votes on record</span>
                <div className="cw-vote-stats">
                  {['Yes', 'No', 'Not Voting'].map(type => {
                    const count = votes.filter(v => v.memberVoted === type).length
                    const pct = Math.round((count / votes.length) * 100)
                    const meta = VOTE_EMOJI[type]
                    return (
                      <span key={type} className="cw-stat" style={{ color: meta.color }}>
                        {meta.icon} {type}: {count} ({pct}%)
                      </span>
                    )
                  })}
                </div>
              </div>

              <div className="cw-vote-list">
                {paginated.map((vote, i) => {
                  const voteType = vote.memberVoted || 'Not Voting'
                  const meta = VOTE_EMOJI[voteType] || VOTE_EMOJI['Not Voting']
                  return (
                    <div key={i} className="cw-vote-item">
                      <span className="cw-vote-result" style={{ color: meta.color }}>
                        {meta.icon}
                      </span>
                      <div className="cw-vote-detail">
                        <span className="cw-vote-title">
                          {vote.bill?.title || vote.description || 'Procedural Vote'}
                        </span>
                        <span className="cw-vote-meta">
                          {vote.date} · {vote.chamber} · {vote.question}
                        </span>
                      </div>
                      <span className="cw-vote-label" style={{ color: meta.color }}>
                        {meta.label}
                      </span>
                    </div>
                  )
                })}
              </div>

              {totalPages > 1 && (
                <div className="cw-pagination">
                  <button
                    className="cw-btn"
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                  >
                    ← Prev
                  </button>
                  <span>{page + 1} / {totalPages}</span>
                  <button
                    className="cw-btn"
                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={page === totalPages - 1}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
