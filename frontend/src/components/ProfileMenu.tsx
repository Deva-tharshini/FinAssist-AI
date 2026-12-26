import { Settings, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { AgentProfile } from '../types/domain';
import { Avatar } from './Avatar';

interface ProfileMenuProps {
  agent: AgentProfile;
}

export function ProfileMenu({ agent }: ProfileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (anchorRef.current && !anchorRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="popover-anchor" ref={anchorRef}>
      <button
        type="button"
        className="header-profile-btn"
        aria-label={`Agent profile menu for ${agent.name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <Avatar initials={agent.initials} size="sm" />
        <span className="header-profile-btn__name">{agent.name}</span>
      </button>

      {isOpen && (
        <div
          className="popover-panel popover-panel--profile"
          role="dialog"
          aria-label="Agent profile menu"
        >
          <div className="profile-popover__head">
            <Avatar initials={agent.initials} size="md" />
            <div style={{ minWidth: 0 }}>
              <p className="profile-popover__name">{agent.name}</p>
              <p className="profile-popover__email">{agent.role}</p>
            </div>
          </div>

          <div className="profile-popover__actions">
            <Link
              to="/profile"
              className="profile-popover__action"
              onClick={() => setIsOpen(false)}
            >
              <UserRound size={15} strokeWidth={1.85} aria-hidden="true" />
              <span>Edit Profile</span>
            </Link>
            <Link
              to="/settings"
              className="profile-popover__action"
              onClick={() => setIsOpen(false)}
            >
              <Settings size={15} strokeWidth={1.85} aria-hidden="true" />
              <span>Settings &amp; Preferences</span>
            </Link>
          </div>

          <div className="profile-popover__note">
            Local demo session only. Sign-in, authorization, and backend profile sync will
            be connected to FastAPI later.
          </div>
        </div>
      )}
    </div>
  );
}
