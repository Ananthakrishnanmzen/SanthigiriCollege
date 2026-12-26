import React from 'react';

export const ROLE_CAPABILITIES = {
  Admin: { canEditInstitution: true, canManageDepartments: true, canManageBatches: true, canAllocateHod: true, canAllocateFaculty: true, canManageProgrammes: true, canExportReports: true, canManageRoles: true },
  Principal: { canEditInstitution: true, canManageDepartments: true, canManageBatches: true, canAllocateHod: true, canAllocateFaculty: true, canManageProgrammes: true, canExportReports: true, canManageRoles: false },
  Administrator: { canEditInstitution: true, canManageDepartments: true, canManageBatches: true, canAllocateHod: true, canAllocateFaculty: true, canManageProgrammes: true, canExportReports: true, canManageRoles: false },
  HOD: { canEditInstitution: false, canManageDepartments: true, canManageBatches: true, canAllocateHod: false, canAllocateFaculty: true, canManageProgrammes: true, canExportReports: true, canManageRoles: false },
  Faculty: { canEditInstitution: false, canManageDepartments: false, canManageBatches: false, canAllocateHod: false, canAllocateFaculty: false, canManageProgrammes: false, canExportReports: false, canManageRoles: false },
  Tutor: { canEditInstitution: false, canManageDepartments: false, canManageBatches: false, canAllocateHod: false, canAllocateFaculty: false, canManageProgrammes: false, canExportReports: false, canManageRoles: false },
  Student: { canEditInstitution: false, canManageDepartments: false, canManageBatches: false, canAllocateHod: false, canAllocateFaculty: false, canManageProgrammes: false, canExportReports: false, canManageRoles: false },
  Parent: { canEditInstitution: false, canManageDepartments: false, canManageBatches: false, canAllocateHod: false, canAllocateFaculty: false, canManageProgrammes: false, canExportReports: false, canManageRoles: false },
  'NAAC Coordinator': { canEditInstitution: false, canManageDepartments: false, canManageBatches: false, canAllocateHod: false, canAllocateFaculty: false, canManageProgrammes: false, canExportReports: true, canManageRoles: false },
};

export function hasCapability(role, capability) {
  // All roles currently share the Admin workspace until per-role views are configured.
  if (!capability) return true;
  return Boolean(role);
}

export default function RbacGuard({
  role,
  capability,
  children,
  fallback = null,
  showNotice = false,
}) {
  if (hasCapability(role, capability)) {
    return <>{children}</>;
  }

  if (showNotice) {
    return (
      <div className="alert alert-info d-flex align-items-start gap-2 mb-3 py-2 px-3" role="alert">
        <i className="bi bi-info-circle-fill mt-1" />
        <div className="small">
          <div className="fw-semibold">Read-only view for {role}</div>
          <div>
            Switch to an authorized role (e.g. Admin, Principal, or Administrator) in the top bar to modify records.
          </div>
        </div>
      </div>
    );
  }

  return fallback;
}
