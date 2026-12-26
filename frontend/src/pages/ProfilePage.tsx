import { CheckCircle2, Info } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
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
  const [branch, setBranch] = useState(agent.branch);
  const [languages, setLanguages] = useState<SupportedLanguage[]>(
    agent.supportedLanguages,
  );
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const isDirty =
    name.trim() !== agent.name ||
    role.trim() !== agent.role ||
    branch.trim() !== agent.branch ||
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
    setBranch(agent.branch);
    setLanguages(agent.supportedLanguages);
    setError(null);
    setSavedMessage(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Display name is required.');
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
      role: role.trim() || 'Financial Agent (Demo)',
      branch: branch.trim() || 'Chennai · South Region',
      supportedLanguages: languages,
    });
    setSavedMessage('Demo profile changes saved locally in your browser.');
  };

  return (
    <div className="settings-page">
      <div className="page-intro">
        <div>
          <h2 className="page-intro__title">Agent Profile</h2>
          <p className="page-intro__subtitle">
            Manage non-sensitive demonstration profile details shown in your workspace.
          </p>
        </div>
        <StatusBadge variant="neutral" label="Local Demo Profile" />
      </div>

      <div className="card profile-summary-card">
        <Avatar initials={agent.initials} size="lg" label={agent.name} />
        <div className="profile-summary-card__meta">
          <p className="profile-summary-card__name">{agent.name}</p>
          <p className="profile-summary-card__role">
            {agent.role} · {agent.branch}
          </p>
          <p className="profile-summary-card__email">{agent.email}</p>
        </div>
      </div>

      <form className="card form-card" onSubmit={handleSubmit} noValidate>
        <div className="form-card__header">
          <h3 className="card__title">Editable Demo Details</h3>
          <p className="card__subtitle">
            Email and account authentication remain read-only until FastAPI login is added.
          </p>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="profile-name" className="form-label">
              Display name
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
              Role title
            </label>
            <input
              id="profile-role"
              type="text"
              className="form-input"
              value={role}
              maxLength={60}
              onChange={(e) => {
                setRole(e.target.value);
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
            <label htmlFor="profile-email" className="form-label">
              Demo email (read-only)
            </label>
            <input
              id="profile-email"
              type="email"
              className="form-input form-input--readonly"
              value={agent.email}
              readOnly
              disabled
            />
          </div>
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

      <div className="demo-disclaimer-bar" role="note">
        <Info
          size={16}
          strokeWidth={1.85}
          color="var(--color-navy)"
          style={{ flexShrink: 0 }}
          aria-hidden="true"
        />
        <span>
          No authentication or logout flow is simulated here. Real login, role
          authorization, and server-side profile persistence will be wired to FastAPI in a
          later phase.
        </span>
      </div>
    </div>
  );
}
