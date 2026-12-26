import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DepartmentDrawer from '../../components/DepartmentDrawer';
import DepartmentDetailModal from '../../components/DepartmentDetailModal';
import RbacGuard, { hasCapability } from '../../components/RbacGuard';
import { useToast } from '../../components/ToastProvider';

const DEPARTMENT_TYPES = ['Academic', 'Administrative', 'Supporting'];
const DEPARTMENT_CATEGORIES = [
  'Science',
  'Arts',
  'Commerce',
  'Management',
  'Computer Science',
  'Humanities',
  'Other',
];

function getInitials(name) {
  if (!name) return 'SC';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function DepartmentManagementPage({
  activeRole,
  departments = [],
  facultyRegistry = [],
  programmes = [],
  allocations = [],
  onSaveDepartment,
  onToggleStatus,
}) {
  const navigate = useNavigate();
  const toast = useToast();
  const canManage = hasCapability(activeRole, 'canManageDepartments');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState('add');
  const [editingDept, setEditingDept] = useState(null);
  const [viewingDept, setViewingDept] = useState(null);

  const kpis = useMemo(() => {
    return {
      total: departments.length,
      academic: departments.filter((d) => d.departmentType === 'Academic').length,
      supporting: departments.filter((d) => d.departmentType === 'Supporting').length,
      unassignedHods: departments.filter((d) => !d.hodFacultyId).length,
    };
  }, [departments]);

  const filteredDepartments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return departments.filter((d) => {
      if (typeFilter !== 'All' && d.departmentType !== typeFilter) return false;
      if (categoryFilter !== 'All' && d.departmentCategory !== categoryFilter) return false;
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (!q) return true;
      return (
        d.departmentCode.toLowerCase().includes(q) ||
        d.departmentName.toLowerCase().includes(q) ||
        d.departmentShortName.toLowerCase().includes(q)
      );
    });
  }, [departments, search, typeFilter, categoryFilter, statusFilter]);

  const openAddDrawer = () => {
    setDrawerMode('add');
    setEditingDept(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (dept) => {
    setDrawerMode('edit');
    setEditingDept(dept);
    setDrawerOpen(true);
  };

  return (
    <div>
      <div className="sc-page-header">
        <div>
          <h4 className="fw-semibold mb-1">Department Management</h4>
          <div className="text-secondary small">
            Manage academic, administrative, and supporting units, HOD assignments, and activation status.
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-light border"
            onClick={() => navigate('/reports')}
          >
            <i className="bi bi-bar-chart me-1" /> Department Reports
          </button>
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={openAddDrawer}>
              <i className="bi bi-plus-lg me-1" /> Add Department
            </button>
          )}
        </div>
      </div>

      <RbacGuard role={activeRole} capability="canManageDepartments" showNotice />

      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Total Departments</div>
            <div className="fs-3 fw-bold tabular-nums">{kpis.total}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Academic</div>
            <div className="fs-3 fw-bold tabular-nums" style={{ color: '#2563EB' }}>
              {kpis.academic}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Supporting</div>
            <div className="fs-3 fw-bold tabular-nums" style={{ color: '#0F766E' }}>
              {kpis.supporting}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Unassigned HODs</div>
            <div
              className="fs-3 fw-bold tabular-nums"
              style={{ color: kpis.unassignedHods > 0 ? '#D97706' : '#16A34A' }}
            >
              {kpis.unassignedHods}
            </div>
          </div>
        </div>
      </div>

      <div className="sc-card p-3 mb-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="d-flex flex-wrap gap-2">
            <div className="input-group input-group-sm" style={{ width: 240 }}>
              <span className="input-group-text bg-white">
                <i className="bi bi-search text-secondary" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by code or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select form-select-sm"
              style={{ width: 150 }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              {DEPARTMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select
              className="form-select form-select-sm"
              style={{ width: 175 }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {DEPARTMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              className="form-select form-select-sm"
              style={{ width: 130 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <span className="text-secondary small tabular-nums">
            Showing {filteredDepartments.length} of {departments.length} departments
          </span>
        </div>
      </div>

      <div className="sc-table-wrap">
        <div className="table-responsive">
          <table className="table sc-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Type</th>
                <th>Head of Department</th>
                <th className="text-end">Programmes</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDepartments.map((record) => {
                const logoUrl =
                  typeof record.departmentLogo === 'string'
                    ? record.departmentLogo
                    : record.departmentLogo?.dataUrl || null;
                const hod = facultyRegistry.find((f) => f.id === record.hodFacultyId);
                const progCount = programmes.filter((p) => p.department_id === record.id).length;

                return (
                  <tr key={record.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded d-flex align-items-center justify-content-center fw-bold overflow-hidden flex-shrink-0"
                          style={{
                            width: 36,
                            height: 36,
                            background: '#EFF6FF',
                            color: '#2563EB',
                            fontSize: 13,
                          }}
                        >
                          {logoUrl ? (
                            <img
                              src={logoUrl}
                              alt={record.departmentShortName}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            getInitials(record.departmentShortName || record.departmentName)
                          )}
                        </div>
                        <div>
                          <div className="fw-semibold" style={{ fontSize: 13.5 }}>
                            {record.departmentName}{' '}
                            <span className="badge badge-soft-primary tabular-nums ms-1">
                              {record.departmentCode}
                            </span>
                          </div>
                          <div className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                            Est. {record.establishedYear} · {record.departmentCategory}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="badge badge-soft-secondary">{record.departmentType}</span>
                    </td>

                    <td>
                      {hod ? (
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={hod.avatar}
                            alt={hod.name}
                            className="rounded-circle"
                            width={26}
                            height={26}
                          />
                          <div>
                            <div className="fw-medium" style={{ fontSize: 13 }}>{hod.name}</div>
                            <div className="text-secondary tabular-nums" style={{ fontSize: 11 }}>
                              {hod.officialEmail}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="badge badge-soft-warning">
                          <i className="bi bi-exclamation-triangle me-1" />
                          Unassigned HOD
                        </span>
                      )}
                    </td>

                    <td className="text-end tabular-nums fw-semibold">{progCount}</td>

                    <td>
                      <div className="form-check form-switch m-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={record.status === 'Active'}
                          disabled={!canManage}
                          aria-label={`Toggle ${record.departmentName} status`}
                          onChange={(e) => {
                            const nextStatus = e.target.checked ? 'Active' : 'Inactive';
                            onToggleStatus(record.id, nextStatus);
                            toast.success(`${record.departmentShortName} marked ${nextStatus}.`);
                          }}
                        />
                      </div>
                    </td>

                    <td className="text-end">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-light border"
                          onClick={() => setViewingDept(record)}
                        >
                          <i className="bi bi-eye me-1" /> View
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            className="btn btn-sm btn-light border"
                            onClick={() => openEditDrawer(record)}
                          >
                            <i className="bi bi-pencil me-1" /> Edit
                          </button>
                        )}
                        <div className="dropdown">
                          <button
                            className="btn btn-sm btn-light border"
                            type="button"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                            aria-label="More department actions"
                          >
                            <i className="bi bi-three-dots-vertical" />
                          </button>
                          <ul className="dropdown-menu dropdown-menu-end shadow-sm small">
                            <li>
                              <button
                                className="dropdown-item"
                                type="button"
                                onClick={() => setViewingDept(record)}
                              >
                                <i className="bi bi-eye me-2" /> View Department
                              </button>
                            </li>
                            {canManage && (
                              <li>
                                <button
                                  className="dropdown-item"
                                  type="button"
                                  onClick={() => openEditDrawer(record)}
                                >
                                  <i className="bi bi-pencil me-2" /> Edit Department
                                </button>
                              </li>
                            )}
                            <li>
                              <button
                                className="dropdown-item"
                                type="button"
                                onClick={() => navigate('/hod-allocation')}
                              >
                                <i className="bi bi-person-badge me-2" /> HOD Allocation
                              </button>
                            </li>
                            <li>
                              <button
                                className="dropdown-item"
                                type="button"
                                onClick={() => navigate('/faculty-allocation')}
                              >
                                <i className="bi bi-people me-2" /> Faculty Allocation
                              </button>
                            </li>
                            <li>
                              <button
                                className="dropdown-item"
                                type="button"
                                onClick={() => navigate('/programmes')}
                              >
                                <i className="bi bi-journal-bookmark me-2" /> Programme Mapping
                              </button>
                            </li>
                            <li>
                              <button
                                className="dropdown-item"
                                type="button"
                                onClick={() => navigate('/reports')}
                              >
                                <i className="bi bi-bar-chart me-2" /> Department Reports
                              </button>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <DepartmentDrawer
        open={drawerOpen}
        mode={drawerMode}
        initialValues={editingDept}
        facultyRegistry={facultyRegistry}
        existingCodes={departments.map((d) => d.departmentCode)}
        onClose={() => setDrawerOpen(false)}
        onSave={(payload) => {
          onSaveDepartment(payload);
          setDrawerOpen(false);
          toast.success(
            drawerMode === 'edit'
              ? `Updated ${payload.departmentName}`
              : `Created ${payload.departmentName}`
          );
        }}
      />

      <DepartmentDetailModal
        open={Boolean(viewingDept)}
        department={viewingDept}
        facultyRegistry={facultyRegistry}
        programmes={programmes}
        allocations={allocations}
        onClose={() => setViewingDept(null)}
      />
    </div>
  );
}
