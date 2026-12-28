import {
  ArrowLeft,
  FileText,
  Info,
  MessageSquareText,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { RiskBadge } from '../components/clients/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';
import {
  buildProductSafetyPreview,
  getInstitutionById,
  getProductById,
} from '../data/mockPartners';

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const product = getProductById(productId);
  const institution = product ? getInstitutionById(product.institutionId) : undefined;

  if (!product || !institution) {
    return (
      <div className="partners-page">
        <div className="state-panel">
          <h2 className="state-panel__title">Product not found</h2>
          <p className="state-panel__desc">
            The requested synthetic product ID does not exist in the demo catalogue.
          </p>
          <Link to="/partners?tab=products" className="btn btn--primary">
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            <span>Back to Product Catalogue</span>
          </Link>
        </div>
      </div>
    );
  }

  const safetyChecks = buildProductSafetyPreview(product);

  const handleAskAi = () => {
    navigate(`/assistant?productId=${encodeURIComponent(product.id)}`);
  };

  return (
    <div className="partners-page">
      <div className="detail-breadcrumb">
        <Link to={`/partners/${institution.id}`} className="card__action-link">
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          <span>Back to {institution.name.replace(' (Fictional)', '')}</span>
        </Link>
      </div>

      {/* Product Header */}
      <section className="card client-hero-card" aria-label="Product summary">
        <div style={{ minWidth: 0 }}>
          <div className="client-hero-card__name-row">
            <h2 className="client-hero-card__name">{product.name}</h2>
            <StatusBadge variant="neutral" label="Synthetic Demo Terms" />
          </div>
          <p className="client-hero-card__meta tabular-nums">
            {product.id.toUpperCase()} · {product.category} ·{' '}
            <Link to={`/partners/${institution.id}`} className="inline-link">
              {institution.name}
            </Link>{' '}
            · Updated {product.lastUpdatedLabel}
          </p>
        </div>

        <Button
          variant="primary"
          icon={<MessageSquareText size={15} strokeWidth={2} aria-hidden="true" />}
          onClick={handleAskAi}
        >
          Ask AI about this product
        </Button>
      </section>

      <p className="product-overview-text">{product.shortDescription}</p>

      {/* Category-Specific Details */}
      {product.mutualFundDetails && (
        <section className="card detail-card" aria-labelledby="mf-specifics-heading">
          <div className="detail-card__header">
            <h3 id="mf-specifics-heading" className="card__title">
              Mutual Fund Details (Illustrative)
            </h3>
            <RiskBadge profile={product.mutualFundDetails.illustrativeRiskBand} />
          </div>
          <dl className="info-dl">
            <div className="info-dl__row">
              <dt>Investment Objective</dt>
              <dd>{product.mutualFundDetails.investmentObjective}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Investment Horizon</dt>
              <dd>{product.mutualFundDetails.investmentHorizon}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Illustrative Risk Classification</dt>
              <dd>
                <RiskBadge profile={product.mutualFundDetails.illustrativeRiskBand} />
              </dd>
            </div>
            <div className="info-dl__row">
              <dt>Minimum Investment</dt>
              <dd>{product.mutualFundDetails.minimumInvestmentLabel}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Lock-in Period</dt>
              <dd>{product.mutualFundDetails.lockInPeriod}</dd>
            </div>
          </dl>
          <p className="product-disclaimer">
            <Info size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>{product.mutualFundDetails.marketLinkedDisclaimer}</span>
          </p>
        </section>
      )}

      {product.insuranceDetails && (
        <section className="card detail-card" aria-labelledby="ins-specifics-heading">
          <div className="detail-card__header">
            <h3 id="ins-specifics-heading" className="card__title">
              Insurance Details (Illustrative)
            </h3>
            <StatusBadge variant="neutral" label="Protection Policy" />
          </div>
          <dl className="info-dl">
            <div className="info-dl__row">
              <dt>Coverage Type</dt>
              <dd>{product.insuranceDetails.coverageType}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Eligibility Age</dt>
              <dd>{product.insuranceDetails.eligibilityAge}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Policy Term</dt>
              <dd>{product.insuranceDetails.policyTerm}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Premium Information</dt>
              <dd>{product.insuranceDetails.premiumInformation}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Waiting Periods</dt>
              <dd>{product.insuranceDetails.waitingPeriods}</dd>
            </div>
          </dl>
          <div className="product-sublist">
            <h4 className="product-sublist__title">Key Exclusions (Illustrative)</h4>
            <ul className="bullet-list">
              {product.insuranceDetails.exclusions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {product.retirementDetails && (
        <section className="card detail-card" aria-labelledby="ret-specifics-heading">
          <div className="detail-card__header">
            <h3 id="ret-specifics-heading" className="card__title">
              Retirement Product Details (Illustrative)
            </h3>
            <RiskBadge profile={product.retirementDetails.illustrativeRiskBand} />
          </div>
          <dl className="info-dl">
            <div className="info-dl__row">
              <dt>Phase Type</dt>
              <dd>{product.retirementDetails.phaseType}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Investment Horizon</dt>
              <dd>{product.retirementDetails.investmentHorizon}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Illustrative Risk Classification</dt>
              <dd>
                <RiskBadge profile={product.retirementDetails.illustrativeRiskBand} />
              </dd>
            </div>
            <div className="info-dl__row">
              <dt>Withdrawal Note</dt>
              <dd>{product.retirementDetails.withdrawalNote}</dd>
            </div>
          </dl>
          <p className="product-disclaimer">
            <Info size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>{product.retirementDetails.marketLinkedDisclaimer}</span>
          </p>
        </section>
      )}

      {/* Common Product Details Grid */}
      <div className="detail-section-grid">
        <section className="card detail-card">
          <h3 className="card__title">Key Benefits</h3>
          <ul className="bullet-list">
            {product.keyBenefits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h3 className="card__title" style={{ marginTop: 20 }}>
            Eligibility Conditions
          </h3>
          <ul className="bullet-list">
            {product.eligibilityConditions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="card detail-card">
          <h3 className="card__title">Important Risks</h3>
          <ul className="bullet-list">
            {product.importantRisks.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h3 className="card__title" style={{ marginTop: 20 }}>
            Restrictions &amp; Charges Note
          </h3>
          <ul className="bullet-list">
            {product.restrictions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="charges-note">{product.chargesSummary}</p>
        </section>
      </div>

      {/* Synthetic Reference Documents */}
      <section className="card detail-card" aria-labelledby="prod-docs-heading">
        <div className="detail-card__header">
          <div>
            <h3 id="prod-docs-heading" className="card__title">
              Reference Documents (Synthetic Metadata)
            </h3>
            <p className="card__subtitle">
              No live PDF links or RAG retrieval yet — awaiting backend document indexing.
            </p>
          </div>
        </div>
        <ul className="doc-meta-list">
          {product.referenceDocuments.map((doc) => (
            <li key={doc.id} className="doc-meta-row">
              <span className="icon-box icon-box--sm icon-box--navy" aria-hidden="true">
                <FileText size={15} strokeWidth={1.85} />
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <p className="doc-meta-row__title">{doc.title}</p>
                <p className="doc-meta-row__sub">
                  {doc.documentType} · {doc.versionLabel} · Updated {doc.updatedDateLabel}{' '}
                  · {doc.sourceType}
                </p>
              </div>
              <StatusBadge variant="neutral" label={doc.availabilityStatus} />
            </li>
          ))}
        </ul>
      </section>

      {/* Mock Safety Firewall Check Preview */}
      <section className="card detail-card" aria-labelledby="prod-safety-heading">
        <div className="detail-card__header">
          <div>
            <h3 id="prod-safety-heading" className="card__title">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
                <span>Future Safety Firewall Checks (Mock Preview)</span>
              </span>
            </h3>
            <p className="card__subtitle">
              Demonstrates checks planned for backend enforcement. Frontend previews do not
              provide compliance or authorization verification.
            </p>
          </div>
        </div>

        <div className="safety-checks-grid">
          {safetyChecks.map((check) => {
            const variant =
              check.status === 'Block (Mock)'
                ? 'blocked'
                : check.status === 'Review (Mock)'
                  ? 'needs_review'
                  : 'verified';
            return (
              <div key={check.id} className="safety-check-tile">
                <div className="safety-check-tile__top">
                  <span className="safety-check-tile__label">{check.label}</span>
                  <StatusBadge variant={variant} label={check.status} />
                </div>
                <p className="safety-check-tile__desc">{check.explanation}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
