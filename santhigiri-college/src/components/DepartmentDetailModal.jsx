import React from 'react';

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

export default function DepartmentDetailModal({
  open,
  department,
  facultyRegistry = [],
  programmes = [],
  allocations = [],
  onClose,
}) {
  if (!open || !department) return null;

  const hod = facultyRegistry.find((f) => f.id === department.hodFacultyId);
  const deptProgrammes = programmes.filter((p) => p.department_id === department.id);
  const deptAllocations = allocations.filter((a) => a.departmentId === department.id);

  const logoUrl =
    typeof department.departmentLogo === 'string'
      ? department.departmentLogo
      : department.departmentLogo?.dataUrl || null;

  return (
    <>
      <div className="sc-backdrop" onClick={onClose} />
      <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
          <div className="modal-content border-0 shadow-lg">
            <div className="modal-header">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded d-flex align-items-center justify-content-center fw-bold overflow-hidden flex-shrink-0"
                  style={{ width: 42, height: 42, background: '#EFF6FF', color: '#2563EB' }}
                >
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={department.departmentShortName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    getInitials(department.departmentShortName || department.departmentName)
                  )}
                </div>
                <div>
                  <h6 className="modal-title fw-semibold mb-1">{department.departmentName}</h6>
                  <div className="d-flex gap-1 flex-wrap">
                    <span className="badge badge-soft-primary tabular-nums">
                      {department.departmentCode}
                    </span>
                    <span className="badge badge-soft-secondary">{department.departmentType}</span>
                    <span
                      className={`badge ${
                        department.status === 'Active'
                          ? 'badge-soft-success'
                          : 'badge-soft-secondary'
                      }`}
                    >
                      {department.status}
                    </span>
                  </div>
                </div>
              </div>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>

            <div className="modal-body">
              <div className="table-responsive mb-4">
                <table className="table table-bordered table-sm small mb-0">
                  <tbody>
                    <tr>
                      <th className="bg-light w-25">Short Name</th>
                      <td>{department.departmentShortName}</td>
                      <th className="bg-light w-25">Category</th>
                      <td>{department.departmentCategory}</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Established Year</th>
                      <td className="tabular-nums">{department.establishedYear}</td>
                      <th className="bg-light">Office Location</th>
                      <td>{department.officeLocation || '—'}</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Official Email</th>
                      <td>{department.officialEmail}</td>
                      <th className="bg-light">Contact Number</th>
                      <td className="tabular-nums">{department.contactNumber}</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Alternate Contact</th>
                      <td className="tabular-nums">{department.alternateContactNumber || '—'}</td>
                      <th className="bg-light">Website</th>
                      <td>{department.website || '—'}</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Description</th>
                      <td colSpan={3}>{department.description || '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="sc-section-title">Head of Department (HOD)</div>
              {hod ? (
                <div className="sc-card p-3 d-flex align-items-center gap-3 mb-4">
                  <img
                    src={hod.avatar}
                    alt={hod.name}
                    className="rounded-circle flex-shrink-0"
                    width={44}
                    height={44}
                  />
                  <div className="flex-grow-1">
                    <div className="fw-semibold">
                      {hod.name}{' '}
                      <span className="text-secondary fw-normal tabular-nums small">
                        ({hod.employeeCode})
                      </span>
                    </div>
                    <div className="text-secondary small">
                      {hod.designation} · {hod.officialEmail} ·{' '}
                      <span className="tabular-nums">{hod.contactNumber}</span>
                    </div>
                  </div>
                  <span className="badge badge-soft-primary tabular-nums">
                    Appointed: {department.hodAppointmentDate || '—'}
                  </span>
                </div>
              ) : (
                <div className="mb-4">
                  <span className="badge badge-soft-warning">No HOD Assigned</span>
                </div>
              )}

              <div className="sc-section-title tabular-nums">
                Mapped Programmes ({deptProgrammes.length}) · Assigned Faculty ({deptAllocations.length})
              </div>
              {deptProgrammes.length === 0 ? (
                <div className="text-secondary small">
                  No programmes mapped to this department yet.
                </div>
              ) : (
                <ul className="list-group list-group-flush border rounded">
                  {deptProgrammes.map((prog) => (
                    <li
                      key={prog.id}
                      className="list-group-item d-flex justify-content-between align-items-center py-2 px-3 small"
                    >
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge badge-soft-primary tabular-nums">{prog.code}</span>
                        <span className="fw-medium">{prog.programme_name}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge badge-soft-secondary">{prog.level}</span>
                        <span className="text-secondary tabular-nums">
                          {prog.total_credits} credits
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
