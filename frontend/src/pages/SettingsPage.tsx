import { CheckCircle2, Info, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/Button';
import { useWorkspace } from '../hooks/useWorkspace';
import type { ChatLanguage } from '../types/assistant';

const LANGUAGES: ChatLanguage[] = ['English', 'Tamil', 'Hindi'];

export function SettingsPage() {
  const { preferences, updatePreferences, resetPreferences } = useWorkspace();
  const [notice, setNotice] = useState<string | null>(null);

  const handleUpdate = (updates: Parameters<typeof updatePreferences>[0]) => {
    updatePreferences(updates);
    setNotice('Preferences updated locally.');
  };

  const handleReset = () => {
    resetPreferences();
    setNotice('Preferences reset to default demo values.');
  };

  return (
    <div className="settings-page">
      <div className="page-intro">
        <div>
          <h2 className="page-intro__title">Settings</h2>
          <p className="page-intro__subtitle">
            Configure local demonstration preferences for language, voice, and notifications.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<RotateCcw size={14} strokeWidth={2} aria-hidden="true" />}
          onClick={handleReset}
        >
          Reset defaults
        </Button>
      </div>

      {notice && (
        <p className="form-feedback form-feedback--success" role="status">
          <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
          <span>{notice}</span>
        </p>
      )}

      {/* Language Preferences */}
      <section className="card form-card" aria-labelledby="settings-lang-heading">
        <div className="form-card__header">
          <h3 id="settings-lang-heading" className="card__title">
            Language &amp; Voice Preferences
          </h3>
          <p className="card__subtitle">
            Used as defaults in the AI Assistant workspace. Full UI translation and Sarvam
            AI voice endpoints are not yet connected.
          </p>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="pref-app-lang" className="form-label">
              Preferred application language
            </label>
            <select
              id="pref-app-lang"
              className="form-input"
              value={preferences.appLanguage}
              onChange={(e) =>
                handleUpdate({ appLanguage: e.target.value as ChatLanguage })
              }
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="pref-voice-lang" className="form-label">
              Preferred voice language
            </label>
            <select
              id="pref-voice-lang"
              className="form-input"
              value={preferences.voiceLanguage}
              onChange={(e) =>
                handleUpdate({ voiceLanguage: e.target.value as ChatLanguage })
              }
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="toggle-row">
          <div>
            <p className="toggle-row__title">Voice playback preference</p>
            <p className="toggle-row__desc">
              Remember preference to auto-play assistant replies once Sarvam AI text-to-speech
              is integrated on the backend.
            </p>
          </div>
          <label className="switch" aria-label="Auto-play voice replies when available">
            <input
              type="checkbox"
              checked={preferences.autoPlayVoice}
              onChange={(e) => handleUpdate({ autoPlayVoice: e.target.checked })}
            />
            <span className="switch__track" />
          </label>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="card form-card" aria-labelledby="settings-notif-heading">
        <div className="form-card__header">
          <h3 id="settings-notif-heading" className="card__title">
            Notification Preferences
          </h3>
          <p className="card__subtitle">
            Control which workspace alert categories are enabled in your demo preferences.
          </p>
        </div>

        <div className="toggle-list">
          <div className="toggle-row">
            <div>
              <p className="toggle-row__title">Financial safety alerts</p>
              <p className="toggle-row__desc">
                Highlight blocked or needs-review responses in the header notification bell.
              </p>
            </div>
            <label className="switch" aria-label="Enable financial safety alerts">
              <input
                type="checkbox"
                checked={preferences.notifySafetyAlerts}
                onChange={(e) => handleUpdate({ notifySafetyAlerts: e.target.checked })}
              />
              <span className="switch__track" />
            </label>
          </div>

          <div className="toggle-row">
            <div>
              <p className="toggle-row__title">Insurance renewal reminders</p>
              <p className="toggle-row__desc">
                Include upcoming policy renewals inside your dashboard task notifications.
              </p>
            </div>
            <label className="switch" aria-label="Enable insurance renewal reminders">
              <input
                type="checkbox"
                checked={preferences.notifyRenewalReminders}
                onChange={(e) =>
                  handleUpdate({ notifyRenewalReminders: e.target.checked })
                }
              />
              <span className="switch__track" />
            </label>
          </div>

          <div className="toggle-row">
            <div>
              <p className="toggle-row__title">Follow-up summaries</p>
              <p className="toggle-row__desc">
                Receive scheduled follow-up draft reminders for pending client tasks.
              </p>
            </div>
            <label className="switch" aria-label="Enable follow-up summaries">
              <input
                type="checkbox"
                checked={preferences.notifyFollowUpSummaries}
                onChange={(e) =>
                  handleUpdate({ notifyFollowUpSummaries: e.target.checked })
                }
              />
              <span className="switch__track" />
            </label>
          </div>
        </div>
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
          Only non-sensitive interface preferences are saved in browser local storage. No
          API keys, credentials, or client financial data are stored locally.
        </span>
      </div>
    </div>
  );
}
