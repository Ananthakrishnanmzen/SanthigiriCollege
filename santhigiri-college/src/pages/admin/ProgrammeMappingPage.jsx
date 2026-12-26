import React, { useMemo, useState } from 'react';
import ProgrammeFormModal from '../../components/ProgrammeFormModal';
import RbacGuard, { hasCapability } from '../../components/RbacGuard';
import { useToast } from '../../components/ToastProvider';

const PROGRAMME_LEVELS = ['UG', 'PG', 'Diploma', 'Ph.D.'];

export default function ProgrammeMappingPage({
  activeRole,
  programmes = [],
  departments = [],
  onSaveProgramme,
  onToggleProgrammeStatus,
}) {
  const toast = useToast();
  const canManage = hasCapability(activeRole, 'canManageProgrammes');

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingProg, setEditingProg] = useState(null);

  const filteredProgrammes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programmes.filter((p) => {
      if (deptFilter !== 'All' && p.department_id !== deptFilter) return false;
      if (levelFilter !== 'All' && p.level !== levelFilter) return false;
      if (!q) return true;
      return (
        p.programme_name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        (p.university_programme_code || '').toLowerCase().includes(q)
      );
    });
  }, [programmes, search, deptFilter, levelFilter]);

  return (
    <div>
      <div className="sc-page-header">
        <div>
          <h4 className="fw-semibold mb-1">Programme Mapping & Registration</h4>
          <div className="text-secondary small">
            Register academic programmes, map them to departments, and manage credits, eligibility, and media.
          </div>
        </div>

        {canManage && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setModalMode('add');
              setEditingProg(null);
              setModalOpen(true);
            }}
          >
            <i className="bi bi-plus-lg me-1" /> Register Programme
          </button>
        )}
      </div>

      <RbacGuard role={activeRole} capability="canManageProgrammes" showNotice />

      <div className="sc-card p-3 mb-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="d-flex flex-wrap gap-2">
            <div className="input-group input-group-sm" style={{ width: 250 }}>
              <span className="input-group-text bg-white">
                <i className="bi bi-search text-secondary" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search programme name or code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select form-select-sm"
              style={{ width: 220 }}
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.departmentCode} — {d.departmentShortName}
                </option>
              ))}
            </select>

            <select
              className="form-select form-select-sm"
              style={{ width: 140 }}
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="All">All Levels</option>
              {PROGRAMME_LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <span className="text-secondary small tabular-nums">
            Showing {filteredProgrammes.length} of {programmes.length} programmes
          </span>
        </div>
      </div>

      <div className="sc-table-wrap">
        <div className="table-responsive">
          <table className="table sc-table">
            <thead>
              <tr>
                <th>Programme</th>
                <th>Mapped Department</th>
                <th>Level & Degree</th>
                <th>Duration / Credits</th>
                <th>Brochure</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProgrammes.map((record) => {
                const imgUrl =
                  typeof record.programme_image === 'string'
                    ? record.programme_image
                    : record.programme_image?.dataUrl || null;
                const dept = departments.find((d) => d.id === record.department_id);

                return (
                  <tr key={record.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded border bg-light d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
                          style={{ width: 44, height: 32 }}
                        >
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={record.short_name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <i className="bi bi-image text-secondary small" />
                          )}
                        </div>
                        <div>
                          <div className="fw-semibold" style={{ fontSize: 13.5 }}>
                            {record.programme_name}{' '}
                            <span className="badge badge-soft-primary tabular-nums ms-1">
                              {record.code}
                            </span>
                          </div>
                          <div className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                            Univ Code: {record.university_programme_code || '—'} · Est.{' '}
                            {record.established_year}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      {dept ? (
                        <span>
                          <span className="badge badge-soft-secondary tabular-nums me-1">
                            {dept.departmentCode}
                          </span>
                          {dept.departmentShortName}
                        </span>
                      ) : (
                        <span className="badge badge-soft-warning">Unmapped</span>
                      )}
                    </td>

                    <td>
                      <span className="badge badge-soft-primary me-1">{record.level}</span>
                      <span className="small">{record.degree_type}</span>
                    </td>

                    <td className="tabular-nums small">
                      {record.duration_months}m · <strong>{record.total_credits}</strong> cr
                    </td>

                    <td>
                      {record.programme_brochure?.name ? (
                        <span className="badge badge-soft-danger">
                          <i className="bi bi-file-earmark-pdf me-1" /> PDF
                        </span>
                      ) : (
                        <span className="text-secondary small">—</span>
                      )}
                    </td>

                    <td>
                      <div className="form-check form-switch m-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={record.status === 'Active'}
                          disabled={!canManage}
                          onChange={(e) => {
                            const nextStatus = e.target.checked ? 'Active' : 'Inactive';
                            onToggleProgrammeStatus(record.id, nextStatus);
                            toast.success(`${record.short_name} marked ${nextStatus}.`);
                          }}
                        />
                      </div>
                    </td>

                    <td className="text-end">
                      {canManage && (
                        <button
                          type="button"
                          className="btn btn-sm btn-light border"
                          onClick={() => {
                            setModalMode('edit');
                            setEditingProg(record);
                            setModalOpen(true);
                          }}
                        >
                          <i className="bi bi-pencil me-1" /> Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ProgrammeFormModal
        open={modalOpen}
        mode={modalMode}
        initialValues={editingProg}
        departments={departments}
        activeRole={activeRole}
        onClose={() => setModalOpen(false)}
        onSave={(payload) => {
          onSaveProgramme(payload);
          setModalOpen(false);
          toast.success(
            modalMode === 'edit'
              ? `Updated ${payload.programme_name}`
              : `Registered ${payload.programme_name}`
          );
        }}
      />
    </div>
  );
}
