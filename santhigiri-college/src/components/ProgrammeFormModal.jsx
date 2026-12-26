import React, { useEffect, useState } from 'react';
import MediaUploader from './MediaUploader';

const PROGRAMME_LEVELS = ['UG', 'PG', 'Diploma', 'Ph.D.'];
const DEGREE_TYPES = ['B.Sc.', 'BCA', 'B.Com.', 'BBA', 'B.A.', 'M.Sc.', 'MCA', 'MBA', 'MSW', 'M.Com.', 'PG Diploma', 'Ph.D.'];
const QUALIFICATIONS = [
  { id: 'qual_10_2', label: '10+2 / Higher Secondary (HSE / CBSE / ISC)' },
  { id: 'qual_ug_any', label: 'Bachelor’s Degree (Any Discipline, min 50%)' },
  { id: 'qual_ug_cs', label: 'Bachelor’s Degree in CS / IT / Mathematics' },
  { id: 'qual_pg', label: 'Master’s Degree with 55% aggregate' },
  { id: 'qual_diploma', label: '10th / SSLC or Equivalent' },
];
const ADMISSION_METHODS = [
  { id: 'adm_merit', label: 'University Centralized Merit Allotment (CAP)' },
  { id: 'adm_mgmt', label: 'Management Quota + Personal Interview' },
  { id: 'adm_entrance', label: 'State / National Entrance Score (LBS / KMAT / CAT)' },
  { id: 'adm_direct', label: 'Direct Institutional Admission' },
];

const formatCode = (v) => (v || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '');

const EMPTY_FORM = {
  department_id: '',
  programme_name: '',
  short_name: '',
  code: '',
  university_programme_code: '',
  level: 'UG',
  degree_type: 'B.Sc.',
  specialization: '',
  description: '',
  established_year: new Date().getFullYear(),
  status: 'Active',
  duration_months: 36,
  total_credits: 120,
  eligibility_criteria: '',
  minimum_qualification_id: QUALIFICATIONS[0].id,
  admission_method_id: ADMISSION_METHODS[0].id,
  entrance_exam_required: false,
  career_opportunities: '',
};

