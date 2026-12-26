import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const ALL_MENU_ITEMS = [
  { path: '/admin', icon: 'bi-speedometer2', label: 'Dashboard' },
  { path: '/institution', icon: 'bi-bank', label: 'Institution Registration' },
  { path: '/departments', icon: 'bi-diagram-3', label: 'Department Management' },
  { path: '/programmes', icon: 'bi-journal-bookmark', label: 'Programme Mapping' },
  { path: '/batches', icon: 'bi-collection', label: 'Batch Registration' },
  { path: '/faculty-allocation', icon: 'bi-people', label: 'Faculty Registration and Allocation' },
  { path: '/hod-allocation', icon: 'bi-person-badge', label: 'HOD Allocation' },
  { path: '/reports', icon: 'bi-bar-chart', label: 'Reports & Analytics' },
];

export default function AppLayout({
  primaryInstitution,
  onOpenCommandPalette,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = React.useState(false);

  const currentPath =
    location.pathname === '/' || location.pathname === '/dashboard'
      ? '/admin'
      : location.pathname;
  const activeNavItem = ALL_MENU_ITEMS.find((i) => i.path === currentPath);
  const logoUrl =
    typeof primaryInstitution?.institutionLogo === 'string'
      ? primaryInstitution.institutionLogo
      : primaryInstitution?.institutionLogo?.dataUrl || null;

  const collegeTitle = primaryInstitution?.collegeShortName || 'Santhigiri College';
  const collegeCode = primaryInstitution?.collegeCode || 'SCCS';
  const initials = collegeTitle
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className="sc-shell">
      <aside className={`sc-sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sc-sidebar-brand">
          <div
            className="rounded d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
            style={{ width: 34, height: 34, background: '#1E293B', border: '1px solid #334155' }}
          >
            {logoUrl ? (
              <img src={logoUrl} alt={collegeTitle} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <span style={{ color: '#60A5FA', fontWeight: 700, fontSize: 13 }}>{initials}</span>
            )}
          </div>

          {!collapsed && (
            <div className="overflow-hidden" style={{ lineHeight: 1.25 }}>
              <div className="fw-semibold text-truncate" style={{ color: '#F8FAFC', fontSize: 13.5 }}>
                {collegeTitle}
              </div>
              <div style={{ color: '#94A3B8', fontSize: 10.5, lineHeight: 1.25 }}>
                Integrated Academic and Administrative Management System
              </div>
            </div>
          )}
        </div>

        <nav className="p-2 d-flex flex-column gap-1">
          {ALL_MENU_ITEMS.map((item) => (
            <button
              key={item.path}
              type="button"
              title={collapsed ? item.label : undefined}
              className={`sc-nav-btn ${currentPath === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <i className={`bi ${item.icon} fs-6`} />
              {!collapsed && <span className="text-truncate">{item.label}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <div className="sc-main">
        <header className="sc-topbar">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-light border"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle navigation sidebar"
            >
              <i className={`bi ${collapsed ? 'bi-layout-sidebar' : 'bi-layout-sidebar-inset'}`} />
            </button>
            <div className="d-flex align-items-center gap-2">
              <span className="fw-semibold" style={{ fontSize: 15 }}>
                {activeNavItem?.label || 'Dashboard'}
              </span>
              <span className="badge badge-soft-primary tabular-nums" style={{ fontSize: 11 }}>
                {collegeCode}
              </span>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-sm btn-light border d-flex align-items-center gap-2 text-secondary"
              onClick={onOpenCommandPalette}
            >
              <i className="bi bi-search" />
              <span>Search</span>
              <span className="badge bg-white text-secondary border" style={{ fontSize: 10 }}>
                Ctrl+K
              </span>
            </button>
          </div>
        </header>

        <main className="sc-content">{children}</main>
      </div>
    </div>
  );
}
