import React, { useMemo, useState } from 'react';
import RbacGuard, { hasCapability } from '../../components/RbacGuard';
import { useToast } from '../../components/ToastProvider';

function makeAvatar(name) {
  const initials = (name || 'SC')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#2563EB"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="600" fill="#FFFFFF">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function FacultyAllocationPage({
  activeRole,
  facultyRegistry = [],
  departments = [],
  programmes = [],
  allocations = [],
  onAddAllocation,
  onAddFaculty,
  onUpdateAllocation,
  onUpdateFaculty,
  onRemoveAllocation,
}) {
  const toast = useToast();
  const canAllocate = hasCapability(activeRole, 'canAllocateFaculty');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingAllocId, setEditingAllocId] = useState(null);

  const [facultyId, setFacultyId] = useState('');
  const [facultyName, setFacultyName] = useState('');
  const [facultyDesignation, setFacultyDesignation] = useState('');
  const [facultyEmail, setFacultyEmail] = useState('');
  const [facultyPhone, setFacultyPhone] = useState('');

  const [departmentId, setDepartmentId] = useState('');
  const [programmeId, setProgrammeId] = useState('');
  const [roleInDept, setRoleInDept] = useState('');
  const [workloadHours, setWorkloadHours] = useState(16);
  const [errors, setErrors] = useState({});

  const filteredAllocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allocations.filter((a) => {
      if (deptFilter !== 'All' && a.departmentId !== deptFilter) return false;
      if (!q) return true;
      const fac = facultyRegistry.find((f) => f.id === a.facultyId);
      return (
        fac?.name.toLowerCase().includes(q) ||
        fac?.employeeCode.toLowerCase().includes(q) ||
        a.roleInDept.toLowerCase().includes(q)
      );
    });
  }, [allocations, deptFilter, search, facultyRegistry]);

  const openAddModal = () => {
    setModalMode('add');
    setEditingAllocId(null);
    setFacultyId('');
    setFacultyName('');
    setFacultyDesignation('Assistant Professor');
    setFacultyEmail('');
    setFacultyPhone('');
    setDepartmentId(departments[0]?.id || '');
    setProgrammeId('');
    setRoleInDept('');
    setWorkloadHours(16);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const fac = facultyRegistry.find((f) => f.id === record.facultyId);
    setModalMode('edit');
    setEditingAllocId(record.id);
    setFacultyId(record.facultyId);
    setFacultyName(fac?.name || '');
    setFacultyDesignation(fac?.designation || '');
    setFacultyEmail(fac?.officialEmail || '');
    setFacultyPhone(fac?.contactNumber || '');
    setDepartmentId(record.departmentId);
    setProgrammeId(record.programmeId || '');
    setRoleInDept(record.roleInDept);
    setWorkloadHours(record.workloadHours);
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!facultyName.trim()) nextErrors.facultyName = 'Faculty member name is required';
    if (!facultyDesignation.trim()) nextErrors.facultyDesignation = 'Designation is required';
    if (!facultyEmail.includes('@')) nextErrors.facultyEmail = 'Enter a valid email';
    if (!departmentId) nextErrors.departmentId = 'Select a department';
    if (!roleInDept.trim()) nextErrors.roleInDept = 'Enter role';
    if (!workloadHours || Number(workloadHours) < 1) nextErrors.workloadHours = 'Invalid hours';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (modalMode === 'edit') {
      const existingFac = facultyRegistry.find((f) => f.id === facultyId);
      if (existingFac && onUpdateFaculty) {
        onUpdateFaculty({
          ...existingFac,
          name: facultyName.trim(),
          designation: facultyDesignation.trim(),
          officialEmail: facultyEmail.trim(),
          contactNumber: facultyPhone.trim(),
          departmentId,
        });
      }
      onUpdateAllocation?.({
        id: editingAllocId,
        facultyId,
        departmentId,
        programmeId: programmeId || null,
        roleInDept: roleInDept.trim(),
        workloadHours: Number(workloadHours),
      });
      toast.success('Faculty details and allocation updated.');
    } else {
      const newFacultyId = `fac-${Date.now()}`;
      const nextCode = `SCF${101 + facultyRegistry.length}`;
      onAddFaculty?.({
        id: newFacultyId,
        employeeCode: nextCode,
        name: facultyName.trim(),
        designation: facultyDesignation.trim(),
        qualification: '',
        departmentId,
        officialEmail: facultyEmail.trim(),
        contactNumber: facultyPhone.trim(),
        status: 'Active',
        avatar: makeAvatar(facultyName),
      });
      onAddAllocation({
        id: `alloc-${Date.now()}`,
        facultyId: newFacultyId,
        departmentId,
        programmeId: programmeId || null,
        roleInDept: roleInDept.trim(),
        workloadHours: Number(workloadHours),
      });
      toast.success('Faculty registered and allocated.');
    }

    setModalOpen(false);
  };

  return (
    <div>
      <div className="sc-page-header">
        <div>
          <h4 className="fw-semibold mb-1">Faculty Registration and Allocation</h4>
          <div className="text-secondary small">
            Register faculty members and allocate them across departments and programmes.
          </div>
        </div>

        {canAllocate && (
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <i className="bi bi-plus-lg me-1" /> Register Faculty
          </button>
        )}
      </div>

      <RbacGuard role={activeRole} capability="canAllocateFaculty" showNotice />

      <div className="sc-card p-3 mb-3">
        <div className="d-flex flex-wrap gap-2">
          <div className="input-group input-group-sm" style={{ width: 260 }}>
            <span className="input-group-text bg-white">
              <i className="bi bi-search text-secondary" />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search faculty name, code, or role..."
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
        </div>
      </div>

      <div className="sc-table-wrap">
        <div className="table-responsive">
          <table className="table sc-table">
            <thead>
              <tr>
                <th>Faculty Member</th>
                <th>Department</th>
                <th>Mapped Programme</th>
                <th>Role in Department</th>
                <th className="text-end">Workload (hrs/wk)</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAllocations.map((record) => {
                const fac = facultyRegistry.find((f) => f.id === record.facultyId);
                const dept = departments.find((d) => d.id === record.departmentId);
                const prog = programmes.find((p) => p.id === record.programmeId);

                return (
                  <tr key={record.id}>
                    <td>
                      {fac ? (
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={fac.avatar}
                            alt={fac.name}
                            className="rounded-circle"
                            width={32}
                            height={32}
                          />
                          <div>
                            <div className="fw-semibold">{fac.name}</div>
                            <div className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                              {fac.employeeCode} · {fac.designation}
                            </div>
                          </div>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      {dept ? (
                        <div className="d-flex align-items-center gap-2">
                          <span className="badge badge-soft-primary tabular-nums">
                            {dept.departmentCode}
                          </span>
                          <span>{dept.departmentShortName}</span>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      {prog ? (
                        <span className="badge badge-soft-secondary tabular-nums">
                          {prog.code}
                        </span>
                      ) : (
                        <span className="text-secondary small">Department-wide</span>
                      )}
                    </td>
                    <td>{record.roleInDept}</td>
                    <td className="text-end tabular-nums fw-semibold">{record.workloadHours}</td>
                    <td className="text-end">
                      {canAllocate && (
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-light border"
                            title="Edit faculty details"
                            onClick={() => openEditModal(record)}
                          >
                            <i className="bi bi-pencil me-1" /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            title="Remove allocation"
                            onClick={() => {
                              onRemoveAllocation(record.id);
                              toast.success('Allocation removed.');
                            }}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <>
          <div className="sc-backdrop" onClick={() => setModalOpen(false)} />
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered">
              <form className="modal-content border-0 shadow-lg" onSubmit={handleSubmit}>
                <div className="modal-header">
                  <h6 className="modal-title fw-semibold mb-0">
                    {modalMode === 'edit'
                      ? 'Edit Faculty Details & Allocation'
                      : 'Register & Allocate Faculty'}
                  </h6>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setModalOpen(false)}
                  />
                </div>
                <div className="modal-body d-flex flex-column gap-3">
                  <div className="row g-2">
                    <div className="col-md-6">
                      <label className="form-label small fw-medium">Faculty Member *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.facultyName ? 'is-invalid' : ''}`}
                        placeholder="e.g. Dr. Rahul Nair"
                        value={facultyName}
                        onChange={(e) => setFacultyName(e.target.value)}
                      />
                      {errors.facultyName && (
                        <div className="invalid-feedback">{errors.facultyName}</div>
                      )}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-medium">Designation *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.facultyDesignation ? 'is-invalid' : ''}`}
                        placeholder="e.g. Assistant Professor"
                        value={facultyDesignation}
                        onChange={(e) => setFacultyDesignation(e.target.value)}
                      />
                      {errors.facultyDesignation && (
                        <div className="invalid-feedback">{errors.facultyDesignation}</div>
                      )}
                    </div>
                  </div>

                  <div className="row g-2">
                    <div className="col-md-6">
                      <label className="form-label small fw-medium">Official Email *</label>
                      <input
                        type="email"
                        className={`form-control ${errors.facultyEmail ? 'is-invalid' : ''}`}
                        placeholder="name@santhigiricollege.ac.in"
                        value={facultyEmail}
                        onChange={(e) => setFacultyEmail(e.target.value)}
                      />
                      {errors.facultyEmail && (
                        <div className="invalid-feedback">{errors.facultyEmail}</div>
                      )}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-medium">Contact Number</label>
                      <input
                        type="text"
                        className="form-control tabular-nums"
                        placeholder="+91 94470 00000"
                        value={facultyPhone}
                        onChange={(e) => setFacultyPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-medium">Department *</label>
                    <select
                      className={`form-select ${errors.departmentId ? 'is-invalid' : ''}`}
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.departmentName} ({d.departmentCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label small fw-medium">Programme (Optional)</label>
                    <select
                      className="form-select"
                      value={programmeId}
                      onChange={(e) => setProgrammeId(e.target.value)}
                    >
                      <option value="">Department-wide if left blank</option>
                      {programmes.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.programme_name} ({p.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label small fw-medium">Role in Department *</label>
                    <input
                      type="text"
                      className={`form-control ${errors.roleInDept ? 'is-invalid' : ''}`}
                      placeholder="e.g. Course Coordinator, Lab Mentor"
                      value={roleInDept}
                      onChange={(e) => setRoleInDept(e.target.value)}
                    />
                    {errors.roleInDept && (
                      <div className="invalid-feedback">{errors.roleInDept}</div>
                    )}
                  </div>

                  <div>
                    <label className="form-label small fw-medium">
                      Weekly Workload (Hours) *
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={40}
                      className={`form-control tabular-nums ${errors.workloadHours ? 'is-invalid' : ''}`}
                      value={workloadHours}
                      onChange={(e) => setWorkloadHours(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light border"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {modalMode === 'edit' ? 'Save Changes' : 'Register Faculty'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
