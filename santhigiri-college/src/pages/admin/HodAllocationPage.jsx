import React, { useState } from 'react';
import RbacGuard, { hasCapability } from '../../components/RbacGuard';
import { useToast } from '../../components/ToastProvider';

export default function HodAllocationPage({
  activeRole,
  departments = [],
  facultyRegistry = [],
  onAssignHod,
}) {
  const toast = useToast();
  const canAllocate = hasCapability(activeRole, 'canAllocateHod');
  const [selectedDept, setSelectedDept] = useState(null);
  const [hodFacultyId, setHodFacultyId] = useState('');
  const [hodAppointmentDate, setHodAppointmentDate] = useState('');

  const selectedFaculty = facultyRegistry.find((f) => f.id === hodFacultyId) || null;

  const openAssignModal = (dept) => {
    setSelectedDept(dept);
    setHodFacultyId(dept.hodFacultyId || '');
    setHodAppointmentDate(dept.hodAppointmentDate || '');
  };

  const handleSave = (e) => {
    e.preventDefault();
    onAssignHod(selectedDept.id, hodFacultyId || null, hodAppointmentDate || null);
    toast.success(`Updated HOD assignment for ${selectedDept.departmentShortName}.`);
    setSelectedDept(null);
  };

  return (
    <div>
      <div className="sc-page-header">
        <div>
          <h4 className="fw-semibold mb-1">HOD Allocation</h4>
          <div className="text-secondary small">
            Assign Heads of Department strictly from the existing Faculty Registry with read-only contact auto-fill.
          </div>
        </div>
      </div>

      <RbacGuard role={activeRole} capability="canAllocateHod" showNotice />

      <div className="sc-table-wrap">
        <div className="table-responsive">
          <table className="table sc-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Assigned HOD</th>
                <th>HOD Official Email</th>
                <th>HOD Contact</th>
                <th>Appointment Date</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((record) => {
                const hod = facultyRegistry.find((f) => f.id === record.hodFacultyId);
                return (
                  <tr key={record.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge badge-soft-primary tabular-nums">
                          {record.departmentCode}
                        </span>
                        <div>
                          <div className="fw-semibold">{record.departmentName}</div>
                          <div className="text-secondary" style={{ fontSize: 12 }}>
                            {record.departmentType}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {hod ? (
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={hod.avatar}
                            alt={hod.name}
                            className="rounded-circle"
                            width={32}
                            height={32}
                          />
                          <div>
                            <div className="fw-medium">{hod.name}</div>
                            <div className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                              {hod.employeeCode} · {hod.designation}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="badge badge-soft-warning">
                          <i className="bi bi-exclamation-triangle me-1" /> Unassigned
                        </span>
                      )}
                    </td>
                    <td>{hod ? hod.officialEmail : '—'}</td>
                    <td className="tabular-nums">{hod ? hod.contactNumber : '—'}</td>
                    <td className="tabular-nums">{record.hodAppointmentDate || '—'}</td>
                    <td className="text-end">
                      {canAllocate && (
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            record.hodFacultyId ? 'btn-light border' : 'btn-primary'
                          }`}
                          onClick={() => openAssignModal(record)}
                        >
                          <i className="bi bi-person-badge me-1" />
                          {record.hodFacultyId ? 'Reassign' : 'Assign HOD'}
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

      {selectedDept && (
        <>
          <div className="sc-backdrop" onClick={() => setSelectedDept(null)} />
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered">
              <form className="modal-content border-0 shadow-lg" onSubmit={handleSave}>
                <div className="modal-header">
                  <h6 className="modal-title fw-semibold mb-0">
                    HOD Assignment · {selectedDept.departmentName}
                  </h6>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setSelectedDept(null)}
                  />
                </div>
                <div className="modal-body d-flex flex-column gap-3">
                  <div className="alert alert-info py-2 px-3 small mb-0">
                    <div className="fw-semibold">
                      <i className="bi bi-info-circle-fill me-1" /> Select from Faculty Registry
                    </div>
                    <div>
                      Email and contact number are read-only and auto-filled from the selected faculty profile.
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-medium">Select Faculty Member</label>
                    <select
                      className="form-select"
                      value={hodFacultyId}
                      onChange={(e) => setHodFacultyId(e.target.value)}
                    >
                      <option value="">— Unassigned —</option>
                      {facultyRegistry.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.employeeCode}) — {f.designation}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label small fw-medium">
                      HOD Official Email (Read-only)
                    </label>
                    <input
                      type="text"
                      className="form-control bg-light"
                      readOnly
                      disabled
                      value={selectedFaculty?.officialEmail || '—'}
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-medium">
                      HOD Contact Number (Read-only)
                    </label>
                    <input
                      type="text"
                      className="form-control bg-light tabular-nums"
                      readOnly
                      disabled
                      value={selectedFaculty?.contactNumber || '—'}
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-medium">
                      HOD Appointment Date (Optional)
                    </label>
                    <input
                      type="date"
                      className="form-control tabular-nums"
                      value={hodAppointmentDate}
                      onChange={(e) => setHodAppointmentDate(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light border"
                    onClick={() => setSelectedDept(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Assignment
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
