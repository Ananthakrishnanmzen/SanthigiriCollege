import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const PAGE_ITEMS = [
  { path: '/admin', label: 'Dashboard', subtitle: 'Platform overview & KPIs', icon: 'bi-speedometer2' },
  { path: '/institution', label: 'Institution Registration', subtitle: '6-step college onboarding wizard', icon: 'bi-bank' },
  { path: '/departments', label: 'Department Management', subtitle: 'Academic, supporting & admin units', icon: 'bi-diagram-3' },
  { path: '/programmes', label: 'Programme Mapping', subtitle: 'UG / PG / Ph.D. programmes & mapping', icon: 'bi-journal-bookmark' },
  { path: '/batches', label: 'Batch Registration', subtitle: 'Student admission cohorts & batch status', icon: 'bi-collection' },
  { path: '/faculty-allocation', label: 'Faculty Registration and Allocation', subtitle: 'Faculty department & course workload', icon: 'bi-people' },
  { path: '/hod-allocation', label: 'HOD Allocation', subtitle: 'Assign department heads from registry', icon: 'bi-person-badge' },
  { path: '/reports', label: 'Reports & Analytics', subtitle: 'Export CSV / JSON institutional reports', icon: 'bi-bar-chart' },
];

export default function CommandPalette({
  open,
  onClose,
  activeRole,
  institutions = [],
  departments = [],
  programmes = [],
  batches = [],
  faculty = [],
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = [];

    PAGE_ITEMS.forEach((p) => {
      items.push({
        id: `page-${p.path}`,
        group: 'Navigation',
        title: p.label,
        subtitle: p.subtitle,
        icon: p.icon,
        badge: 'Page',
        targetPath: p.path,
      });
    });

    institutions.forEach((inst) => {
      items.push({
        id: `inst-${inst.id}`,
        group: 'Institutions',
        title: `${inst.collegeName} (${inst.collegeCode})`,
        subtitle: `${inst.district || ''}, ${inst.state || ''} · ${inst.collegeType}`,
        icon: 'bi-bank',
        badge: inst.status,
        targetPath: '/institution',
      });
    });

    departments.forEach((dept) => {
      items.push({
        id: `dept-${dept.id}`,
        group: 'Departments',
        title: `${dept.departmentName} (${dept.departmentCode})`,
        subtitle: `${dept.departmentType} · ${dept.departmentCategory}`,
        icon: 'bi-diagram-3',
        badge: dept.status,
        targetPath: '/departments',
      });
    });

    programmes.forEach((prog) => {
      items.push({
        id: `prog-${prog.id}`,
        group: 'Programmes',
        title: `${prog.programme_name} (${prog.code})`,
        subtitle: `${prog.level} · ${prog.total_credits} credits`,
        icon: 'bi-journal-bookmark',
        badge: prog.level,
        targetPath: '/programmes',
      });
    });

    batches.forEach((batch) => {
      items.push({
        id: `batch-${batch.id}`,
        group: 'Batches',
        title: `${batch.batchName} (${batch.batchCode})`,
        subtitle: `Admission ${batch.admissionYear}`,
        icon: 'bi-collection',
        badge: batch.status,
        targetPath: '/batches',
      });
    });

    faculty.forEach((fac) => {
      items.push({
        id: `fac-${fac.id}`,
        group: 'Faculty Registry',
        title: `${fac.name} (${fac.employeeCode})`,
        subtitle: `${fac.designation} · ${fac.officialEmail}`,
        icon: 'bi-people',
        badge: 'Faculty',
        targetPath: '/faculty-allocation',
      });
    });

    if (!q) return items.slice(0, 12);

    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [query, institutions, departments, programmes, batches, faculty]);

  if (!open) return null;

  return (
    <>
      <div className="sc-backdrop" onClick={onClose} />
      <div className="modal d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content border-0 shadow-lg">
            <div className="modal-body p-3">
              <div className="input-group border-bottom pb-2">
                <span className="input-group-text bg-transparent border-0 text-secondary">
                  <i className="bi bi-search" />
                </span>
                <input
                  autoFocus
                  type="text"
                  className="form-control border-0 shadow-none"
                  placeholder="Jump to page, department, programme, or faculty..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-close align-self-center me-2"
                  aria-label="Close"
                  onClick={onClose}
                />
              </div>

              <div className="mt-2" style={{ maxHeight: 380, overflowY: 'auto' }}>
                {results.length === 0 ? (
                  <div className="text-center text-secondary py-4 small">
                    No matching records or pages
                  </div>
                ) : (
                  results.map((item) => (
                    <div
                      key={item.id}
                      className="sc-cmd-item"
                      onClick={() => {
                        navigate(item.targetPath);
                        onClose();
                      }}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <i className={`bi ${item.icon} text-primary fs-6`} />
                        <div>
                          <div className="fw-medium" style={{ fontSize: 13 }}>
                            {item.title}
                          </div>
                          <div className="text-secondary" style={{ fontSize: 12 }}>
                            {item.group} · {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="badge badge-soft-primary">{item.badge}</span>
                    </div>
                  ))
                )}
              </div>

              <div
                className="mt-2 pt-2 border-top d-flex justify-content-between text-secondary"
                style={{ fontSize: 11 }}
              >
                <span>Santhigiri Admin Portal</span>
                <span>Press Esc to close</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
