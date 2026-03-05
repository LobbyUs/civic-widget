/**
 * BillTracker — Recent bills in Congress with status
 * Uses Congress.gov public API
 */

import { useState, useEffect } from 'react'

const STATUS_COLORS = {
  'Became Law':          '#22c55e',
  'Passed Congress':     '#84cc16',
  'Passed Senate':       '#3b82f6',
  'Passed House':        '#60a5fa',
  'Introduced':          '#6b7280',
  'Failed':              '#ef4444',
}

const BILL_TYPES = [
  { value: '',    label: 'All Bills' },
  { value: 'hr',  label: 'House Bills' },
  { value: 's',   label: 'Senate Bills' },
  { value: 'hres',label: 'House Resolutions' },
  { value: 'sres', label: 'Senate Resolutions' },
]

export default function BillTracker({ zip, congressApiKey }) {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [billType, setBillType] = useState('')

  useEffect(() => {
    fetchBills()
  }, [billType])

  async function fetchBills() {
    setLoading(true)
    setError(null)
    try {
      const type = billType || 'hr'
      const res = await fetch(
        `https://api.congress.gov/v3/bill/119/${type}?limit=20&sort=updateDate+desc&api_key=${congressApiKey}`
      )
      const data = await res.json()
      setBills(data.bills || [])
    } catch (err) {
      setError('Could not load bills. Check your Congress.gov API key.')
    }
    setLoading(false)
  }

  const filtered = bills.filter(b =>
    !search || b.title?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="cw-bill-tracker">
      <div className="cw-bill-controls">
        <input
          type="text"
          className="cw-search-input"
          placeholder="Search bills…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="cw-type-tabs">
          {BILL_TYPES.map(t => (
            <button
              key={t.value}
              className={`cw-type-tab ${billType === t.value ? 'active' : ''}`}
              onClick={() => setBillType(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="cw-state cw-loading">
          <div className="cw-spinner" />
          <p>Loading bills from Congress.gov…</p>
        </div>
      )}

      {error && <div className="cw-state cw-error"><p>{error}</p></div>}

      {!loading && !error && (
        <div className="cw-bill-list">
          {filtered.length === 0 ? (
            <div className="cw-state"><p>No bills found.</p></div>
          ) : (
            filtered.map((bill, i) => {
              const status = bill.latestAction?.text || 'Introduced'
              const statusColor = Object.entries(STATUS_COLORS).find(
                ([k]) => status.toLowerCase().includes(k.toLowerCase())
              )?.[1] || '#6b7280'

              return (
                <div key={i} className="cw-bill-item">
                  <div className="cw-bill-number">
                    {bill.type?.toUpperCase()} {bill.number}
                  </div>
                  <div className="cw-bill-content">
                    <span className="cw-bill-title">{bill.title}</span>
                    <div className="cw-bill-meta">
                      <span className="cw-bill-status" style={{ color: statusColor }}>
                        ● {status}
                      </span>
                      <span className="cw-bill-date">
                        Updated: {bill.updateDate?.slice(0, 10)}
                      </span>
                      {bill.sponsors?.[0] && (
                        <span className="cw-bill-sponsor">
                          Sponsor: {bill.sponsors[0].fullName}
                        </span>
                      )}
                    </div>
                  </div>
                  {bill.congress && (
                    <a
                      href={`https://www.congress.gov/bill/${bill.congress}th-congress/${bill.type?.toLowerCase()}-bill/${bill.number}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cw-bill-link"
                      onClick={e => e.stopPropagation()}
                    >
                      View →
                    </a>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
