import { ArrowRight, Building2, PackageOpen, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { RiskBadge } from '../components/clients/RiskBadge';
import { EmptyState, ErrorState } from '../components/StateViews';
import { StatusBadge } from '../components/StatusBadge';
import {
  ALL_PRODUCT_CATEGORIES,
  getInstitutionById,
  getProductCountForInstitution,
  getProductRiskBand,
} from '../data/mockPartners';
import { mockPartnersService } from '../services/partnersService';
import type { AsyncStatus } from '../types/domain';
import type {
  FinancialProduct,
  PartnerInstitution,
  ProductCategory,
  ProductRiskBand,
} from '../types/partners';

type DirectoryTab = 'institutions' | 'products';

export function PartnersProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab: DirectoryTab =
    searchParams.get('tab') === 'products' ? 'products' : 'institutions';

  const [institutions, setInstitutions] = useState<PartnerInstitution[]>([]);
  const [products, setProducts] = useState<FinancialProduct[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  // Institution filters
  const [instQuery, setInstQuery] = useState('');
  const [instCategory, setInstCategory] = useState<string>('All');

  // Product filters
  const [prodQuery, setProdQuery] = useState('');
  const [prodInstitutionId, setProdInstitutionId] = useState<string>('All');
  const [prodCategory, setProdCategory] = useState<ProductCategory | 'All'>('All');
  const [prodRisk, setProdRisk] = useState<ProductRiskBand | 'All'>('All');

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      mockPartnersService.listInstitutions({ delayMs: 120, signal: controller.signal }),
      mockPartnersService.listProducts({ delayMs: 120, signal: controller.signal }),
    ])
      .then(([instList, prodList]) => {
        if (controller.signal.aborted) return;
        setInstitutions(instList);
        setProducts(prodList);
        setStatus(instList.length === 0 && prodList.length === 0 ? 'empty' : 'success');
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setStatus('error');
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load synthetic partners and products.',
        );
      });

    return () => controller.abort();
  }, [reloadToken]);

  const setTab = (tab: DirectoryTab) => {
    setSearchParams(tab === 'products' ? { tab: 'products' } : {});
  };

  const filteredInstitutions = useMemo(() => {
    const q = instQuery.trim().toLowerCase();
    return institutions.filter((inst) => {
      if (instCategory !== 'All' && inst.category !== instCategory) return false;
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.description.toLowerCase().includes(q) ||
        inst.serviceCategories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [institutions, instQuery, instCategory]);

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    return products.filter((prod) => {
      if (prodInstitutionId !== 'All' && prod.institutionId !== prodInstitutionId) {
        return false;
      }
      if (prodCategory !== 'All' && prod.category !== prodCategory) return false;
      if (prodRisk !== 'All') {
        const band = getProductRiskBand(prod);
        if (band !== prodRisk) return false;
      }
      if (!q) return true;
      const inst = getInstitutionById(prod.institutionId);
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.id.toLowerCase().includes(q) ||
        prod.shortDescription.toLowerCase().includes(q) ||
        (inst?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [products, prodQuery, prodInstitutionId, prodCategory, prodRisk]);

  const riskFilterDisabled =
    prodCategory === 'Life Insurance' || prodCategory === 'Health Insurance';

  return (
    <div className="partners-page">
      <div className="page-intro">
        <div>
          <h2 className="page-intro__title">Partners &amp; Products</h2>
          <p className="page-intro__subtitle">
            Fictional financial institutions, synthetic product catalogue, and reference
            document metadata for AI Assistant context.
          </p>
        </div>
        <StatusBadge variant="neutral" label="Fictional Demo Catalogue" />
      </div>

      {/* Section Tabs */}
      <div className="detail-tabs" role="tablist" aria-label="Partners and products views">
        <button
          id="tab-institutions"
          type="button"
          role="tab"
          aria-selected={activeTab === 'institutions'}
          aria-controls="panel-institutions"
          className={`detail-tab ${
            activeTab === 'institutions' ? 'detail-tab--active' : ''
          }`}
          onClick={() => setTab('institutions')}
        >
          Partner Institutions ({institutions.length || 3})
        </button>
        <button
          id="tab-products"
          type="button"
          role="tab"
          aria-selected={activeTab === 'products'}
          aria-controls="panel-products"
          className={`detail-tab ${activeTab === 'products' ? 'detail-tab--active' : ''}`}
          onClick={() => setTab('products')}
        >
          Product Catalogue ({products.length || 9})
        </button>
      </div>

      {status === 'loading' && (
        <div className="card directory-loading" aria-busy="true">
          <div className="skeleton-block" style={{ height: 48 }} />
          <div className="skeleton-block" style={{ height: 112 }} />
          <div className="skeleton-block" style={{ height: 112 }} />
        </div>
      )}

      {status === 'error' && (
        <ErrorState
          message={error ?? 'Unable to load synthetic catalogue.'}
          onRetry={() => {
            setStatus('loading');
            setReloadToken((n) => n + 1);
          }}
        />
      )}

      {status === 'empty' && (
        <EmptyState
          title="No partner records available"
          description="Synthetic partner institutions and products will appear here once loaded."
        />
      )}

      {/* Partner Institutions Tab */}
      {status === 'success' && activeTab === 'institutions' && (
        <div
          id="panel-institutions"
          role="tabpanel"
          aria-labelledby="tab-institutions"
          className="partners-stack"
        >
          <section
            className="card directory-toolbar"
            aria-label="Search and filter institutions"
          >
            <div className="search-input-wrap">
              <Search
                size={16}
                strokeWidth={1.85}
                className="search-input-wrap__icon"
                aria-hidden="true"
              />
              <label htmlFor="inst-search" className="sr-only">
                Search fictional institutions
              </label>
              <input
                id="inst-search"
                type="search"
                className="form-input search-input-wrap__input"
                placeholder="Search institutions or service categories…"
                value={instQuery}
                onChange={(e) => setInstQuery(e.target.value)}
              />
            </div>

            <label className="toolbar-select-field" htmlFor="inst-category-filter">
              <span className="toolbar-select-field__label">Category</span>
              <select
                id="inst-category-filter"
                className="form-input toolbar-select"
                value={instCategory}
                onChange={(e) => setInstCategory(e.target.value)}
              >
                <option value="All">All categories</option>
                <option value="Mutual Funds">Mutual Funds</option>
                <option value="Insurance">Insurance</option>
                <option value="Retirement">Retirement</option>
              </select>
            </label>
          </section>

          {filteredInstitutions.length === 0 ? (
            <div className="state-panel" role="status">
              <span className="icon-box icon-box--navy" aria-hidden="true">
                <Building2 size={20} strokeWidth={1.85} />
              </span>
              <h3 className="state-panel__title">No matching institutions</h3>
              <p className="state-panel__desc">
                Try clearing your search or choosing another category.
              </p>
            </div>
          ) : (
            <div className="institutions-grid">
              {filteredInstitutions.map((inst) => {
                const count = getProductCountForInstitution(inst.id);
                return (
                  <article key={inst.id} className="card inst-card">
                    <div className="inst-card__head">
                      <Avatar initials={inst.initials} size="md" />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <h3 className="inst-card__name">{inst.name}</h3>
                        <p className="inst-card__category">{inst.category}</p>
                      </div>
                      <StatusBadge variant="neutral" label="Demo Only" />
                    </div>

                    <p className="inst-card__desc">{inst.description}</p>

                    <div className="inst-card__services">
                      {inst.serviceCategories.map((svc) => (
                        <span key={svc} className="service-tag">
                          {svc}
                        </span>
                      ))}
                    </div>

                    <div className="inst-card__footer">
                      <span className="tabular-nums inst-card__count">
                        {count} synthetic product{count === 1 ? '' : 's'}
                      </span>
                      <Link
                        to={`/partners/${inst.id}`}
                        className="card__action-link"
                        aria-label={`View institution ${inst.name}`}
                      >
                        <span>View institution</span>
                        <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Product Catalogue Tab */}
      {status === 'success' && activeTab === 'products' && (
        <div
          id="panel-products"
          role="tabpanel"
          aria-labelledby="tab-products"
          className="partners-stack"
        >
          <section className="card directory-toolbar" aria-label="Filter product catalogue">
            <div className="search-input-wrap">
              <Search
                size={16}
                strokeWidth={1.85}
                className="search-input-wrap__icon"
                aria-hidden="true"
              />
              <label htmlFor="prod-search" className="sr-only">
                Search products
              </label>
              <input
                id="prod-search"
                type="search"
                className="form-input search-input-wrap__input"
                placeholder="Search products by name, ID, or institution…"
                value={prodQuery}
                onChange={(e) => setProdQuery(e.target.value)}
              />
            </div>

            <div className="directory-toolbar__controls">
              <label className="toolbar-select-field" htmlFor="prod-inst-filter">
                <span className="toolbar-select-field__label">Institution</span>
                <select
                  id="prod-inst-filter"
                  className="form-input toolbar-select"
                  value={prodInstitutionId}
                  onChange={(e) => setProdInstitutionId(e.target.value)}
                >
                  <option value="All">All institutions</option>
                  {institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.name.replace(' (Fictional)', '')}
                    </option>
                  ))}
                </select>
              </label>

              <label className="toolbar-select-field" htmlFor="prod-cat-filter">
                <span className="toolbar-select-field__label">Category</span>
                <select
                  id="prod-cat-filter"
                  className="form-input toolbar-select"
                  value={prodCategory}
                  onChange={(e) => {
                    const nextCat = e.target.value as ProductCategory | 'All';
                    setProdCategory(nextCat);
                    if (nextCat === 'Life Insurance' || nextCat === 'Health Insurance') {
                      setProdRisk('All');
                    }
                  }}
                >
                  <option value="All">All categories</option>
                  {ALL_PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label
                className="toolbar-select-field"
                htmlFor="prod-risk-filter"
                title={
                  riskFilterDisabled
                    ? 'Risk bands apply only to market-linked mutual funds and retirement products.'
                    : undefined
                }
              >
                <span className="toolbar-select-field__label">Risk</span>
                <select
                  id="prod-risk-filter"
                  className="form-input toolbar-select"
                  value={prodRisk}
                  disabled={riskFilterDisabled}
                  onChange={(e) => setProdRisk(e.target.value as ProductRiskBand | 'All')}
                >
                  <option value="All">
                    {riskFilterDisabled ? 'N/A (Insurance)' : 'All'}
                  </option>
                  {!riskFilterDisabled && (
                    <>
                      <option value="Conservative">Conservative</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Aggressive">Aggressive</option>
                    </>
                  )}
                </select>
              </label>
            </div>
          </section>

          {filteredProducts.length === 0 ? (
            <div className="state-panel" role="status">
              <span className="icon-box icon-box--navy" aria-hidden="true">
                <PackageOpen size={20} strokeWidth={1.85} />
              </span>
              <h3 className="state-panel__title">No matching products found</h3>
              <p className="state-panel__desc">
                Adjust your search or reset filters to inspect all synthetic products.
              </p>
            </div>
          ) : (
            <section className="card directory-card" aria-label="Synthetic product catalogue">
              <div className="directory-card__meta">
                <span className="tabular-nums">
                  Showing {filteredProducts.length} of {products.length} synthetic products
                </span>
                <span>Illustrative terms only — no live NAVs or premiums</span>
              </div>

              <div className="directory-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Institution</th>
                      <th>Category</th>
                      <th>Market Risk</th>
                      <th>Updated</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((prod) => {
                      const inst = getInstitutionById(prod.institutionId);
                      const riskBand = getProductRiskBand(prod);
                      return (
                        <tr key={prod.id}>
                          <td>
                            <p className="data-table__primary">{prod.name}</p>
                            <p className="data-table__muted tabular-nums">
                              {prod.id.toUpperCase()}
                            </p>
                          </td>
                          <td>{inst?.name.replace(' (Fictional)', '') ?? prod.institutionId}</td>
                          <td>{prod.category}</td>
                          <td>
                            {riskBand ? (
                              <RiskBadge profile={riskBand} />
                            ) : (
                              <span className="data-table__muted">N/A (Protection)</span>
                            )}
                          </td>
                          <td className="tabular-nums">{prod.lastUpdatedLabel}</td>
                          <td className="text-right">
                            <Link
                              to={`/products/${prod.id}`}
                              className="card__action-link"
                              aria-label={`View details for ${prod.name}`}
                            >
                              <span>View product</span>
                              <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <ul className="directory-mobile-list">
                {filteredProducts.map((prod) => {
                  const inst = getInstitutionById(prod.institutionId);
                  const riskBand = getProductRiskBand(prod);
                  return (
                    <li key={prod.id} className="directory-mobile-card">
                      <div className="directory-mobile-card__top">
                        <div>
                          <p className="directory-client-name">{prod.name}</p>
                          <p className="directory-mobile-id">
                            {inst?.name.replace(' (Fictional)', '')} · {prod.category}
                          </p>
                        </div>
                        {riskBand && <RiskBadge profile={riskBand} />}
                      </div>
                      <Link
                        to={`/products/${prod.id}`}
                        className="btn btn--secondary btn--sm directory-mobile-cta"
                      >
                        <span>View product</span>
                        <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
