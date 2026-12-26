import React from 'react';
import { useNavigate } from 'react-router-dom';

const ROLE_DESCRIPTIONS = {
  Admin: 'Full platform governance, institution onboarding, role policies, and system configuration.',
  Principal: 'Institutional oversight, HOD/faculty approvals, academic governance, and reports.',
  Administrator: 'Operational management of institutions, departments, programmes, and allocations.',
  HOD: 'Department-level management, faculty & programme mapping, and departmental reports.',
  Faculty: 'View assigned departments, programmes, and academic schedules.',
  Tutor: 'Mentoring view of assigned programmes, student cohorts, and academic records.',
  Student: 'Read-only access to institution overview, departments, and programme curriculum.',
  Parent: 'Read-only portal for institution details, programmes, and department contacts.',
  'NAAC Coordinator': 'Accreditation, affiliation, quality metrics, and institutional/programme reporting.',
};

export default function DashboardPage({
  activeRole,
  institutions = [],
  departments = [],
  programmes = [],
  faculty = [],
}) {
  const navigate = useNavigate();
  const primaryInst = institutions[0];
  const activeDepts = departments.filter((d) => d.status === 'Active');
  const unassignedHods = departments.filter((d) => !d.hodFacultyId);

  const kpis = [
    {
      title: 'Registered Institutions',
      value: institutions.length,
      sub: primaryInst ? `${primaryInst.collegeCode} · NAAC ${primaryInst.naacGrade}` : '—',
      icon: 'bi-bank',
      color: '#2563EB',
    },
    {
      title: 'Total Departments',
      value: departments.length,
      sub: `${activeDepts.length} Active · ${unassignedHods.length} Unassigned HOD`,
      icon: 'bi-diagram-3',
      color: '#0F766E',
    },
    {
      title: 'Mapped Programmes',
      value: programmes.length,
      sub: `${programmes.filter((p) => p.level === 'UG').length} UG · ${programmes.filter((p) => p.level === 'PG').length} PG`,
      icon: 'bi-journal-bookmark',
      color: '#7C3AED',
    },
    {
      title: 'Faculty Registry',
      value: faculty.length,
      sub: 'Read-only directory profiles',
      icon: 'bi-people',
      color: '#D97706',
    },
  ];

  return (
    <div>
      <div className="sc-page-header">
        <div>
          <h4 className="fw-semibold mb-1">
            {primaryInst?.collegeName || 'Santhigiri College Digital Platform'}
          </h4>
          <div className="text-secondary small">
            Signed in as <span className="badge badge-soft-primary">{activeRole}</span> —{' '}
            {ROLE_DESCRIPTIONS[activeRole]}
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-light border"
            onClick={() => navigate('/institution')}
          >
            Institution Setup
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/departments')}
          >
            Manage Departments <i className="bi bi-arrow-right ms-1" />
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {kpis.map((kpi) => (
          <div className="col-12 col-sm-6 col-lg-3" key={kpi.title}>
            <div className="sc-kpi-card h-100">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-secondary fw-medium" style={{ fontSize: 12.5 }}>
                  {kpi.title}
                </span>
                <i className={`bi ${kpi.icon} fs-5`} style={{ color: kpi.color }} />
              </div>
              <div className="fs-2 fw-bold lh-sm tabular-nums">{kpi.value}</div>
              <div className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                {kpi.sub}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <div className="sc-card">
            <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
              <span className="fw-semibold small">Institution Details</span>
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none p-0"
                onClick={() => navigate('/institution')}
              >
                Edit Institution
              </button>
            </div>
            <div className="p-3">
              {primaryInst ? (
                <div className="table-responsive">
                  <table className="table table-bordered table-sm small mb-0">
                    <tbody>
                      <tr>
                        <th className="bg-light" style={{ width: '32%' }}>College Code</th>
                        <td className="tabular-nums fw-semibold">{primaryInst.collegeCode}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">College Name</th>
                        <td className="fw-medium">{primaryInst.collegeName}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">College Short Name</th>
                        <td>{primaryInst.collegeShortName}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">College Type</th>
                        <td>{primaryInst.collegeType}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">Institution Category</th>
                        <td>{primaryInst.institutionCategory}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">Established Year</th>
                        <td className="tabular-nums">{primaryInst.establishedYear}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">Principal</th>
                        <td>
                          {faculty.find((f) => f.id === primaryInst.principalFacultyId)?.name || '—'}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-light">Management Trust</th>
                        <td>{primaryInst.managementTrustName || '—'}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">Affiliated University</th>
                        <td>{primaryInst.affiliatedUniversity || '—'}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">Affiliation No.</th>
                        <td className="tabular-nums">{primaryInst.universityAffiliationNumber || '—'}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">UGC Recognition</th>
                        <td>{primaryInst.ugcRecognitionDetails || '—'}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">Address</th>
                        <td className="tabular-nums">
                          {[
                            primaryInst.addressLine1,
                            primaryInst.addressLine2,
                            primaryInst.place,
                            primaryInst.district,
                            primaryInst.state,
                            primaryInst.pinCode,
                            primaryInst.country,
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-light">Website</th>
                        <td>{primaryInst.collegeWebsite || primaryInst.website || '—'}</td>
                      </tr>
                      <tr>
                        <th className="bg-light">Status</th>
                        <td>
                          <span
                            className={`badge ${
                              primaryInst.status === 'Active'
                                ? 'badge-soft-success'
                                : 'badge-soft-secondary'
                            }`}
                          >
                            {primaryInst.status}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-secondary small">No institution registered yet.</div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="sc-card h-100">
            <div className="px-3 py-2 border-bottom fw-semibold small">
              Institution Snapshot
            </div>
            <div className="p-3">
              {primaryInst ? (
                <div className="d-flex flex-column gap-3" style={{ fontSize: 13 }}>
                  <div>
                    <div className="text-secondary" style={{ fontSize: 12 }}>
                      Affiliated University
                    </div>
                    <div className="fw-medium">{primaryInst.affiliatedUniversity}</div>
                  </div>
                  <div>
                    <div className="text-secondary" style={{ fontSize: 12 }}>
                      Location & PIN
                    </div>
                    <div className="tabular-nums">
                      {primaryInst.place}, {primaryInst.district}, {primaryInst.state} —{' '}
                      {primaryInst.pinCode}
                    </div>
                  </div>
                  <div>
                    <div className="text-secondary" style={{ fontSize: 12 }}>
                      Official Contact
                    </div>
                    <div className="tabular-nums">{primaryInst.officialContactNumber}</div>
                    <div>{primaryInst.officialEmail}</div>
                  </div>
                  <div className="d-flex gap-2 flex-wrap">
                    <span className="badge badge-soft-primary tabular-nums">
                      AISHE: {primaryInst.aisheCode || '—'}
                    </span>
                    <span className="badge badge-soft-success">
                      NAAC: {primaryInst.naacGrade}
                    </span>
                    <span className="badge badge-soft-secondary">
                      NIRF: {primaryInst.nirfParticipation}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-secondary small">No institution registered yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
