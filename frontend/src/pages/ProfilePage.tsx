import { Building2, CheckCircle2, Info } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../hooks/useWorkspace';
import type { SupportedLanguage } from '../types/domain';

const AVAILABLE_LANGUAGES: SupportedLanguage[] = [
  'English',
  'Tamil',
  'Hindi',
  'Telugu',
  'Kannada',
];

export function ProfilePage() {
  const { agent, updateProfile } = useWorkspace();

  const [name, setName] = useState(agent.name);
  const [role, setRole] = useState(agent.role);
  const [organizationName, setOrganizationName] = useState(agent.organizationName);
  const [registrationDetails, setRegistrationDetails] = useState(
    agent.registrationDetails,
  );
  const [branch, setBranch] = useState(agent.branch);
  const [areasText, setAreasText] = useState(agent.areasOfService.join(', '));
  const [preferredCommLanguage, setPreferredCommLanguage] = useState<SupportedLanguage>(
    agent.preferredCommunicationLanguage,
  );
  const [languages, setLanguages] = useState<SupportedLanguage[]>(
    agent.supportedLanguages,
  );
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const normalizedAreas = areasText
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const isDirty =
    name.trim() !== agent.name ||
    role.trim() !== agent.role ||
    organizationName.trim() !== agent.organizationName ||
    registrationDetails.trim() !== agent.registrationDetails ||
    branch.trim() !== agent.branch ||
    normalizedAreas.join(',') !== agent.areasOfService.join(',') ||
    preferredCommLanguage !== agent.preferredCommunicationLanguage ||
    languages.join(',') !== agent.supportedLanguages.join(',');

  const toggleLanguage = (lang: SupportedLanguage) => {
    setSavedMessage(null);
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((item) => item !== lang) : [...prev, lang],
    );
  };

  const handleCancel = () => {
    setName(agent.name);
    setRole(agent.role);
    setOrganizationName(agent.organizationName);
    setRegistrationDetails(agent.registrationDetails);
    setBranch(agent.branch);
    setAreasText(agent.areasOfService.join(', '));
    setPreferredCommLanguage(agent.preferredCommunicationLanguage);
    setLanguages(agent.supportedLanguages);
    setError(null);
    setSavedMessage(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Agent name is required.');
      setSavedMessage(null);
      return;
    }
    if (!organizationName.trim()) {
      setError('Organization or agency name is required.');
      setSavedMessage(null);
      return;
    }
    if (languages.length === 0) {
      setError('Select at least one working language.');
      setSavedMessage(null);
      return;
    }

    setError(null);
    updateProfile({
      name: name.trim(),
      role: role.trim() || 'Financial Advisory Associate (Demo)',
      organizationName: organizationName.trim(),
      registrationDetails:
        registrationDetails.trim() || 'DEMO-UNSET (Illustrative only)',
      areasOfService:
        normalizedAreas.length > 0 ? normalizedAreas : agent.areasOfService,
      branch: branch.trim() || 'Chennai · South Region',
      preferredCommunicationLanguage: preferredCommLanguage,
      supportedLanguages: languages,
    });
    setSavedMessage('Demo professional profile saved locally in your browser.');
  };

  return (
    <div className="settings-page">
      <div className="page-intro">
        <div>
          <h2 className="page-intro__title">Agent Profile</h2>
          <p className="page-intro__subtitle">
            Manage fictional demonstration details for your professional agent profile.
          </p>
        </div>
        <StatusBadge variant="neutral" label="Local Demo Profile" />
      </div>

      <div className="card profile-summary-card">
        <Avatar initials={agent.initials} size="lg" label={agent.name} />
        <div className="profile-summary-card__meta">
          <p className="profile-summary-card__name">{agent.name}</p>
          <p className="profile-summary-card__role">
            {agent.role} · {agent.organizationName}
          </p>
          <p className="profile-summary-card__email">
            {agent.branch} · {agent.email}
          </p>
        </div>
      </div>

      <form className="card form-card" onSubmit={handleSubmit} noValidate>
        <div className="form-card__header">
          <h3 className="card__title">Professional Information (Synthetic)</h3>
          <p className="card__subtitle">
            Registration and agency fields are fictional placeholders for demonstration —
            no real regulatory licenses or partnerships are claimed.
          </p>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="profile-name" className="form-label">
              Agent name
            </label>
            <input
              id="profile-name"
              type="text"
              className="form-input"
              value={name}
              maxLength={60}
              onChange={(e) => {
                setName(e.target.value);
                setSavedMessage(null);
                setError(null);
              }}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-role" className="form-label">
              Professional role
            </label>
            <input
              id="profile-role"
              type="text"
              className="form-input"
              value={role}
              maxLength={70}
              onChange={(e) => {
                setRole(e.target.value);
                setSavedMessage(null);
              }}
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-org" className="form-label">
              Organization / agency name
            </label>
            <input
              id="profile-org"
              type="text"
              className="form-input"
              value={organizationName}
              maxLength={90}
              onChange={(e) => {
                setOrganizationName(e.target.value);
                setSavedMessage(null);
                setError(null);
              }}
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-reg" className="form-label">
              Registration / authorization details (illustrative)
            </label>
            <input
              id="profile-reg"
              type="text"
              className="form-input"
              value={registrationDetails}
              maxLength={90}
              onChange={(e) => {
                setRegistrationDetails(e.target.value);
                setSavedMessage(null);
              }}
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-branch" className="form-label">
              Region / branch label
            </label>
            <input
              id="profile-branch"
              type="text"
              className="form-input"
              value={branch}
              maxLength={80}
              onChange={(e) => {
                setBranch(e.target.value);
                setSavedMessage(null);
              }}
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-comm-lang" className="form-label">
              Preferred communication language
            </label>
            <select
              id="profile-comm-lang"
              className="form-input"
              value={preferredCommLanguage}
              onChange={(e) => {
                setPreferredCommLanguage(e.target.value as SupportedLanguage);
                setSavedMessage(null);
              }}
            >
              {AVAILABLE_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="profile-areas" className="form-label">
            Areas of service
          </label>
          <input
            id="profile-areas"
            type="text"
            className="form-input"
            value={areasText}
            maxLength={180}
            placeholder="Comma-separated focus areas"
            onChange={(e) => {
              setAreasText(e.target.value);
              setSavedMessage(null);
            }}
          />
          <span className="field-hint">Separate areas of service with commas.</span>
        </div>

        <div className="form-field">
          <span className="form-label">Working languages</span>
          <div className="chip-group" role="group" aria-label="Working languages">
            {AVAILABLE_LANGUAGES.map((lang) => {
              const selected = languages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  className={`choice-chip ${selected ? 'choice-chip--active' : ''}`}
                  aria-pressed={selected}
                  onClick={() => toggleLanguage(lang)}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="form-feedback form-feedback--error" role="alert">
            {error}
          </p>
        )}

        {savedMessage && (
          <p className="form-feedback form-feedback--success" role="status">
            <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
            <span>{savedMessage}</span>
          </p>
        )}

        <div className="form-actions">
          <Button variant="secondary" onClick={handleCancel} disabled={!isDirty}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!isDirty}>
            Save changes
          </Button>
        </div>
      </form>

      {/* Reusable structure prepared for future Partners & Products module */}
      <section className="card form-card" aria-labelledby="institutions-heading">
        <div className="form-card__header">
          <h3 id="institutions-heading" className="card__title">
            Associated Financial Institutions (Fictional Demo)
          </h3>
          <p className="card__subtitle">
            Illustrative data structure reserved for a future Partners &amp; Products
            module. FinAssist AI has no verified commercial partnerships listed here.
          </p>
        </div>

        <ul className="institution-list">
          {agent.associatedInstitutions.map((inst) => (
            <li key={inst.id} className="institution-row">
              <span className="icon-box icon-box--sm icon-box--navy" aria-hidden="true">
                <Building2 size={15} strokeWidth={1.85} />
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <Link to={`/partners/${inst.id}`} className="institution-row__name inline-link">
                  {inst.name}
                </Link>
                <p className="institution-row__cat">{inst.category}</p>
              </div>
              <StatusBadge variant="neutral" label="Demo Ref" />
            </li>
          ))}
        </ul>
      </section>

      <div className="demo-disclaimer-bar" role="note">
        <Info
          size={16}
          strokeWidth={1.85}
          color="var(--color-navy)"
          style={{ flexShrink: 0 }}
          aria-hidden="true"
        />
        <span>
          No real authentication, verified licenses, or regulatory approvals are implied.
          Only non-sensitive demo profile fields are stored locally in this browser.
        </span>
      </div>
    </div>
  );
}
