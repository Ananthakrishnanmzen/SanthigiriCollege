import React, { useEffect, useState } from 'react';
import MediaUploader from '../../components/MediaUploader';
import RbacGuard, { hasCapability } from '../../components/RbacGuard';
import { useToast } from '../../components/ToastProvider';

const COLLEGE_TYPES = ['Government', 'Aided', 'Self-Financing', 'Autonomous', 'Deemed University', 'Private'];
const INSTITUTION_CATEGORIES = ['Arts & Science', 'Engineering', 'Management', 'Professional', 'Other'];
const AFFILIATION_TYPES = ['Permanent', 'Temporary / Provisional', 'Autonomous', 'Constituent'];
const NAAC_GRADES = ['A++', 'A+', 'A', 'B++', 'B+', 'B', 'C', 'Not Accredited'];

const PIN_CODE_MAP = {
  '685584': { postOffice: 'Vazhithala', district: 'Idukki', state: 'Kerala', country: 'India' },
  '695001': { postOffice: 'Thiruvananthapuram GPO', district: 'Thiruvananthapuram', state: 'Kerala', country: 'India' },
  '682001': { postOffice: 'Fort Kochi', district: 'Ernakulam', state: 'Kerala', country: 'India' },
  '685583': { postOffice: 'Karimkunnam', district: 'Idukki', state: 'Kerala', country: 'India' },
  '686001': { postOffice: 'Kottayam HO', district: 'Kottayam', state: 'Kerala', country: 'India' },
  '680001': { postOffice: 'Thrissur HO', district: 'Thrissur', state: 'Kerala', country: 'India' },
};

const formatCode = (v) => (v || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '');

const WIZARD_STEPS = [
  '01 Basic Details',
  '02 Address',
  '03 Contact',
  '04 Affiliation',
  '05 Management',
  '06 Configuration',
];

const EMPTY_INST = {
  collegeCode: '',
  collegeName: '',
  collegeShortName: '',
  collegeType: 'Self-Financing',
  institutionCategory: 'Arts & Science',
  establishedYear: new Date().getFullYear(),
  collegeWebsite: '',
  status: 'Active',
  addressLine1: '',
  addressLine2: '',
  place: '',
  postOffice: '',
  pinCode: '',
  district: '',
  state: '',
  country: 'India',
  officialContactNumber: '',
  alternateContactNumber: '',
  officialEmail: '',
  alternateEmail: '',
  website: '',
  affiliatedUniversity: '',
  universityAffiliationNumber: '',
  affiliationType: '',
  naacGrade: '',
  naacValidity: '',
  ugcRecognitionDetails: '',
  aisheCode: '',
  nirfParticipation: 'No',
  managementTrustName: '',
  managementType: '',
  principalFacultyId: '',
  governingBodyRemarks: '',
  academicYearFormat: 'YYYY-YY (e.g. 2026-27)',
  gradingSystem: 'CBCSS (10-Point Grade Scale)',
  timezone: 'Asia/Kolkata (IST)',
  enableAutoCodeUppercase: true,
};

