import React, { useMemo } from 'react';
import { hasCapability } from '../../components/RbacGuard';
import { useToast } from '../../components/ToastProvider';

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsAnalyticsPage({
  activeRole,
  institutions = [],
  departments = [],
  programmes = [],
  facultyRegistry = [],
  allocations = [],
}) {
  const toast = useToast();
  const canExport = hasCapability(activeRole, 'canExportReports');

  const departmentSummary = useMemo(() => {
    return departments.map((d) => {
      const hod = facultyRegistry.find((f) => f.id === d.hodFacultyId);
      const deptProgs = programmes.filter((p) => p.department_id === d.id);
      const deptAllocs = allocations.filter((a) => a.departmentId === d.id);
      const totalCredits = deptProgs.reduce((acc, p) => acc + (p.total_credits || 0), 0);

      return {
        id: d.id,
        code: d.departmentCode,
        name: d.departmentName,
        type: d.departmentType,
        category: d.departmentCategory,
        status: d.status,
        hodName: hod ? hod.name : 'Unassigned',
        hodEmail: hod ? hod.officialEmail : '',
        programmeCount: deptProgs.length,
        facultyCount: deptAllocs.length,
        totalCredits,
      };
    });
  }, [departments, facultyRegistry, programmes, allocations]);

  const handleExportCsv = () => {
    if (departmentSummary.length === 0) return;
    const headers = Object.keys(departmentSummary[0]);
    const csv = [
      headers.join(','),
      ...departmentSummary.map((r) => headers.map((h) => `"${String(r[h] ?? '')}"`).join(',')),
    ].join('\n');
    downloadFile('santhigiri-department-report.csv', csv, 'text/csv;charset=utf-8;');
    toast.success('Exported department summary CSV.');
  };

  const handleExportJson = () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      exportedByRole: activeRole,
      institutions,
      departments,
      programmes,
      facultyAllocations: allocations,
    };
    downloadFile('santhigiri-platform-snapshot.json', JSON.stringify(bundle, null, 2), 'application/json');
    toast.success('Exported full JSON snapshot.');
  };

  return (
    <div>
      <div className="sc-page-header">
        <div>
          <h4 className="fw-semibold mb-1">Reports & Analytics</h4>
          <div className="text-secondary small">
            Live institutional, departmental, and programme metrics with CSV and JSON export.
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-light border"
            disabled={!canExport}
            onClick={handleExportCsv}
          >
            <i className="bi bi-download me-1" /> Export CSV
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canExport}
            onClick={handleExportJson}
          >
            <i className="bi bi-file-earmark-code me-1" /> Export JSON Snapshot
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Active Departments</div>
            <div className="fs-3 fw-bold tabular-nums">
              {departments.filter((d) => d.status === 'Active').length} / {departments.length}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Active Programmes</div>
            <div className="fs-3 fw-bold tabular-nums" style={{ color: '#2563EB' }}>
              {programmes.filter((p) => p.status === 'Active').length} / {programmes.length}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Total Programme Credits</div>
            <div className="fs-3 fw-bold tabular-nums" style={{ color: '#0F766E' }}>
              {programmes.reduce((sum, p) => sum + (p.total_credits || 0), 0)}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="sc-kpi-card">
            <div className="text-secondary" style={{ fontSize: 12 }}>Total Weekly Faculty Hrs</div>
            <div className="fs-3 fw-bold tabular-nums" style={{ color: '#7C3AED' }}>
              {allocations.reduce((sum, a) => sum + (a.workloadHours || 0), 0)}
            </div>
          </div>
        </div>
      </div>

      <div className="sc-card">
        <div className="px-3 py-2 border-bottom fw-semibold small">
          Department & Programme Summary Report
        </div>
        <div className="table-responsive">
          <table className="table sc-table mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Department</th>
                <th>Type</th>
                <th>HOD</th>
                <th className="text-end">Programmes</th>
                <th className="text-end">Allocated Faculty</th>
                <th className="text-end">Total Credits</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {departmentSummary.map((row) => (
                <tr key={row.id}>
                  <td>
                    <span className="badge badge-soft-primary tabular-nums">{row.code}</span>
                  </td>
                  <td className="fw-medium">{row.name}</td>
                  <td>
                    <span className="badge badge-soft-secondary">{row.type}</span>
                  </td>
                  <td>{row.hodName}</td>
                  <td className="text-end tabular-nums">{row.programmeCount}</td>
                  <td className="text-end tabular-nums">{row.facultyCount}</td>
                  <td className="text-end tabular-nums">{row.totalCredits}</td>
                  <td>
                    <span
                      className={`badge ${
                        row.status === 'Active'
                          ? 'badge-soft-success'
                          : 'badge-soft-secondary'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
