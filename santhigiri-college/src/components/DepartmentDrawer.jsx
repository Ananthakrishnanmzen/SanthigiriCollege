import React, { useEffect, useState } from 'react';
import MediaUploader from './MediaUploader';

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
const STEPS = ['Basic Info', 'Contact Details', 'HOD Assignment'];

const formatCode = (v) => (v || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '');

const EMPTY_FORM = {
  departmentCode: '',
  departmentName: '',
  departmentShortName: '',
  departmentType: 'Academic',
  departmentCategory: 'Computer Science',
  establishedYear: new Date().getFullYear(),
  description: '',
  status: 'Active',
  officialEmail: '',
  contactNumber: '',
  alternateContactNumber: '',
  officeLocation: '',
  website: '',
  hodFacultyId: '',
  hodAppointmentDate: '',
};

export default function DepartmentDrawer({
  open,
  mode = 'add',
  initialValues = null,
  facultyRegistry = [],
  existingCodes = [],
  onClose,
  onSave,
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [values, setValues] = useState(EMPTY_FORM);
  const [logoValue, setLogoValue] = useState(null);
  const [errors, setErrors] = useState({});

  const selectedHod = facultyRegistry.find((f) => f.id === values.hodFacultyId) || null;

  useEffect(() => {
    if (open) {
      setCurrentStep(0);
      setErrors({});
      if (mode === 'edit' && initialValues) {
        setValues({
          ...EMPTY_FORM,
          ...initialValues,
          hodFacultyId: initialValues.hodFacultyId || '',
          hodAppointmentDate: initialValues.hodAppointmentDate || '',
        });
        setLogoValue(initialValues.departmentLogo || null);
      } else {
        setValues({
          ...EMPTY_FORM,
          establishedYear: new Date().getFullYear(),
        });
        setLogoValue(null);
      }
    }
  }, [open, mode, initialValues]);

  const setField = (key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const validateStep = (step) => {
    const nextErrors = {};
    if (step === 0) {
      const code = formatCode(values.departmentCode);
      if (!code) {
        nextErrors.departmentCode = 'Code is required';
      } else if (existingCodes.some((c) => c === code && code !== initialValues?.departmentCode)) {
        nextErrors.departmentCode = 'Code already exists';
      }
      if (!values.departmentName?.trim()) nextErrors.departmentName = 'Department name is required';
      if (!values.departmentShortName?.trim()) nextErrors.departmentShortName = 'Short name is required';
      const yr = Number(values.establishedYear);
      if (!yr || yr < 1800 || yr > new Date().getFullYear()) {
        nextErrors.establishedYear = 'Enter a valid year';
      }
    }

    if (step === 1) {
      if (!values.officialEmail?.includes('@')) {
        nextErrors.officialEmail = 'Enter a valid official email';
      }
      if (!values.contactNumber?.trim()) {
        nextErrors.contactNumber = 'Enter a valid contact number';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((s) => Math.min(2, s + 1));
    }
  };

  const handleSubmit = () => {
    if (!validateStep(0)) {
      setCurrentStep(0);
      return;
    }
    if (!validateStep(1)) {
      setCurrentStep(1);
      return;
    }

    onSave({
      ...(initialValues || {}),
      id: initialValues?.id || `dept-${Date.now()}`,
      departmentCode: formatCode(values.departmentCode),
      departmentName: values.departmentName.trim(),
      departmentShortName: values.departmentShortName.trim(),
      departmentType: values.departmentType,
      departmentCategory: values.departmentCategory,
      establishedYear: Number(values.establishedYear),
      description: values.description?.trim() || '',
      departmentLogo: logoValue,
      status: values.status,
      officialEmail: values.officialEmail.trim(),
      contactNumber: values.contactNumber.trim(),
      alternateContactNumber: values.alternateContactNumber?.trim() || '',
      officeLocation: values.officeLocation?.trim() || '',
      website: values.website?.trim() || '',
      hodFacultyId: values.hodFacultyId || null,
      hodAppointmentDate: values.hodAppointmentDate || null,
    });
  };

  if (!open) return null;

  return (
    <>
      <div className="sc-backdrop" onClick={onClose} />
      <div
        className="offcanvas offcanvas-end show bg-white shadow-lg"
        tabIndex="-1"
        style={{ width: 640, maxWidth: '100vw', zIndex: 1050 }}
      >
        <div className="offcanvas-header border-bottom">
          <h6 className="offcanvas-title fw-semibold mb-0">
            {mode === 'edit'
              ? `Edit Department · ${initialValues?.departmentCode || ''}`
              : 'Add New Department'}
          </h6>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>

        <div className="offcanvas-body">
          <div className="sc-stepper">
            {STEPS.map((label, idx) => (
              <div
                key={label}
                className={`sc-step-pill ${
                  idx === currentStep ? 'active' : idx < currentStep ? 'done' : ''
                }`}
                onClick={() => setCurrentStep(idx)}
              >
                <span className="sc-step-num">{idx + 1}</span>
                <span>{label}</span>
              </div>
            ))}
          </div>

          {currentStep === 0 && (
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-medium">Department Code *</label>
                <input
                  type="text"
                  maxLength={12}
                  className={`form-control tabular-nums ${errors.departmentCode ? 'is-invalid' : ''}`}
                  placeholder="e.g. CS"
                  value={values.departmentCode}
                  onChange={(e) => setField('departmentCode', formatCode(e.target.value))}
                />
                {errors.departmentCode && <div className="invalid-feedback">{errors.departmentCode}</div>}
              </div>

              <div className="col-md-8">
                <label className="form-label small fw-medium">Department Name *</label>
                <input
                  type="text"
                  className={`form-control ${errors.departmentName ? 'is-invalid' : ''}`}
                  placeholder="e.g. Department of Computer Science"
                  value={values.departmentName}
                  onChange={(e) => setField('departmentName', e.target.value)}
                />
                {errors.departmentName && <div className="invalid-feedback">{errors.departmentName}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-medium">Department Short Name *</label>
                <input
                  type="text"
                  className={`form-control ${errors.departmentShortName ? 'is-invalid' : ''}`}
                  placeholder="e.g. Comp. Science"
                  value={values.departmentShortName}
                  onChange={(e) => setField('departmentShortName', e.target.value)}
                />
                {errors.departmentShortName && (
                  <div className="invalid-feedback">{errors.departmentShortName}</div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-medium">Established Year *</label>
                <input
                  type="number"
                  className={`form-control tabular-nums ${errors.establishedYear ? 'is-invalid' : ''}`}
                  value={values.establishedYear}
                  onChange={(e) => setField('establishedYear', e.target.value)}
                />
                {errors.establishedYear && (
                  <div className="invalid-feedback">{errors.establishedYear}</div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-medium">Department Type *</label>
                <select
                  className="form-select"
                  value={values.departmentType}
                  onChange={(e) => setField('departmentType', e.target.value)}
                >
                  {DEPARTMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-medium">Department Category *</label>
                <select
                  className="form-select"
                  value={values.departmentCategory}
                  onChange={(e) => setField('departmentCategory', e.target.value)}
                >
                  {DEPARTMENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label className="form-label small fw-medium">Department Description</label>
                <textarea
                  rows={3}
                  className="form-control"
                  placeholder="Brief overview of academic focus, labs, and services..."
                  value={values.description}
                  onChange={(e) => setField('description', e.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-medium">Department Logo (Optional)</label>
                <MediaUploader
                  variant="square"
                  label="Department Logo"
                  value={logoValue}
                  onChange={setLogoValue}
                  fallbackTitle={values.departmentShortName || values.departmentName || 'Dept'}
                  helperText="Square preview · PNG, JPG, WEBP, SVG (Max 2 MB)"
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-medium d-block">Department Status</label>
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="deptStatusSwitch"
                    checked={values.status === 'Active'}
                    onChange={(e) => setField('status', e.target.checked ? 'Active' : 'Inactive')}
                  />
                  <label className="form-check-label small" htmlFor="deptStatusSwitch">
                    {values.status}
                  </label>
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-medium">Official Department Email *</label>
                <input
                  type="email"
                  className={`form-control ${errors.officialEmail ? 'is-invalid' : ''}`}
                  placeholder="hod.cs@santhigiricollege.ac.in"
                  value={values.officialEmail}
                  onChange={(e) => setField('officialEmail', e.target.value)}
                />
                {errors.officialEmail && <div className="invalid-feedback">{errors.officialEmail}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-medium">Department Contact Number *</label>
                <input
                  type="text"
                  className={`form-control tabular-nums ${errors.contactNumber ? 'is-invalid' : ''}`}
                  placeholder="+91 4862 273110"
                  value={values.contactNumber}
                  onChange={(e) => setField('contactNumber', e.target.value)}
                />
                {errors.contactNumber && <div className="invalid-feedback">{errors.contactNumber}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-medium">Alternate Contact Number</label>
                <input
                  type="text"
                  className="form-control tabular-nums"
                  placeholder="Optional"
                  value={values.alternateContactNumber}
                  onChange={(e) => setField('alternateContactNumber', e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-medium">Office Location</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Block A, 2nd Floor, Room 204"
                  value={values.officeLocation}
                  onChange={(e) => setField('officeLocation', e.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-medium">Department Website</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://www.santhigiricollege.ac.in/departments/cs"
                  value={values.website}
                  onChange={(e) => setField('website', e.target.value)}
                />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="d-flex flex-column gap-3">
              <div className="alert alert-info py-2 px-3 small mb-0">
                <div className="fw-semibold">
                  <i className="bi bi-info-circle-fill me-1" /> Faculty Registry Selection
                </div>
                <div>
                  Select an existing faculty member from the Faculty Registry. Official email and contact number auto-fill read-only.
                </div>
              </div>

              <div>
                <label className="form-label small fw-medium">Head of Department (HOD)</label>
                <select
                  className="form-select"
                  value={values.hodFacultyId}
                  onChange={(e) => setField('hodFacultyId', e.target.value)}
                >
                  <option value="">— Unassigned (Select from Faculty Registry) —</option>
                  {facultyRegistry.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.employeeCode}) — {f.designation}
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">HOD Official Email (Auto-filled)</label>
                  <input
                    type="text"
                    className="form-control bg-light"
                    readOnly
                    disabled
                    value={selectedHod?.officialEmail || '—'}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">HOD Contact Number (Auto-filled)</label>
                  <input
                    type="text"
                    className="form-control bg-light tabular-nums"
                    readOnly
                    disabled
                    value={selectedHod?.contactNumber || '—'}
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-medium">HOD Appointment Date (Optional)</label>
                <input
                  type="date"
                  className="form-control tabular-nums"
                  value={values.hodAppointmentDate}
                  onChange={(e) => setField('hodAppointmentDate', e.target.value)}
                />
              </div>

              {selectedHod && (
                <div className="sc-card p-3 d-flex align-items-center gap-3 bg-light">
                  <img
                    src={selectedHod.avatar}
                    alt={selectedHod.name}
                    className="rounded-circle flex-shrink-0"
                    width={44}
                    height={44}
                  />
                  <div>
                    <div className="fw-semibold" style={{ fontSize: 13.5 }}>
                      {selectedHod.name}
                    </div>
                    <div className="text-secondary small">
                      {selectedHod.designation} · {selectedHod.qualification}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="offcanvas-header border-top justify-content-between">
          <button type="button" className="btn btn-light border" onClick={onClose}>
            Cancel
          </button>
          <div className="d-flex gap-2">
            {currentStep > 0 && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setCurrentStep((s) => s - 1)}
              >
                Back
              </button>
            )}
            {currentStep < 2 ? (
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                Save & Continue
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleSubmit}>
                {mode === 'edit' ? 'Update Department' : 'Create Department'}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
