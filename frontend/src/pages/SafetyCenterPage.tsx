import { ArrowRight, Info, Search, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '../components/Button';
import { SafetyPassportModal } from '../components/safety/SafetyPassportModal';
import { EmptyState, ErrorState } from '../components/StateViews';
import { StatusBadge } from '../components/StatusBadge';
import { useSafetyRecords } from '../hooks/useSafetyRecords';
import {
  computeConcernBreakdown,
  computeSafetyMetrics,
} from '../services/safetyService';
import type { SafetyStatus } from '../types/domain';
import type { SafetyRecordOrigin, SafetySourceModule } from '../types/safety';

type SortOrder = 'newest' | 'oldest';
type DateWindow = 'all' | 'today' | '7d';

export function SafetyCenterPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { records, status, error, getRecordByPassportId, reloadRecords } =
    useSafetyRecords();

  const [query, setQuery] = useState('');
  const [decisionFilter, setDecisionFilter] = useState<SafetyStatus | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<SafetySourceModule | 'all'>('all');
  const [concernFilter, setConcernFilter] = useState<string>('all');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateWindow>('all');
  const [originFilter, setOriginFilter] = useState<SafetyRecordOrigin | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [selectedPassportId, setSelectedPassportId] = useState<string | null>(null);

  useEffect(() => {
    const paramId = searchParams.get('passportId');
    if (paramId) {
      queueMicrotask(() => setSelectedPassportId(paramId));
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const metrics = useMemo(() => computeSafetyMetrics(records), [records]);
  const concernsBreakdown = useMemo(
    () => computeConcernBreakdown(records),
    [records],
  );

  const uniqueClients = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of records) {
      if (r.clientSnapshot) {
        map.set(r.clientSnapshot.id, r.clientSnapshot.name);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [records]);

  const chartData = [
    { name: 'Allow (Mock)', count: metrics.allowCount, color: '#0D9488' },
    { name: 'Review (Mock)', count: metrics.reviewCount, color: '#F4A340' },
    { name: 'Block (Mock)', count: metrics.blockCount, color: '#DC3545' },
  ];

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).getTime();
    const sevenDaysAgo = startOfToday - 7 * 86_400_000;

    const list = records.filter((rec) => {
      if (decisionFilter !== 'all' && rec.decision !== decisionFilter) return false;
      if (sourceFilter !== 'all' && rec.sourceModule !== sourceFilter) return false;
      if (originFilter !== 'all' && rec.origin !== originFilter) return false;
      if (clientFilter !== 'all') {
        if (clientFilter === 'general' && rec.clientSnapshot !== null) return false;
        if (clientFilter !== 'general' && rec.clientSnapshot?.id !== clientFilter) {
          return false;
        }
      }
      if (concernFilter !== 'all') {
        const matchesConcern =
          rec.primaryConcern === concernFilter ||
          rec.concerns.some((c) => c.category === concernFilter);
        if (!matchesConcern) return false;
      }
      if (dateFilter !== 'all') {
        const ts = new Date(rec.assessedAtIso).getTime();
        if (Number.isNaN(ts)) return false;
        if (dateFilter === 'today' && ts < startOfToday) return false;
        if (dateFilter === '7d' && ts < sevenDaysAgo) return false;
      }
      if (!q) return true;
      return (
        rec.passportId.toLowerCase().includes(q) ||
        rec.reasoning.toLowerCase().includes(q) ||
        rec.originalInput.toLowerCase().includes(q) ||
        (rec.clientSnapshot?.name.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      const diff =
        new Date(b.assessedAtIso).getTime() - new Date(a.assessedAtIso).getTime();
      return sortOrder === 'newest' ? diff : -diff;
    });
  }, [
    records,
    query,
    decisionFilter,
    sourceFilter,
    originFilter,
    clientFilter,
    concernFilter,
    dateFilter,
    sortOrder,
  ]);

  const hasFilters =
    query.trim() !== '' ||
    decisionFilter !== 'all' ||
    sourceFilter !== 'all' ||
    originFilter !== 'all' ||
    clientFilter !== 'all' ||
    concernFilter !== 'all' ||
    dateFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setDecisionFilter('all');
    setSourceFilter('all');
    setOriginFilter('all');
    setClientFilter('all');
    setConcernFilter('all');
    setDateFilter('all');
  };

  const selectedRecord = getRecordByPassportId(selectedPassportId ?? undefined);
  const maxConcernCount = concernsBreakdown[0]?.count ?? 1;

  return (
    <div className="safety-page">
      <div className="page-intro">
        <div>
          <h2 className="page-intro__title">Financial Safety Center</h2>
          <p className="page-intro__subtitle">
            Read-only Decision Passport history and mock firewall metrics across AI
            Assistant and Follow-up drafts.
          </p>
        </div>
        <StatusBadge variant="neutral" label="Mock Verification Only" />
      </div>

      {/* Explicit Semantics & Limitations Notice */}
      <div className="demo-disclaimer-bar" role="note">
        <Info
          size={16}
          strokeWidth={1.85}
          color="var(--color-navy)"
          style={{ flexShrink: 0 }}
          aria-hidden="true"
        />
        <span>
          <strong>Mock checks only:</strong> Counts reflect implemented frontend demo
          checks ({metrics.sessionCount} current session · {metrics.seedCount} sample
          seeds). Allow (Mock) does not represent regulatory approval, suitability
          accuracy, or compliance rate. History is in-memory and resets on refresh.
        </span>
      </div>

      {/* Dynamic Summary Metrics */}
      <div className="fu-metrics-row" role="list" aria-label="Safety decision counts">
        <div className="card fu-metric-card" role="listitem">
          <span className="metric-card__label">Total assessments</span>
          <span className="fu-metric-value tabular-nums">{metrics.total}</span>
        </div>
        <div className="card fu-metric-card" role="listitem">
          <span className="metric-card__label">Allow (Mock)</span>
          <span className="fu-metric-value fu-metric-value--teal tabular-nums">
            {metrics.allowCount}
          </span>
        </div>
        <div className="card fu-metric-card" role="listitem">
          <span className="metric-card__label">Review (Mock)</span>
          <span className="fu-metric-value fu-metric-value--amber tabular-nums">
            {metrics.reviewCount}
          </span>
        </div>
        <div className="card fu-metric-card" role="listitem">
          <span className="metric-card__label">Block (Mock)</span>
          <span className="fu-metric-value fu-metric-value--danger tabular-nums">
            {metrics.blockCount}
          </span>
        </div>
      </div>

      {status === 'loading' && (
        <div className="card directory-loading" aria-busy="true">
          <div className="skeleton-block" style={{ height: 180 }} />
          <div className="skeleton-block" style={{ height: 120 }} />
        </div>
      )}

      {status === 'error' && (
        <ErrorState
          message={error ?? 'Could not load synthetic safety history.'}
          onRetry={reloadRecords}
        />
      )}

      {status !== 'loading' && status !== 'error' && (
        <>
          {/* Decision Distribution Chart + Concerns Breakdown */}
          <div className="dashboard-focus-grid">
            <section className="card detail-card" aria-labelledby="safety-chart-heading">
              <div className="detail-card__header">
                <div>
                  <h3 id="safety-chart-heading" className="card__title">
                    Decision Distribution (Mock)
                  </h3>
                  <p className="card__subtitle">
                    Derived dynamically from shared in-memory safety records.
                  </p>
                </div>
              </div>

              {metrics.total === 0 ? (
                <p className="empty-inline-note">
                  No completed assessments yet. Send a message in AI Assistant or check a
                  follow-up draft to populate counts.
                </p>
              ) : (
                <div className="chart-canvas-wrap" style={{ height: 220 }}>
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
                    <BarChart
                      data={chartData}
                      margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke="#E2E8F0"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748B', fontSize: 12 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748B', fontSize: 12 }}
                      />
                      <Tooltip
                        cursor={{ fill: '#F1F5F9' }}
                        contentStyle={{
                          backgroundColor: '#14234B',
                          border: 'none',
                          borderRadius: 8,
                          color: '#FFFFFF',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            <section className="card detail-card" aria-labelledby="safety-concerns-heading">
              <div className="detail-card__header">
                <div>
                  <h3 id="safety-concerns-heading" className="card__title">
                    Detected Safety Concerns
                  </h3>
                  <p className="card__subtitle">
                    Flagged or blocked items returned by the shared mock checks.
                  </p>
                </div>
              </div>

              {concernsBreakdown.length === 0 ? (
                <p className="empty-inline-note">
                  No flagged or blocked safety concerns recorded in this history.
                </p>
              ) : (
                <div className="allocation-legend">
                  {concernsBreakdown.map((entry) => {
                    const widthPct = Math.round((entry.count / maxConcernCount) * 100);
                    return (
                      <div key={entry.category} className="allocation-row">
                        <div className="allocation-row__top">
                          <span className="allocation-row__name">{entry.category}</span>
                          <span className="allocation-row__amount tabular-nums">
                            {entry.count}
                          </span>
                        </div>
                        <div className="allocation-row__track" aria-hidden="true">
                          <div
                            className="allocation-row__fill"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: '#2855D9',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Search & Filters */}
          <section className="card directory-toolbar" aria-label="Filter Decision Passports">
            <div className="search-input-wrap">
              <Search
                size={16}
                strokeWidth={1.85}
                className="search-input-wrap__icon"
                aria-hidden="true"
              />
              <label htmlFor="safety-search" className="sr-only">
                Search by passport ID, summary, or client name
              </label>
              <input
                id="safety-search"
                type="search"
                className="form-input search-input-wrap__input"
                placeholder="Search Passport ID, summary, or client…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="directory-toolbar__controls">
              <select
                aria-label="Filter by safety decision"
                className="form-input toolbar-select"
                value={decisionFilter}
                onChange={(e) => setDecisionFilter(e.target.value as SafetyStatus | 'all')}
              >
                <option value="all">All decisions</option>
                <option value="verified">Allow (Mock)</option>
                <option value="needs_review">Review (Mock)</option>
                <option value="blocked">Block (Mock)</option>
              </select>

              <select
                aria-label="Filter by source module"
                className="form-input toolbar-select"
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as SafetySourceModule | 'all')
                }
              >
                <option value="all">All sources</option>
                <option value="AI Assistant">AI Assistant</option>
                <option value="Follow-up Draft">Follow-up Draft</option>
              </select>

              <select
                aria-label="Filter by concern"
                className="form-input toolbar-select"
                value={concernFilter}
                onChange={(e) => setConcernFilter(e.target.value)}
              >
                <option value="all">All concerns</option>
                {concernsBreakdown.map((c) => (
                  <option key={c.category} value={c.category}>
                    {c.category}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by client"
                className="form-input toolbar-select"
                value={clientFilter}
                onChange={(e) => setClientFilter(e.target.value)}
              >
                <option value="all">All clients</option>
                <option value="general">General (no client)</option>
                {uniqueClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by date window"
                className="form-input toolbar-select"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as DateWindow)}
              >
                <option value="all">All dates</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 days</option>
              </select>

              <select
                aria-label="Filter by record origin"
                className="form-input toolbar-select"
                value={originFilter}
                onChange={(e) =>
                  setOriginFilter(e.target.value as SafetyRecordOrigin | 'all')
                }
              >
                <option value="all">Seed + Session</option>
                <option value="session">Current session only</option>
                <option value="demo_seed">Sample seeds only</option>
              </select>

              <select
                aria-label="Sort passport history"
                className="form-input toolbar-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>

              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear
                </Button>
              )}
            </div>
          </section>

          {/* Decision Passport History Table / Mobile Cards */}
          {filteredRecords.length === 0 ? (
            <EmptyState
              title="No matching Decision Passports"
              description={
                hasFilters
                  ? 'Try clearing your filters or search query to see all assessment records.'
                  : 'Complete a conversation in AI Assistant or check a follow-up draft to record a mock Decision Passport.'
              }
              actionLabel={hasFilters ? 'Clear filters' : undefined}
              onAction={hasFilters ? clearFilters : undefined}
            />
          ) : (
            <section className="card directory-card" aria-label="Decision Passport history">
              <div className="directory-card__meta">
                <span className="tabular-nums">
                  Showing {filteredRecords.length} of {records.length} read-only passports
                </span>
                <span>In-memory demonstration history</span>
              </div>

              <div className="directory-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Passport ID</th>
                      <th>Assessment Summary</th>
                      <th>Source</th>
                      <th>Client</th>
                      <th>Product</th>
                      <th>Decision</th>
                      <th>Primary Concern</th>
                      <th>Date</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((rec) => (
                      <tr key={rec.id}>
                        <td className="tabular-nums">
                          <p className="data-table__primary">{rec.passportId}</p>
                          <span className="origin-tag">
                            {rec.origin === 'demo_seed' ? 'Seed' : 'Session'}
                          </span>
                        </td>
                        <td style={{ maxWidth: 260 }}>
                          <p className="passport-table-summary">{rec.reasoning}</p>
                        </td>
                        <td>{rec.sourceModule}</td>
                        <td>{rec.clientSnapshot?.name ?? 'General'}</td>
                        <td className="data-table__muted">
                          {rec.productSnapshot?.name.split(' ').slice(0, 3).join(' ') ?? '—'}
                        </td>
                        <td>
                          <StatusBadge
                            variant={rec.decision}
                            label={rec.decisionLabel}
                            showIcon
                          />
                        </td>
                        <td className="data-table__muted">{rec.primaryConcern}</td>
                        <td className="tabular-nums data-table__muted">
                          {rec.assessedAtLabel}
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            className="card__action-link"
                            style={{ border: 'none', background: 'transparent' }}
                            onClick={() => setSelectedPassportId(rec.passportId)}
                            aria-label={`View passport ${rec.passportId}`}
                          >
                            <span>View</span>
                            <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="directory-mobile-list">
                {filteredRecords.map((rec) => (
                  <li key={rec.id} className="directory-mobile-card">
                    <div className="directory-mobile-card__top">
                      <div>
                        <p className="directory-client-name tabular-nums">
                          {rec.passportId} · {rec.sourceModule}
                        </p>
                        <p className="directory-mobile-id">
                          {rec.clientSnapshot?.name ?? 'General mode'} · {rec.assessedAtLabel}
                        </p>
                      </div>
                      <StatusBadge variant={rec.decision} label={rec.decisionLabel} />
                    </div>
                    <p className="passport-table-summary">{rec.reasoning}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="directory-mobile-cta"
                      icon={<ShieldCheck size={14} strokeWidth={2} aria-hidden="true" />}
                      onClick={() => setSelectedPassportId(rec.passportId)}
                    >
                      View Passport
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {selectedRecord && (
        <SafetyPassportModal
          record={selectedRecord}
          onClose={() => setSelectedPassportId(null)}
        />
      )}
    </div>
  );
}
