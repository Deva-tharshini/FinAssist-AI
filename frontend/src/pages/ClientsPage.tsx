import {
  ArrowRight,
  CheckCircle2,
  Plus,
  Search,
  UserPlus,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { ClientFormModal } from '../components/clients/ClientFormModal';
import { RiskBadge } from '../components/clients/RiskBadge';
import { EmptyState, ErrorState } from '../components/StateViews';
import { getClientPortfolioValue } from '../data/mockClients';
import { useClients } from '../hooks/useClients';
import type { ClientFormInput, RiskProfile } from '../types/clients';
import { formatINR } from '../utils/formatters';

type SortOption = 'review_asc' | 'name_asc' | 'portfolio_desc' | 'portfolio_asc';

export function ClientsPage() {
  const { clients, status, error, addClient, reloadClients } = useClients();
  const [searchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskProfile | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('review_asc');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('action') === 'search') {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matches = clients.filter((client) => {
      if (riskFilter !== 'All' && client.riskProfile !== riskFilter) return false;
      if (!q) return true;
      return (
        client.name.toLowerCase().includes(q) ||
        client.id.toLowerCase().includes(q) ||
        client.occupation.toLowerCase().includes(q) ||
        client.preferredLanguage.toLowerCase().includes(q)
      );
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'name_asc') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'portfolio_desc') {
        return getClientPortfolioValue(b) - getClientPortfolioValue(a);
      }
      if (sortBy === 'portfolio_asc') {
        return getClientPortfolioValue(a) - getClientPortfolioValue(b);
      }
      return a.nextReviewDateIso.localeCompare(b.nextReviewDateIso);
    });
  }, [clients, query, riskFilter, sortBy]);

  const handleAddClient = (input: ClientFormInput) => {
    const created = addClient(input);
    setIsAddModalOpen(false);
    setFeedback(
      `Added ${created.name} (${created.id.toUpperCase()}) to this in-memory session. Changes are not permanently saved to a backend.`,
    );
  };

  const hasActiveFilters = query.trim() !== '' || riskFilter !== 'All';

  return (
    <div className="clients-page">
      <div className="page-intro">
        <div>
          <h2 className="page-intro__title">Client Directory</h2>
          <p className="page-intro__subtitle">
            Synthetic client profiles powering portfolio context across Dashboard and AI
            Assistant.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus size={16} strokeWidth={2} aria-hidden="true" />}
          onClick={() => {
            setFeedback(null);
            setIsAddModalOpen(true);
          }}
        >
          Add client
        </Button>
      </div>

      {feedback && (
        <p className="form-feedback form-feedback--success" role="status">
          <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
          <span>{feedback}</span>
        </p>
      )}

      {/* Search, Filter & Sort Toolbar */}
      <section className="card directory-toolbar" aria-label="Search and filter clients">
        <div className="search-input-wrap">
          <Search
            size={16}
            strokeWidth={1.85}
            className="search-input-wrap__icon"
            aria-hidden="true"
          />
          <label htmlFor="client-search" className="sr-only">
            Search clients by name, ID, occupation, or language
          </label>
          <input
            ref={searchInputRef}
            id="client-search"
            type="search"
            className="form-input search-input-wrap__input"
            placeholder="Search by name, ID, or language…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="directory-toolbar__controls">
          <label className="toolbar-select-field" htmlFor="risk-filter">
            <span className="toolbar-select-field__label">Risk</span>
            <select
              id="risk-filter"
              className="form-input toolbar-select"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as RiskProfile | 'All')}
            >
              <option value="All">All profiles</option>
              <option value="Conservative">Conservative</option>
              <option value="Moderate">Moderate</option>
              <option value="Aggressive">Aggressive</option>
              <option value="Not assessed">Not assessed</option>
            </select>
          </label>

          <label className="toolbar-select-field" htmlFor="client-sort">
            <span className="toolbar-select-field__label">Sort</span>
            <select
              id="client-sort"
              className="form-input toolbar-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="review_asc">Next review (Soonest)</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="portfolio_desc">Portfolio (High–Low)</option>
              <option value="portfolio_asc">Portfolio (Low–High)</option>
            </select>
          </label>
        </div>
      </section>

      {/* States */}
      {status === 'loading' && (
        <div className="card directory-loading" aria-busy="true">
          <span className="sr-only">Loading synthetic client directory...</span>
          <div className="skeleton-block" style={{ height: 42 }} />
          <div className="skeleton-block" style={{ height: 52 }} />
          <div className="skeleton-block" style={{ height: 52 }} />
          <div className="skeleton-block" style={{ height: 52 }} />
        </div>
      )}

      {status === 'error' && (
        <ErrorState
          message={error ?? 'Could not load synthetic client directory.'}
          onRetry={reloadClients}
        />
      )}

      {status === 'success' && clients.length === 0 && (
        <EmptyState
          title="No clients in this workspace"
          description="Add a synthetic client profile to provide context to the Dashboard and AI Assistant."
          actionLabel="Add first client"
          onAction={() => setIsAddModalOpen(true)}
        />
      )}

      {status === 'success' && clients.length > 0 && filteredClients.length === 0 && (
        <div className="state-panel" role="status">
          <span className="icon-box icon-box--navy" aria-hidden="true">
            <UserPlus size={20} strokeWidth={1.85} />
          </span>
          <h3 className="state-panel__title">No matching clients found</h3>
          <p className="state-panel__desc">
            Try clearing your search or changing the risk-profile filter.
          </p>
          {hasActiveFilters && (
            <Button
              variant="secondary"
              onClick={() => {
                setQuery('');
                setRiskFilter('All');
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      )}

      {status === 'success' && filteredClients.length > 0 && (
        <section className="card directory-card" aria-label="Synthetic clients list">
          <div className="directory-card__meta">
            <span className="tabular-nums">
              Showing {filteredClients.length} of {clients.length} synthetic clients
            </span>
            <span>In-memory demo state</span>
          </div>

          {/* Desktop Table */}
          <div className="directory-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Client ID</th>
                  <th>Risk Profile</th>
                  <th className="text-right">Total Portfolio</th>
                  <th>Language</th>
                  <th>Next Review</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => {
                  const totalValue = getClientPortfolioValue(client);
                  return (
                    <tr key={client.id}>
                      <td>
                        <div className="directory-client-cell">
                          <Avatar initials={client.initials} size="sm" />
                          <span className="directory-client-name">{client.name}</span>
                        </div>
                      </td>
                      <td className="tabular-nums data-table__muted">
                        {client.id.toUpperCase()}
                      </td>
                      <td>
                        <RiskBadge profile={client.riskProfile} />
                      </td>
                      <td className="text-right tabular-nums data-table__strong">
                        {formatINR(totalValue)}
                      </td>
                      <td>{client.preferredLanguage}</td>
                      <td className="tabular-nums">{client.nextReviewLabel}</td>
                      <td className="text-right">
                        <Link
                          to={`/clients/${client.id}`}
                          className="card__action-link"
                          aria-label={`View profile for ${client.name}`}
                        >
                          <span>View profile</span>
                          <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <ul className="directory-mobile-list">
            {filteredClients.map((client) => {
              const totalValue = getClientPortfolioValue(client);
              return (
                <li key={client.id} className="directory-mobile-card">
                  <div className="directory-mobile-card__top">
                    <div className="directory-client-cell">
                      <Avatar initials={client.initials} size="sm" />
                      <div>
                        <p className="directory-client-name">{client.name}</p>
                        <p className="directory-mobile-id tabular-nums">
                          {client.id.toUpperCase()} · {client.preferredLanguage}
                        </p>
                      </div>
                    </div>
                    <RiskBadge profile={client.riskProfile} />
                  </div>

                  <div className="directory-mobile-card__metrics tabular-nums">
                    <div>
                      <span className="directory-mobile-label">Portfolio</span>
                      <span className="directory-mobile-val">{formatINR(totalValue)}</span>
                    </div>
                    <div>
                      <span className="directory-mobile-label">Next review</span>
                      <span className="directory-mobile-val">{client.nextReviewLabel}</span>
                    </div>
                  </div>

                  <Link
                    to={`/clients/${client.id}`}
                    className="btn btn--secondary btn--sm directory-mobile-cta"
                  >
                    <span>View profile</span>
                    <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {isAddModalOpen && (
        <ClientFormModal
          mode="add"
          onSave={handleAddClient}
          onClose={() => setIsAddModalOpen(false)}
        />
      )}
    </div>
  );
}