export default function InstitutionRegistrationPage({
  activeRole,
  institutions = [],
  draft,
  facultyRegistry = [],
  onSaveDraft,
  onClearDraft,
  onSaveInstitution,
}) {
  const toast = useToast();
  const canEdit = hasCapability(activeRole, 'canEditInstitution');
  const [selectedInstId, setSelectedInstId] = useState(() => institutions[0]?.id || 'new');
  const [currentStep, setCurrentStep] = useState(0);
  const [values, setValues] = useState(EMPTY_INST);
  const [logoValue, setLogoValue] = useState(null);
  const [errors, setErrors] = useState({});
  const [pinLookupStatus, setPinLookupStatus] = useState(null);

  useEffect(() => {
    setErrors({});
    setPinLookupStatus(null);

    if (draft && draft._editingTargetId === selectedInstId) {
      setValues({ ...EMPTY_INST, ...draft });
      setLogoValue(draft.institutionLogo || null);
      setCurrentStep(draft._step || 0);
      return;
    }

    if (selectedInstId === 'new') {
      setValues({ ...EMPTY_INST, establishedYear: new Date().getFullYear() });
      setLogoValue(null);
      setCurrentStep(0);
      return;
    }

    const found = institutions.find((i) => i.id === selectedInstId);
    if (found) {
      setValues({
        ...EMPTY_INST,
        ...found,
        naacValidity: found.naacValidity || '',
        principalFacultyId: found.principalFacultyId || '',
      });
      setLogoValue(found.institutionLogo || null);
      setCurrentStep(0);
    }
  }, [selectedInstId, institutions, draft]);

  const setField = (key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handlePinChange = (raw) => {
    const val = raw.replace(/\D/g, '').slice(0, 6);
    if (val.length === 6) {
      const match = PIN_CODE_MAP[val];
      if (match) {
        setValues((prev) => ({
          ...prev,
          pinCode: val,
          postOffice: match.postOffice,
          district: match.district,
          state: match.state,
          country: match.country,
        }));
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy.pinCode;
          delete copy.district;
          delete copy.state;
          delete copy.country;
          return copy;
        });
        setPinLookupStatus({
          type: 'success',
          text: `Auto-filled from Kerala PIN directory: ${match.postOffice}, ${match.district}`,
        });
      } else {
        setField('pinCode', val);
        setPinLookupStatus({
          type: 'info',
          text: 'PIN not in sample Kerala lookup map — please enter Post Office, District, State, and Country manually.',
        });
      }
    } else {
      setField('pinCode', val);
      setPinLookupStatus(null);
    }
  };

  const validateStep = (step) => {
    const nextErrors = {};
    if (step === 0) {
      if (!formatCode(values.collegeCode)) nextErrors.collegeCode = 'College Code is required';
      if (!values.collegeName?.trim()) nextErrors.collegeName = 'College Name is required';
      if (!values.collegeShortName?.trim()) nextErrors.collegeShortName = 'Short Name is required';
      const yr = Number(values.establishedYear);
      if (!yr || yr < 1800 || yr > new Date().getFullYear()) nextErrors.establishedYear = 'Invalid year';
    }
    if (step === 1) {
      if (!values.addressLine1?.trim()) nextErrors.addressLine1 = 'Address Line 1 is required';
      if (!/^\d{6}$/.test(String(values.pinCode || '').trim())) {
        nextErrors.pinCode = 'Enter a 6-digit PIN code';
      }
      if (!values.place?.trim()) nextErrors.place = 'Place is required';
      if (!values.district?.trim()) nextErrors.district = 'District is required';
      if (!values.state?.trim()) nextErrors.state = 'State is required';
      if (!values.country?.trim()) nextErrors.country = 'Country is required';
    }
    if (step === 2) {
      if (!values.officialContactNumber?.trim()) {
        nextErrors.officialContactNumber = 'Official contact number is required';
      }
      if (!values.officialEmail?.includes('@')) {
        nextErrors.officialEmail = 'Valid official email is required';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildPayload = () => ({
    ...values,
    id: selectedInstId === 'new' ? `inst-${Date.now()}` : selectedInstId,
    collegeCode: formatCode(values.collegeCode || ''),
    collegeName: values.collegeName?.trim() || '',
    collegeShortName: values.collegeShortName?.trim() || '',
    establishedYear: values.establishedYear ? Number(values.establishedYear) : null,
    institutionLogo: logoValue,
    aisheCode: formatCode(values.aisheCode || ''),
    universityAffiliationNumber: formatCode(values.universityAffiliationNumber || ''),
    principalFacultyId: values.principalFacultyId || null,
    naacValidity: values.naacValidity || null,
    updatedAt: new Date().toISOString(),
  });

  const handleSaveDraft = () => {
    const payload = buildPayload();
    onSaveDraft({
      ...payload,
      _editingTargetId: selectedInstId,
      _step: currentStep,
      _savedAt: new Date().toISOString(),
    });
    toast.success('Institution draft saved.');
  };

  const handleSaveAndContinue = () => {
    if (!validateStep(currentStep)) {
      toast.error('Please fix the highlighted validation errors before continuing.');
      return;
    }
    const payload = buildPayload();
    onSaveDraft({
      ...payload,
      _editingTargetId: selectedInstId,
      _step: Math.min(5, currentStep + 1),
      _savedAt: new Date().toISOString(),
    });
    if (currentStep < 5) {
      setCurrentStep((s) => s + 1);
    }
  };

  const handleFinalSubmit = () => {
    for (let s = 0; s <= 2; s += 1) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        toast.error('Some required fields across the wizard need attention.');
        return;
      }
    }
    const payload = buildPayload();
    onSaveInstitution(payload);
    onClearDraft();
    setSelectedInstId(payload.id);
    toast.success(`Institution "${payload.collegeName}" saved successfully.`);
  };

  return (
    <div>
      <div className="sc-page-header">
        <div>
          <h4 className="fw-semibold mb-1">Institution Registration</h4>
          <div className="text-secondary small">
            6-step institutional onboarding wizard & Kerala PIN code lookup.
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <select
            className="form-select form-select-sm"
            style={{ width: 280 }}
            value={selectedInstId}
            onChange={(e) => setSelectedInstId(e.target.value)}
          >
            {institutions.map((i) => (
              <option key={i.id} value={i.id}>
                {i.collegeCode} — {i.collegeShortName}
              </option>
            ))}
            {canEdit && <option value="new">+ Register New Institution</option>}
          </select>

          {canEdit && selectedInstId !== 'new' && (
            <button
              type="button"
              className="btn btn-sm btn-light border"
              onClick={() => setSelectedInstId('new')}
            >
              <i className="bi bi-plus-lg me-1" /> New Institution
            </button>
          )}
        </div>
      </div>

      <RbacGuard role={activeRole} capability="canEditInstitution" showNotice />

      {draft && (
        <div className="alert alert-warning d-flex align-items-center justify-content-between gap-2 py-2 px-3 mb-3">
          <div className="small">
            <i className="bi bi-exclamation-circle-fill me-2" />
            <strong>Unsaved Draft Restored</strong> — Saved at{' '}
            {new Date(draft._savedAt).toLocaleTimeString()}.
          </div>
          <button type="button" className="btn btn-sm btn-outline-dark" onClick={onClearDraft}>
            Discard Draft
          </button>
        </div>
      )}

      <div className="sc-card p-4">
        <div className="sc-stepper">
          {WIZARD_STEPS.map((label, idx) => (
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

        <fieldset disabled={!canEdit}>
          {currentStep === 0 && (
            <div>
              <div className="sc-section-title">A. Basic College Information</div>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label small fw-medium">College Code *</label>
                  <input
                    type="text"
                    maxLength={16}
                    className={`form-control tabular-nums ${errors.collegeCode ? 'is-invalid' : ''}`}
                    placeholder="e.g. SCCS"
                    value={values.collegeCode}
                    onChange={(e) => setField('collegeCode', formatCode(e.target.value))}
                  />
                  {errors.collegeCode && <div className="invalid-feedback">{errors.collegeCode}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">College Name *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.collegeName ? 'is-invalid' : ''}`}
                    placeholder="Santhigiri College of Computer Sciences"
                    value={values.collegeName}
                    onChange={(e) => setField('collegeName', e.target.value)}
                  />
                  {errors.collegeName && <div className="invalid-feedback">{errors.collegeName}</div>}
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-medium">College Short Name *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.collegeShortName ? 'is-invalid' : ''}`}
                    placeholder="Santhigiri College"
                    value={values.collegeShortName}
                    onChange={(e) => setField('collegeShortName', e.target.value)}
                  />
                  {errors.collegeShortName && (
                    <div className="invalid-feedback">{errors.collegeShortName}</div>
                  )}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">College Type *</label>
                  <select
                    className="form-select"
                    value={values.collegeType}
                    onChange={(e) => setField('collegeType', e.target.value)}
                  >
                    {COLLEGE_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">Institution Category *</label>
                  <select
                    className="form-select"
                    value={values.institutionCategory}
                    onChange={(e) => setField('institutionCategory', e.target.value)}
                  >
                    {INSTITUTION_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-2">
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

                <div className="col-md-2">
                  <label className="form-label small fw-medium d-block">Status *</label>
                  <div className="form-check form-switch mt-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="instStatusSwitch"
                      checked={values.status === 'Active'}
                      onChange={(e) => setField('status', e.target.checked ? 'Active' : 'Inactive')}
                    />
                    <label className="form-check-label small" htmlFor="instStatusSwitch">
                      {values.status}
                    </label>
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">College Website (Optional)</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://www.santhigiricollege.ac.in"
                    value={values.collegeWebsite}
                    onChange={(e) => setField('collegeWebsite', e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">Institution Logo (Optional)</label>
                  <MediaUploader
                    variant="institution-logo"
                    label="Institution Logo"
                    value={logoValue}
                    onChange={setLogoValue}
                    fallbackTitle={values.collegeShortName || values.collegeName || 'Santhigiri College'}
                    disabled={!canEdit}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div>
              <div className="sc-section-title">B. Address Information</div>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Address Line 1 *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.addressLine1 ? 'is-invalid' : ''}`}
                    placeholder="Campus / Street / Building"
                    value={values.addressLine1}
                    onChange={(e) => setField('addressLine1', e.target.value)}
                  />
                  {errors.addressLine1 && <div className="invalid-feedback">{errors.addressLine1}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">Address Line 2 (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Locality / Taluk"
                    value={values.addressLine2}
                    onChange={(e) => setField('addressLine2', e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">PIN Code *</label>
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <i className="bi bi-geo-alt text-secondary" />
                    </span>
                    <input
                      type="text"
                      maxLength={6}
                      className={`form-control tabular-nums ${errors.pinCode ? 'is-invalid' : ''}`}
                      placeholder="e.g. 685584"
                      value={values.pinCode}
                      onChange={(e) => handlePinChange(e.target.value)}
                    />
                    {errors.pinCode && <div className="invalid-feedback">{errors.pinCode}</div>}
                  </div>
                  <div className="d-flex align-items-center gap-1 mt-1 flex-wrap">
                    <span className="text-secondary" style={{ fontSize: 11 }}>
                      Sample Kerala PINs:
                    </span>
                    {['685584', '695001', '682001'].map((pin) => (
                      <button
                        key={pin}
                        type="button"
                        className="btn btn-xs btn-light border py-0 px-1 tabular-nums"
                        style={{ fontSize: 11 }}
                        onClick={() => canEdit && handlePinChange(pin)}
                      >
                        {pin}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">Place *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.place ? 'is-invalid' : ''}`}
                    placeholder="e.g. Vazhithala"
                    value={values.place}
                    onChange={(e) => setField('place', e.target.value)}
                  />
                  {errors.place && <div className="invalid-feedback">{errors.place}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">Post Office (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Auto-filled or manual"
                    value={values.postOffice}
                    onChange={(e) => setField('postOffice', e.target.value)}
                  />
                </div>

                {pinLookupStatus && (
                  <div className="col-12">
                    <div
                      className={`alert alert-${
                        pinLookupStatus.type === 'success' ? 'success' : 'info'
                      } py-2 px-3 small mb-0`}
                    >
                      <i className="bi bi-info-circle me-2" />
                      {pinLookupStatus.text}
                    </div>
                  </div>
                )}

                <div className="col-md-4">
                  <label className="form-label small fw-medium">District *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.district ? 'is-invalid' : ''}`}
                    placeholder="e.g. Idukki"
                    value={values.district}
                    onChange={(e) => setField('district', e.target.value)}
                  />
                  {errors.district && <div className="invalid-feedback">{errors.district}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">State *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.state ? 'is-invalid' : ''}`}
                    placeholder="e.g. Kerala"
                    value={values.state}
                    onChange={(e) => setField('state', e.target.value)}
                  />
                  {errors.state && <div className="invalid-feedback">{errors.state}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">Country *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.country ? 'is-invalid' : ''}`}
                    placeholder="India"
                    value={values.country}
                    onChange={(e) => setField('country', e.target.value)}
                  />
                  {errors.country && <div className="invalid-feedback">{errors.country}</div>}
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <div className="sc-section-title">C. Contact Information</div>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Official Contact Number *</label>
                  <input
                    type="text"
                    className={`form-control tabular-nums ${
                      errors.officialContactNumber ? 'is-invalid' : ''
                    }`}
                    placeholder="+91 4862 273006"
                    value={values.officialContactNumber}
                    onChange={(e) => setField('officialContactNumber', e.target.value)}
                  />
                  {errors.officialContactNumber && (
                    <div className="invalid-feedback">{errors.officialContactNumber}</div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">
                    Alternate Contact Number (Optional)
                  </label>
                  <input
                    type="text"
                    className="form-control tabular-nums"
                    placeholder="+91 4862 273007"
                    value={values.alternateContactNumber}
                    onChange={(e) => setField('alternateContactNumber', e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">Official Email *</label>
                  <input
                    type="email"
                    className={`form-control ${errors.officialEmail ? 'is-invalid' : ''}`}
                    placeholder="office@santhigiricollege.ac.in"
                    value={values.officialEmail}
                    onChange={(e) => setField('officialEmail', e.target.value)}
                  />
                  {errors.officialEmail && <div className="invalid-feedback">{errors.officialEmail}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">Alternate Email (Optional)</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="admissions@santhigiricollege.ac.in"
                    value={values.alternateEmail}
                    onChange={(e) => setField('alternateEmail', e.target.value)}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-medium">Website (Optional)</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://www.santhigiricollege.ac.in"
                    value={values.website}
                    onChange={(e) => setField('website', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <div className="sc-section-title">D. Affiliation & Accreditation</div>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">
                    Affiliated University (Required if applicable)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Mahatma Gandhi University, Kottayam"
                    value={values.affiliatedUniversity}
                    onChange={(e) => setField('affiliatedUniversity', e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-medium">University Affiliation Number</label>
                  <input
                    type="text"
                    className="form-control tabular-nums"
                    placeholder="e.g. MGU/ACAD/A1/2002/114"
                    value={values.universityAffiliationNumber}
                    onChange={(e) => setField('universityAffiliationNumber', formatCode(e.target.value))}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">Affiliation Type</label>
                  <select
                    className="form-select"
                    value={values.affiliationType}
                    onChange={(e) => setField('affiliationType', e.target.value)}
                  >
                    <option value="">— Select —</option>
                    {AFFILIATION_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">NAAC Grade</label>
                  <select
                    className="form-select"
                    value={values.naacGrade}
                    onChange={(e) => setField('naacGrade', e.target.value)}
                  >
                    <option value="">— Select —</option>
                    {NAAC_GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">NAAC Accreditation Validity</label>
                  <input
                    type="date"
                    className="form-control tabular-nums"
                    value={values.naacValidity || ''}
                    onChange={(e) => setField('naacValidity', e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">AISHE Code</label>
                  <input
                    type="text"
                    className="form-control tabular-nums"
                    placeholder="e.g. C-11821"
                    value={values.aisheCode}
                    onChange={(e) => setField('aisheCode', formatCode(e.target.value))}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">NIRF Participation</label>
                  <select
                    className="form-select"
                    value={values.nirfParticipation}
                    onChange={(e) => setField('nirfParticipation', e.target.value)}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-medium">UGC Recognition Details</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Section 2(f) & 12(B)"
                    value={values.ugcRecognitionDetails}
                    onChange={(e) => setField('ugcRecognitionDetails', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div>
              <div className="sc-section-title">E. Management & Governance</div>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Management / Trust Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={values.managementTrustName}
                    onChange={(e) => setField('managementTrustName', e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Management Type</label>
                  <input
                    type="text"
                    className="form-control"
                    value={values.managementType}
                    onChange={(e) => setField('managementType', e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">
                    Principal / Head of Institution (From Faculty Registry)
                  </label>
                  <select
                    className="form-select"
                    value={values.principalFacultyId || ''}
                    onChange={(e) => setField('principalFacultyId', e.target.value)}
                  >
                    <option value="">— Select —</option>
                    {facultyRegistry.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.employeeCode})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Governing Body Remarks</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={values.governingBodyRemarks}
                    onChange={(e) => setField('governingBodyRemarks', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div>
              <div className="sc-section-title">F. Platform Configuration</div>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-medium">Academic Year Format</label>
                  <select
                    className="form-select"
                    value={values.academicYearFormat}
                    onChange={(e) => setField('academicYearFormat', e.target.value)}
                  >
                    <option value="YYYY-YY (e.g. 2026-27)">YYYY-YY (e.g. 2026-27)</option>
                    <option value="YYYY (e.g. 2026)">YYYY (e.g. 2026)</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-medium">Grading System</label>
                  <select
                    className="form-select"
                    value={values.gradingSystem}
                    onChange={(e) => setField('gradingSystem', e.target.value)}
                  >
                    <option value="CBCSS (10-Point Grade Scale)">
                      CBCSS (10-Point Grade Scale)
                    </option>
                    <option value="Percentage (0–100%)">Percentage (0–100%)</option>
                    <option value="CGPA (4.0 Scale)">CGPA (4.0 Scale)</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-medium">Campus Timezone</label>
                  <input
                    type="text"
                    className="form-control bg-light tabular-nums"
                    disabled
                    value={values.timezone}
                  />
                </div>
                <div className="col-12">
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="autoUpperSwitch"
                      checked={Boolean(values.enableAutoCodeUppercase)}
                      onChange={(e) => setField('enableAutoCodeUppercase', e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="autoUpperSwitch">
                      Auto-Uppercase Institutional & Department Codes
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </fieldset>

        <div className="mt-4 pt-3 border-top d-flex justify-content-between flex-wrap gap-2">
          <div>
            {canEdit && (
              <button type="button" className="btn btn-light border" onClick={handleSaveDraft}>
                <i className="bi bi-floppy me-1" /> Save Draft
              </button>
            )}
          </div>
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
            {currentStep < 5 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={canEdit ? handleSaveAndContinue : () => setCurrentStep((s) => s + 1)}
              >
                {canEdit ? 'Save & Continue' : 'Next Step'}
              </button>
            ) : (
              canEdit && (
                <button type="button" className="btn btn-primary" onClick={handleFinalSubmit}>
                  <i className="bi bi-check-circle me-1" /> Save Institution
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
