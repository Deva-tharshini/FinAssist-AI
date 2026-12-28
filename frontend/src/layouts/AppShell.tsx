import {
  BookOpenCheck,
  Building2,
  CalendarClock,
  LayoutDashboard,
  MessageSquareText,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { BrandMark } from '../components/BrandMark';
import { NotificationsPopover } from '../components/NotificationsPopover';
import { ProfileMenu } from '../components/ProfileMenu';
import { INITIAL_NOTIFICATIONS } from '../data/mockWorkspace';
import { useSidebarState } from '../hooks/useSidebarState';
import { useWorkspace } from '../hooks/useWorkspace';
import type { NotificationItem } from '../types/domain';

interface NavEntry {
  to: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: typeof LayoutDashboard;
  mobilePrimary: boolean;
}

const NAV_ITEMS: NavEntry[] = [
  {
    to: '/',
    label: 'Dashboard',
    shortLabel: 'Home',
    description: 'Essential overview, tasks, and alerts',
    icon: LayoutDashboard,
    mobilePrimary: true,
  },
  {
    to: '/assistant',
    label: 'AI Assistant',
    shortLabel: 'AI',
    description: 'Multilingual conversational agent',
    icon: MessageSquareText,
    mobilePrimary: true,
  },
  {
    to: '/clients',
    label: 'Clients',
    shortLabel: 'Clients',
    description: 'Synthetic client directory and profiles',
    icon: Users,
    mobilePrimary: true,
  },
  {
    to: '/partners',
    label: 'Partners & Products',
    shortLabel: 'Partners',
    description: 'Fictional institutions and product catalogue',
    icon: Building2,
    mobilePrimary: false,
  },
  {
    to: '/follow-ups',
    label: 'Follow-ups',
    shortLabel: 'Follow-ups',
    description: 'Renewals and scheduled client tasks',
    icon: CalendarClock,
    mobilePrimary: true,
  },
  {
    to: '/safety',
    label: 'Safety Center',
    shortLabel: 'Safety',
    description: 'Firewall records and decision logs',
    icon: ShieldCheck,
    mobilePrimary: false,
  },
  {
    to: '/knowledge',
    label: 'Knowledge & Evaluation',
    shortLabel: 'Knowledge',
    description: 'Reference docs and future evaluations',
    icon: BookOpenCheck,
    mobilePrimary: false,
  },
];

const OVERFLOW_UTILITY_ITEMS: NavEntry[] = [
  {
    to: '/profile',
    label: 'Profile',
    shortLabel: 'Profile',
    description: 'Edit non-sensitive demo agent details',
    icon: UserRound,
    mobilePrimary: false,
  },
  {
    to: '/settings',
    label: 'Settings',
    shortLabel: 'Settings',
    description: 'Language, voice, and notification preferences',
    icon: Settings,
    mobilePrimary: false,
  },
];

const PAGE_TITLES: Record<string, string> = {
  '/': 'Agent Dashboard',
  '/assistant': 'AI Assistant',
  '/clients': 'Client Management',
  '/partners': 'Partners & Products',
  '/follow-ups': 'Follow-ups',
  '/safety': 'Safety Center',
  '/knowledge': 'Knowledge & Evaluation Center',
  '/profile': 'Agent Profile',
  '/settings': 'Settings',
};

export function AppShell() {
  const { agent } = useWorkspace();
  const { isCollapsed, toggleCollapsed } = useSidebarState();
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const location = useLocation();

  const currentTitle = location.pathname.startsWith('/clients/')
    ? 'Client Profile'
    : location.pathname.startsWith('/partners/')
      ? 'Institution Details'
      : location.pathname.startsWith('/products/')
        ? 'Product Details'
        : (PAGE_TITLES[location.pathname] ?? 'FinAssist AI');
  const primaryMobileItems = NAV_ITEMS.filter((item) => item.mobilePrimary);
  const overflowMobileItems = [
    ...NAV_ITEMS.filter((item) => !item.mobilePrimary),
    ...OVERFLOW_UTILITY_ITEMS,
  ];
  const isOverflowRouteActive = overflowMobileItems.some(
    (item) => item.to === location.pathname,
  );
  const isChatRoute = location.pathname === '/assistant';
  const showHeaderAskAi = !isChatRoute && location.pathname !== '/';

  useEffect(() => {
    if (!isMoreOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMoreOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMoreOpen]);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  };

  const handleMarkRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop Sidebar — expanded by default */}
      <aside
        className={`sidebar ${isCollapsed ? 'sidebar--collapsed' : ''}`}
        aria-label="Workspace navigation"
      >
        <div className="sidebar__header">
          <Link to="/" className="sidebar__brand-link" aria-label="FinAssist AI Dashboard">
            <BrandMark size={32} />
            {!isCollapsed && (
              <span className="sidebar__brand-text">
                <span className="sidebar__brand-name">FinAssist AI</span>
                <span className="sidebar__brand-org">Team Tech Avengers</span>
              </span>
            )}
          </Link>

          {!isCollapsed && (
            <button
              type="button"
              className="sidebar__collapse-btn"
              onClick={toggleCollapsed}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose size={17} strokeWidth={1.85} aria-hidden="true" />
            </button>
          )}
        </div>

        <nav className="sidebar__nav" aria-label="Primary modules">
          <span className="sidebar__section-label">Workspace</span>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `sidebar__nav-item ${isActive ? 'sidebar__nav-item--active' : ''}`
                }
                title={isCollapsed ? item.label : undefined}
                aria-label={isCollapsed ? item.label : undefined}
              >
                <Icon
                  size={18}
                  strokeWidth={1.85}
                  className="sidebar__nav-icon"
                  aria-hidden="true"
                />
                {!isCollapsed && <span className="sidebar__nav-text">{item.label}</span>}
              </NavLink>
            );
          })}

          <div className="sidebar__nav-spacer" />

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `sidebar__nav-item ${isActive ? 'sidebar__nav-item--active' : ''}`
            }
            title={isCollapsed ? 'Settings' : undefined}
            aria-label={isCollapsed ? 'Settings' : undefined}
          >
            <Settings
              size={18}
              strokeWidth={1.85}
              className="sidebar__nav-icon"
              aria-hidden="true"
            />
            {!isCollapsed && <span className="sidebar__nav-text">Settings</span>}
          </NavLink>
        </nav>

        {isCollapsed && (
          <div className="sidebar__expand-row">
            <button
              type="button"
              className="sidebar__collapse-btn"
              onClick={toggleCollapsed}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen size={17} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="sidebar__footer">
          <Link
            to="/profile"
            className="sidebar__profile sidebar__profile--link"
            title={`${agent.name} — ${agent.role}`}
            aria-label={`Open profile for ${agent.name}`}
          >
            <Avatar initials={agent.initials} size="sm" />
            {!isCollapsed && (
              <div className="sidebar__profile-meta">
                <span className="sidebar__profile-name">{agent.name}</span>
                <span className="sidebar__profile-role">{agent.role}</span>
              </div>
            )}
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className={`app-main ${isCollapsed ? 'app-main--collapsed' : ''}`}>
        <header className="top-header">
          <div className="top-header__left">
            <Link
              to="/"
              className="top-header__mobile-brand"
              aria-label="FinAssist AI Dashboard"
            >
              <BrandMark size={28} />
            </Link>
            <div className="top-header__title-wrap">
              <h1 className="top-header__title">{currentTitle}</h1>
            </div>
          </div>

          <div className="top-header__right">
            <span
              className="demo-indicator"
              title="All displayed metrics and AI conversations use synthetic demonstration data."
            >
              <span className="demo-indicator__dot" aria-hidden="true" />
              <span>
                Demo Mode
                <span className="demo-indicator__text-long"> · Synthetic Data</span>
              </span>
            </span>

            {showHeaderAskAi && (
              <Link
                to="/assistant"
                className="btn btn--primary btn--sm header-desktop-action"
              >
                <MessageSquareText size={14} strokeWidth={2} aria-hidden="true" />
                <span>Ask AI</span>
              </Link>
            )}

            <span className="header-divider" aria-hidden="true" />

            <NotificationsPopover
              items={notifications}
              onMarkAllRead={handleMarkAllRead}
              onMarkRead={handleMarkRead}
            />

            <ProfileMenu agent={agent} />
          </div>
        </header>

        <main
          id="main-content"
          className={`app-content ${isChatRoute ? 'app-content--chat' : ''}`}
          tabIndex={-1}
        >
          <Outlet />
        </main>

        {!isChatRoute && (
          <footer className="app-footer">
            <span>FinAssist AI · Team Tech Avengers</span>
            <span>Synthetic demo data only. Decision support, not financial advice.</span>
          </footer>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <ul className="mobile-nav__list">
          {primaryMobileItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to} style={{ height: '100%' }}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `mobile-nav__item ${isActive ? 'mobile-nav__item--active' : ''}`
                  }
                >
                  <Icon size={19} strokeWidth={1.85} aria-hidden="true" />
                  <span>{item.shortLabel}</span>
                </NavLink>
              </li>
            );
          })}
          <li style={{ height: '100%' }}>
            <button
              type="button"
              className={`mobile-nav__item ${
                isMoreOpen || isOverflowRouteActive ? 'mobile-nav__item--active' : ''
              }`}
              aria-expanded={isMoreOpen}
              aria-haspopup="dialog"
              onClick={() => setIsMoreOpen(true)}
            >
              <MoreHorizontal size={19} strokeWidth={1.85} aria-hidden="true" />
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>

      {/* Mobile More Menu Sheet */}
      {isMoreOpen && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="More workspace modules"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMoreOpen(false);
          }}
        >
          <div className="sheet-panel">
            <div className="sheet-panel__header">
              <h2 className="sheet-panel__title">More Modules</h2>
              <button
                type="button"
                className="header-icon-btn"
                aria-label="Close menu"
                onClick={() => setIsMoreOpen(false)}
              >
                <X size={18} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            <div className="sheet-nav-list">
              {overflowMobileItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`sheet-nav-item ${active ? 'sheet-nav-item--active' : ''}`}
                    onClick={() => setIsMoreOpen(false)}
                  >
                    <Icon size={19} strokeWidth={1.85} aria-hidden="true" />
                    <span className="sheet-nav-item__meta">
                      <span>{item.label}</span>
                      <span className="sheet-nav-item__desc">{item.description}</span>
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="sheet-demo-note">
              Demo profile: <strong>{agent.name}</strong> ({agent.role}). Synthetic
              demonstration workspace only.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
