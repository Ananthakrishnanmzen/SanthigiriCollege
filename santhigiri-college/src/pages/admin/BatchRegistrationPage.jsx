import React, { useMemo, useState } from 'react';
import BatchFormModal from '../../components/BatchFormModal';
import RbacGuard, { hasCapability } from '../../components/RbacGuard';
import { useToast } from '../../components/ToastProvider';

const ADMISSION_YEARS = [2022, 2023, 2024, 2025, 2026, 2027, 2028];
const BATCH_STATUSES = ['Upcoming', 'Active', 'Completed', 'Discontinued'];

const STATUS_BADGE_MAP = {
  Upcoming: 'badge-soft-primary',
  Active: 'badge-soft-success',
  Completed: 'badge-soft-secondary',
  Discontinued: 'badge-soft-danger',
};

export default function BatchRegistrationPage({
  activeRole,
  batches = [],
  programmes = [],
  departments = [],
  onSaveBatch,
}) {
  const toast = useToast();
  const canManage = hasCapability(activeRole, 'canManageBatches');

  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('All');
  const [programmeFilter, setProgrammeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingBatch, setEditingBatch] = useState(null);

  const kpis = useMemo(() => {
    return {
      total: batches.length,
      upcoming: batches.filter((b) => b.status === 'Upcoming').length,
      active: batches.filter((b) => b.status === 'Active').length,
      completed: batches.filter((b) => b.status === 'Completed').length,
    };
  }, [batches]);

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((b) => {
      if (yearFilter !== 'All' && String(b.admissionYear) !== yearFilter) return false;
      if (programmeFilter !== 'All' && b.programmeId !== programmeFilter) return false;
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.batchCode.toLowerCase().includes(q) ||
        b.batchName.toLowerCase().includes(q)
      );
    });
  }, [batches, search, yearFilter, programmeFilter, statusFilter]);

  return (
    <div>
      <div className="sc-page-header">
        <div>
          <h4 className="fw-semibold mb-1">Batch Registration</h4>
          <div className="text-secondary small">
            Register student admission batches, link them to programmes & departments, and track batch lifecycle status.
          </div>
        </div>

        {canManage && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setModalMode('add');
              setEditingBatch(null);
              setModalOpen(true);
            }}
          >
            <i className="bi bi-plus-lg me-1" /> Register Batch
          </button>
        )}
      </div>

      <RbacGuard role={activeRole} capability="canManageBatches" showNotice />

      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Total Batches</div>
            <div className="fs-3 fw-bold tabular-nums">{kpis.total}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Upcoming</div>
            <div className="fs-3 fw-bold tabular-nums" style={{ color: '#2563EB' }}>
              {kpis.upcoming}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Active</div>
            <div className="fs-3 fw-bold tabular-nums" style={{ color: '#16A34A' }}>
              {kpis.active}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Completed</div>
            <div className="fs-3 fw-bold tabular-nums text-secondary">
              {kpis.completed}
            </div>
          </div>
        </div>
      </div>

      <div className="sc-card p-3 mb-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="d-flex flex-wrap gap-2">
            <div className="input-group input-group-sm" style={{ width: 230 }}>
              <span className="input-group-text bg-white">
                <i className="bi bi-search text-secondary" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search batch code or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select form-select-sm tabular-nums"
              style={{ width: 145 }}
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="All">All Years</option>
              {ADMISSION_YEARS.map((yr) => (
                <option key={yr} value={String(yr)}>{yr}</option>
              ))}
            </select>

            <select
              className="form-select form-select-sm"
              style={{ width: 210 }}
              value={programmeFilter}
              onChange={(e) => setProgrammeFilter(e.target.value)}
            >
              <option value="All">All Programmes</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.short_name}
                </option>
              ))}
            </select>

            <select
              className="form-select form-select-sm"
              style={{ width: 150 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {BATCH_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <span className="text-secondary small tabular-nums">
            Showing {filteredBatches.length} of {batches.length} batches
          </span>
        </div>
      </div>

      <div className="sc-table-wrap">
        <div className="table-responsive">
          <table className="table sc-table">
            <thead>
              <tr>
                <th>Batch Code & Name</th>
                <th>Admission Year</th>
                <th>Programme</th>
                <th>Department</th>
                <th>Batch Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-secondary py-4 small">
                    No batches match the current filters.
                  </td>
                </tr>
              ) : (
                filteredBatches.map((record) => {
                  const prog = programmes.find((p) => p.id === record.programmeId);
                  const dept = departments.find((d) => d.id === record.departmentId);

                  return (
                    <tr key={record.id}>
                      <td>
                        <div className="fw-semibold" style={{ fontSize: 13.5 }}>
                          {record.batchName}{' '}
                          <span className="badge badge-soft-primary tabular-nums ms-1">
                            {record.batchCode}
                          </span>
                        </div>
                        {record.description && (
                          <div className="text-secondary" style={{ fontSize: 12 }}>
                            {record.description}
                          </div>
                        )}
                      </td>

                      <td className="tabular-nums fw-medium">{record.admissionYear}</td>

                      <td>
                        {prog ? (
                          <span>
                            <span className="badge badge-soft-secondary tabular-nums me-1">
                              {prog.code}
                            </span>
                            {prog.short_name}
                          </span>
                        ) : (
                          '—'
                        )}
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
                          '—'
                        )}
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            STATUS_BADGE_MAP[record.status] || 'badge-soft-secondary'
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>

                      <td className="text-end">
                        {canManage && (
                          <button
                            type="button"
                            className="btn btn-sm btn-light border"
                            onClick={() => {
                              setModalMode('edit');
                              setEditingBatch(record);
                              setModalOpen(true);
                            }}
                          >
                            <i className="bi bi-pencil me-1" /> Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <BatchFormModal
        open={modalOpen}
        mode={modalMode}
        initialValues={editingBatch}
        programmes={programmes}
        departments={departments}
        existingCodes={batches.map((b) => b.batchCode)}
        onClose={() => setModalOpen(false)}
        onSave={(payload) => {
          onSaveBatch(payload);
          setModalOpen(false);
          toast.success(
            modalMode === 'edit'
              ? `Updated ${payload.batchName}`
              : `Registered ${payload.batchName}`
          );
        }}
      />
    </div>
  );
}
