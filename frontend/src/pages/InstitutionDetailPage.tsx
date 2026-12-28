import { ArrowLeft, ArrowRight, FileText, Info } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { RiskBadge } from '../components/clients/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';
import {
  getDocumentsForInstitution,
  getInstitutionById,
  getProductRiskBand,
  getProductsByInstitution,
} from '../data/mockPartners';

export function InstitutionDetailPage() {
  const { institutionId } = useParams<{ institutionId: string }>();
  const institution = getInstitutionById(institutionId);

  if (!institution) {
    return (
      <div className="partners-page">
        <div className="state-panel">
          <h2 className="state-panel__title">Institution not found</h2>
          <p className="state-panel__desc">
            The requested fictional institution ID does not exist in this demo workspace.
          </p>
          <Link to="/partners" className="btn btn--primary">
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            <span>Back to Partners &amp; Products</span>
          </Link>
        </div>
      </div>
    );
  }

  const products = getProductsByInstitution(institution.id);
  const documents = getDocumentsForInstitution(institution.id);

  return (
    <div className="partners-page">
      <div className="detail-breadcrumb">
        <Link to="/partners" className="card__action-link">
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          <span>Back to Partners &amp; Products</span>
        </Link>
      </div>

      {/* Institution Hero */}
      <section className="card client-hero-card" aria-label="Institution overview">
        <div className="client-hero-card__identity">
          <Avatar initials={institution.initials} size="lg" />
          <div style={{ minWidth: 0 }}>
            <div className="client-hero-card__name-row">
              <h2 className="client-hero-card__name">{institution.name}</h2>
              <StatusBadge variant="neutral" label={institution.associationStatus} />
            </div>
            <p className="client-hero-card__meta">
              {institution.category} · Updated {institution.lastUpdatedLabel}
            </p>
          </div>
        </div>

        <div className="inst-card__services">
          {institution.serviceCategories.map((svc) => (
            <span key={svc} className="service-tag">
              {svc}
            </span>
          ))}
        </div>
      </section>

      <div className="demo-disclaimer-bar" role="note">
        <Info
          size={15}
          strokeWidth={1.85}
          color="var(--color-navy)"
          style={{ flexShrink: 0 }}
          aria-hidden="true"
        />
        <span>{institution.notes}</span>
      </div>

      {/* Products */}
      <section className="card detail-card" aria-labelledby="inst-products-heading">
        <div className="detail-card__header">
          <div>
            <h3 id="inst-products-heading" className="card__title">
              Available Products ({products.length})
            </h3>
            <p className="card__subtitle">{institution.description}</p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Market Risk</th>
                <th>Updated</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => {
                const riskBand = getProductRiskBand(prod);
                return (
                  <tr key={prod.id}>
                    <td>
                      <p className="data-table__primary">{prod.name}</p>
                      <p className="data-table__muted tabular-nums">
                        {prod.id.toUpperCase()}
                      </p>
                    </td>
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
                        aria-label={`View product ${prod.name}`}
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
      </section>

      {/* Associated Reference Document Metadata */}
      <section className="card detail-card" aria-labelledby="inst-docs-heading">
        <div className="detail-card__header">
          <div>
            <h3 id="inst-docs-heading" className="card__title">
              Associated Reference Document Metadata ({documents.length})
            </h3>
            <p className="card__subtitle">
              Synthetic metadata placeholders only — live document retrieval awaits RAG
              integration.
            </p>
          </div>
        </div>

        <ul className="doc-meta-list">
          {documents.map((doc) => {
            const product = products.find((p) => p.id === doc.productId);
            return (
              <li key={doc.id} className="doc-meta-row">
                <span className="icon-box icon-box--sm icon-box--navy" aria-hidden="true">
                  <FileText size={15} strokeWidth={1.85} />
                </span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p className="doc-meta-row__title">{doc.title}</p>
                  <p className="doc-meta-row__sub">
                    {doc.documentType} · {product?.name ?? doc.productId} ·{' '}
                    {doc.versionLabel} · {doc.updatedDateLabel}
                  </p>
                </div>
                <StatusBadge variant="neutral" label={doc.availabilityStatus} />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
