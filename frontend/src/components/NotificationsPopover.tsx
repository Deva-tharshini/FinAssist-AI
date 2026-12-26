import { Bell, CheckCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { NotificationItem } from '../types/domain';

interface NotificationsPopoverProps {
  items: NotificationItem[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
}

export function NotificationsPopover({
  items,
  onMarkAllRead,
  onMarkRead,
}: NotificationsPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const unreadCount = items.filter((n) => !n.isRead).length;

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
        className="header-icon-btn"
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : 'Notifications'
        }
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <Bell size={18} strokeWidth={1.85} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="header-icon-btn__badge tabular-nums" aria-hidden="true">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="popover-panel" role="dialog" aria-label="Workspace notifications">
          <div className="popover-panel__header">
            <span className="popover-panel__title">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                className="popover-link-btn"
                onClick={onMarkAllRead}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <CheckCheck size={13} strokeWidth={2} aria-hidden="true" />
                  Mark all read
                </span>
              </button>
            )}
          </div>

          <div className="popover-list">
            {items.length === 0 ? (
              <div style={{ padding: 20, fontSize: 13, color: 'var(--color-text-secondary)' }}>
                No notifications available.
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`popover-notif-item ${
                    !item.isRead ? 'popover-notif-item--unread' : ''
                  }`}
                  onClick={() => {
                    onMarkRead(item.id);
                    setIsOpen(false);
                    navigate(item.targetRoute);
                  }}
                >
                  <span
                    className={`popover-notif-dot ${
                      item.isRead ? 'popover-notif-dot--read' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="popover-notif-title" style={{ display: 'block' }}>
                      {item.title}
                    </span>
                    <span className="popover-notif-desc" style={{ display: 'block' }}>
                      {item.description}
                    </span>
                    <span className="popover-notif-time" style={{ display: 'block' }}>
                      {item.timestampLabel} · Demo
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
