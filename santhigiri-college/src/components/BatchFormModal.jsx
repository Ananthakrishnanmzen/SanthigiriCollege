import React, { useEffect, useState } from 'react';

const ADMISSION_YEARS = [2022, 2023, 2024, 2025, 2026, 2027, 2028];
const BATCH_STATUSES = ['Upcoming', 'Active', 'Completed', 'Discontinued'];
const formatCode = (v) => (v || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '');

const EMPTY_BATCH = {
  batchCode: '',
  batchName: '',
  admissionYear: 2026,
  programmeId: '',
  departmentId: '',
  description: '',
  status: 'Upcoming',
};

export default function BatchFormModal({
  open,
  mode = 'add',
  initialValues = null,
  programmes = [],
  departments = [],
  existingCodes = [],
  onClose,
  onSave,
}) {
  const [values, setValues] = useState(EMPTY_BATCH);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setErrors({});
      if (mode === 'edit' && initialValues) {
        setValues({ ...EMPTY_BATCH, ...initialValues });
      } else {
        const firstProg = programmes[0];
        setValues({
          ...EMPTY_BATCH,
          admissionYear: new Date().getFullYear(),
          programmeId: firstProg?.id || '',
          departmentId: firstProg?.department_id || departments[0]?.id || '',
          status: 'Upcoming',
        });
      }
    }
  }, [open, mode, initialValues, programmes, departments]);

  const setField = (key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleProgrammeChange = (progId) => {
    const selectedProg = programmes.find((p) => p.id === progId);
    setValues((prev) => ({
      ...prev,
      programmeId: progId,
      departmentId: selectedProg?.department_id || prev.departmentId,
    }));
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.programmeId;
      if (selectedProg?.department_id) delete copy.departmentId;
      return copy;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    const code = formatCode(values.batchCode);

    if (!code) {
      nextErrors.batchCode = 'Batch Code is required';
    } else if (existingCodes.some((c) => c === code && code !== initialValues?.batchCode)) {
      nextErrors.batchCode = 'Batch Code already exists';
    }
    if (!values.batchName?.trim()) nextErrors.batchName = 'Batch Name is required';
    if (!values.admissionYear) nextErrors.admissionYear = 'Admission Year is required';
    if (!values.programmeId) nextErrors.programmeId = 'Programme is required';
    if (!values.departmentId) nextErrors.departmentId = 'Department is required';
    if (!values.status) nextErrors.status = 'Batch Status is required';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      ...(initialValues || {}),
      id: initialValues?.id || `batch-${Date.now()}`,
      batchCode: code,
      batchName: values.batchName.trim(),
      admissionYear: Number(values.admissionYear),
      programmeId: values.programmeId,
      departmentId: values.departmentId,
      description: values.description?.trim() || '',
      status: values.status,
    });
  };

  if (!open) return null;

  return (
    <>
      <div className="sc-backdrop" onClick={onClose} />
      <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <form className="modal-content border-0 shadow-lg" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h6 className="modal-title fw-semibold mb-0">
                {mode === 'edit'
                  ? `Edit Batch · ${initialValues?.batchCode || ''}`
                  : 'Register New Batch'}
              </h6>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>

            <div className="modal-body">
              <div className="sc-section-title">A. Basic Batch Information</div>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-medium">Batch Code *</label>
                  <input
                    type="text"
                    maxLength={20}
                    className={`form-control tabular-nums ${errors.batchCode ? 'is-invalid' : ''}`}
                    placeholder="e.g. BCA-2026"
                    value={values.batchCode}
                    onChange={(e) => setField('batchCode', formatCode(e.target.value))}
                  />
                  {errors.batchCode && <div className="invalid-feedback">{errors.batchCode}</div>}
                </div>

                <div className="col-md-8">
                  <label className="form-label small fw-medium">Batch Name *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.batchName ? 'is-invalid' : ''}`}
                    placeholder="e.g. BCA 2026–2029 Batch"
                    value={values.batchName}
                    onChange={(e) => setField('batchName', e.target.value)}
                  />
                  {errors.batchName && <div className="invalid-feedback">{errors.batchName}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">Admission Year *</label>
                  <select
                    className={`form-select tabular-nums ${errors.admissionYear ? 'is-invalid' : ''}`}
                    value={values.admissionYear}
                    onChange={(e) => setField('admissionYear', Number(e.target.value))}
                  >
                    {ADMISSION_YEARS.map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                  {errors.admissionYear && <div className="invalid-feedback">{errors.admissionYear}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">Programme *</label>
                  <select
                    className={`form-select ${errors.programmeId ? 'is-invalid' : ''}`}
                    value={values.programmeId}
                    onChange={(e) => handleProgrammeChange(e.target.value)}
                  >
                    <option value="">— Select Programme —</option>
                    {programmes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.programme_name} ({p.code})
                      </option>
                    ))}
                  </select>
                  {errors.programmeId && <div className="invalid-feedback">{errors.programmeId}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">
                    Department * <span className="text-secondary fw-normal">(Auto-filled)</span>
                  </label>
                  <select
                    className={`form-select ${errors.departmentId ? 'is-invalid' : ''}`}
                    value={values.departmentId}
                    onChange={(e) => setField('departmentId', e.target.value)}
                  >
                    <option value="">— Select Department —</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.departmentName} ({d.departmentCode})
                      </option>
                    ))}
                  </select>
                  {errors.departmentId && <div className="invalid-feedback">{errors.departmentId}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">Batch Status *</label>
                  <select
                    className={`form-select ${errors.status ? 'is-invalid' : ''}`}
                    value={values.status}
                    onChange={(e) => setField('status', e.target.value)}
                  >
                    {BATCH_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {errors.status && <div className="invalid-feedback">{errors.status}</div>}
                </div>

                <div className="col-md-8">
                  <label className="form-label small fw-medium">Batch Description</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    placeholder="Optional cohort notes, academic stream, or intake details..."
                    value={values.description}
                    onChange={(e) => setField('description', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-light border" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {mode === 'edit' ? 'Save Batch' : 'Register Batch'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