export default function ProgrammeFormModal({
  open,
  mode = 'add',
  initialValues = null,
  departments = [],
  activeRole = 'Admin',
  onClose,
  onSave,
}) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [programmeImage, setProgrammeImage] = useState(null);
  const [programmeBrochure, setProgrammeBrochure] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setErrors({});
      if (mode === 'edit' && initialValues) {
        setValues({ ...EMPTY_FORM, ...initialValues });
        setProgrammeImage(initialValues.programme_image || null);
        setProgrammeBrochure(initialValues.programme_brochure || null);
      } else {
        setValues({
          ...EMPTY_FORM,
          department_id: departments[0]?.id || '',
          established_year: new Date().getFullYear(),
        });
        setProgrammeImage(null);
        setProgrammeBrochure(null);
      }
    }
  }, [open, mode, initialValues, departments]);

  const setField = (key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!values.department_id) nextErrors.department_id = 'Select a department';
    if (!values.programme_name?.trim()) nextErrors.programme_name = 'Programme name is required';
    if (!values.short_name?.trim()) nextErrors.short_name = 'Short name is required';
    if (!formatCode(values.code)) nextErrors.code = 'Code is required';
    if (!values.duration_months || Number(values.duration_months) < 6) {
      nextErrors.duration_months = 'Enter valid duration';
    }
    if (!values.total_credits || Number(values.total_credits) < 10) {
      nextErrors.total_credits = 'Enter valid credits';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const nowIso = new Date().toISOString();
    const actorId = `role:${activeRole.toLowerCase().replace(/\s+/g, '_')}`;

    onSave({
      ...(initialValues || {}),
      id: initialValues?.id || `prog-${Date.now()}`,
      department_id: values.department_id,
      programme_name: values.programme_name.trim(),
      short_name: values.short_name.trim(),
      code: formatCode(values.code),
      university_programme_code: formatCode(values.university_programme_code || ''),
      level: values.level,
      degree_type: values.degree_type,
      specialization: values.specialization?.trim() || '',
      description: values.description?.trim() || '',
      established_year: Number(values.established_year),
      status: values.status,
      duration_months: Number(values.duration_months),
      total_credits: Number(values.total_credits),
      eligibility_criteria: values.eligibility_criteria?.trim() || '',
      minimum_qualification_id: values.minimum_qualification_id,
      admission_method_id: values.admission_method_id,
      entrance_exam_required: Boolean(values.entrance_exam_required),
      programme_image: programmeImage,
      programme_brochure: programmeBrochure,
      career_opportunities: values.career_opportunities?.trim() || '',
      created_by_id: initialValues?.created_by_id || actorId,
      updated_by_id: actorId,
      created_at: initialValues?.created_at || nowIso,
    });
  };

  if (!open) return null;

  return (
    <>
      <div className="sc-backdrop" onClick={onClose} />
      <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
          <form className="modal-content border-0 shadow-lg" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h6 className="modal-title fw-semibold mb-0">
                {mode === 'edit'
                  ? `Edit Programme · ${initialValues?.code}`
                  : 'Register & Map Programme'}
              </h6>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>

            <div className="modal-body">
              <div className="sc-section-title">Core Programme Identity (Fields 1–10)</div>
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">1. Department *</label>
                  <select
                    className={`form-select ${errors.department_id ? 'is-invalid' : ''}`}
                    value={values.department_id}
                    onChange={(e) => setField('department_id', e.target.value)}
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.departmentName} ({d.departmentCode})
                      </option>
                    ))}
                  </select>
                  {errors.department_id && <div className="invalid-feedback">{errors.department_id}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">2. Programme Name *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.programme_name ? 'is-invalid' : ''}`}
                    placeholder="e.g. Bachelor of Computer Applications"
                    value={values.programme_name}
                    onChange={(e) => setField('programme_name', e.target.value)}
                  />
                  {errors.programme_name && <div className="invalid-feedback">{errors.programme_name}</div>}
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-medium">3. Short Name *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.short_name ? 'is-invalid' : ''}`}
                    placeholder="e.g. BCA"
                    value={values.short_name}
                    onChange={(e) => setField('short_name', e.target.value)}
                  />
                  {errors.short_name && <div className="invalid-feedback">{errors.short_name}</div>}
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-medium">4. Code *</label>
                  <input
                    type="text"
                    className={`form-control tabular-nums ${errors.code ? 'is-invalid' : ''}`}
                    placeholder="e.g. BCA"
                    value={values.code}
                    onChange={(e) => setField('code', formatCode(e.target.value))}
                  />
                  {errors.code && <div className="invalid-feedback">{errors.code}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">5. University Programme Code</label>
                  <input
                    type="text"
                    className="form-control tabular-nums"
                    placeholder="e.g. MGU-UG-BCA-101"
                    value={values.university_programme_code}
                    onChange={(e) => setField('university_programme_code', formatCode(e.target.value))}
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-medium">6. Level *</label>
                  <select
                    className="form-select"
                    value={values.level}
                    onChange={(e) => setField('level', e.target.value)}
                  >
                    {PROGRAMME_LEVELS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-medium">7. Degree Type *</label>
                  <select
                    className="form-select"
                    value={values.degree_type}
                    onChange={(e) => setField('degree_type', e.target.value)}
                  >
                    {DEGREE_TYPES.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">8. Specialization</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. AI & Data Science"
                    value={values.specialization}
                    onChange={(e) => setField('specialization', e.target.value)}
                  />
                </div>

                <div className="col-md-2">
                  <label className="form-label small fw-medium">10. Est. Year *</label>
                  <input
                    type="number"
                    className="form-control tabular-nums"
                    value={values.established_year}
                    onChange={(e) => setField('established_year', e.target.value)}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-medium">9. Description</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    placeholder="Programme overview, academic structure, and focus..."
                    value={values.description}
                    onChange={(e) => setField('description', e.target.value)}
                  />
                </div>
              </div>

              <div className="sc-section-title">
                Academic Credits, Eligibility & Admissions (Fields 11–17)
              </div>
              <div className="row g-3 mb-4">
                <div className="col-md-2">
                  <label className="form-label small fw-medium d-block">11. Status</label>
                  <div className="form-check form-switch mt-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="progStatusSwitch"
                      checked={values.status === 'Active'}
                      onChange={(e) => setField('status', e.target.checked ? 'Active' : 'Inactive')}
                    />
                    <label className="form-check-label small" htmlFor="progStatusSwitch">
                      {values.status}
                    </label>
                  </div>
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-medium">12. Duration (Months) *</label>
                  <input
                    type="number"
                    min={6}
                    max={96}
                    className={`form-control tabular-nums ${errors.duration_months ? 'is-invalid' : ''}`}
                    value={values.duration_months}
                    onChange={(e) => setField('duration_months', e.target.value)}
                  />
                  {errors.duration_months && (
                    <div className="invalid-feedback">{errors.duration_months}</div>
                  )}
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-medium">13. Total Credits *</label>
                  <input
                    type="number"
                    min={10}
                    max={300}
                    className={`form-control tabular-nums ${errors.total_credits ? 'is-invalid' : ''}`}
                    value={values.total_credits}
                    onChange={(e) => setField('total_credits', e.target.value)}
                  />
                  {errors.total_credits && (
                    <div className="invalid-feedback">{errors.total_credits}</div>
                  )}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium d-block">
                    17. Entrance Exam Required
                  </label>
                  <div className="form-check form-switch mt-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="progEntranceSwitch"
                      checked={Boolean(values.entrance_exam_required)}
                      onChange={(e) => setField('entrance_exam_required', e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="progEntranceSwitch">
                      {values.entrance_exam_required ? 'Yes' : 'No'}
                    </label>
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">15. Minimum Qualification</label>
                  <select
                    className="form-select"
                    value={values.minimum_qualification_id}
                    onChange={(e) => setField('minimum_qualification_id', e.target.value)}
                  >
                    {QUALIFICATIONS.map((q) => (
                      <option key={q.id} value={q.id}>{q.label}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">16. Admission Method</label>
                  <select
                    className="form-select"
                    value={values.admission_method_id}
                    onChange={(e) => setField('admission_method_id', e.target.value)}
                  >
                    {ADMISSION_METHODS.map((a) => (
                      <option key={a.id} value={a.id}>{a.label}</option>
                    ))}
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label small fw-medium">14. Eligibility Criteria</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    placeholder="Minimum marks, subject prerequisites, and reservation norms..."
                    value={values.eligibility_criteria}
                    onChange={(e) => setField('eligibility_criteria', e.target.value)}
                  />
                </div>
              </div>

              <div className="sc-section-title">Media & Outcomes (Fields 18–21)</div>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">18. Programme Image (Banner/Card)</label>
                  <MediaUploader
                    variant="banner"
                    label="programme_image"
                    value={programmeImage}
                    onChange={setProgrammeImage}
                    helperText="Optional banner image · PNG, JPG, WEBP (Max 2 MB)"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">19. Programme Brochure (PDF Document)</label>
                  <MediaUploader
                    variant="document"
                    label="programme_brochure"
                    value={programmeBrochure}
                    onChange={setProgrammeBrochure}
                    helperText="PDF document control (non-image) · Max 5 MB"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-medium">20. Career Opportunities</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    placeholder="Comma-separated roles, e.g. Software Engineer, Data Analyst..."
                    value={values.career_opportunities}
                    onChange={(e) => setField('career_opportunities', e.target.value)}
                  />
                </div>
              </div>

              {mode === 'edit' && initialValues && (
                <div className="p-2 px-3 bg-light border rounded d-flex flex-wrap gap-3 small text-secondary">
                  <span>
                    Audit: <span className="badge badge-soft-secondary">{initialValues.created_by_id}</span>
                  </span>
                  <span>
                    Updated by: <span className="badge badge-soft-secondary">{initialValues.updated_by_id}</span>
                  </span>
                  <span className="tabular-nums">
                    Created: {initialValues.created_at ? initialValues.created_at.slice(0, 10) : '—'}
                  </span>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-light border" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {mode === 'edit' ? 'Save Programme' : 'Register Programme'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
