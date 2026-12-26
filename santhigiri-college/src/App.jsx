<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/ToastProvider';
import AppLayout from './components/AppLayout';
import CommandPalette from './components/CommandPalette';
import DashboardPage from './pages/admin/DashboardPage';
import InstitutionRegistrationPage from './pages/admin/InstitutionRegistrationPage';
import DepartmentManagementPage from './pages/admin/DepartmentManagementPage';
import ProgrammeMappingPage from './pages/admin/ProgrammeMappingPage';
import BatchRegistrationPage from './pages/admin/BatchRegistrationPage';
import HodAllocationPage from './pages/admin/HodAllocationPage';
import FacultyAllocationPage from './pages/admin/FacultyAllocationPage';
import ReportsAnalyticsPage from './pages/admin/ReportsAnalyticsPage';

function makeAvatar(initials, bg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="${bg}"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="600" fill="#FFFFFF">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const INITIAL_FACULTY = [
  { id: 'fac-101', employeeCode: 'SCF101', name: 'Rev. Fr. Jince George CMI', designation: 'Principal & Professor', qualification: 'Ph.D. in Sociology', departmentId: 'dept-msw', officialEmail: 'principal@santhigiricollege.ac.in', contactNumber: '+91 94470 11201', status: 'Active', avatar: makeAvatar('JG', '#1E3A8A') },
  { id: 'fac-102', employeeCode: 'SCF102', name: 'Mr. Gibin George', designation: 'Assistant Professor', qualification: 'MCA', departmentId: 'dept-cs', officialEmail: 'gibin.g@santhigiricollege.ac.in', contactNumber: '+91 94471 22404', status: 'Active', avatar: makeAvatar('GG', '#2563EB') },
  { id: 'fac-103', employeeCode: 'SCF103', name: 'Mr. John Doe', designation: 'Associate Professor', qualification: 'MBA, M.Phil.', departmentId: 'dept-mgmt', officialEmail: 'mathew.t@santhigiricollege.ac.in', contactNumber: '+91 94472 33405', status: 'Active', avatar: makeAvatar('JD', '#0F766E') },
  { id: 'fac-104', employeeCode: 'SCF104', name: 'Dr. Lakshmi Nair', designation: 'Assistant Professor', qualification: 'Ph.D. in Commerce', departmentId: 'dept-com', officialEmail: 'lakshmi.n@santhigiricollege.ac.in', contactNumber: '+91 94473 44506', status: 'Active', avatar: makeAvatar('LN', '#7C3AED') },
  { id: 'fac-105', employeeCode: 'SCF105', name: 'Mr. Jijo Sebastian', designation: 'Assistant Professor', qualification: 'MCA, NET', departmentId: 'dept-cs', officialEmail: 'jijo.s@santhigiricollege.ac.in', contactNumber: '+91 94474 55607', status: 'Active', avatar: makeAvatar('JS', '#0369A1') },
  { id: 'fac-106', employeeCode: 'SCF106', name: 'Dr. Meera Varghese', designation: 'Associate Professor', qualification: 'Ph.D. in Social Work', departmentId: 'dept-msw', officialEmail: 'meera.v@santhigiricollege.ac.in', contactNumber: '+91 94475 66708', status: 'Active', avatar: makeAvatar('MV', '#B45309') },
  { id: 'fac-107', employeeCode: 'SCF107', name: 'Mr. Arun Kurian', designation: 'Chief Librarian', qualification: 'MLISc, NET', departmentId: 'dept-lib', officialEmail: 'library@santhigiricollege.ac.in', contactNumber: '+91 94476 77809', status: 'Active', avatar: makeAvatar('AK', '#334155') },
  { id: 'fac-108', employeeCode: 'SCF108', name: 'Ms. Divya Menon', designation: 'Assistant Professor', qualification: 'M.Com., NET', departmentId: 'dept-com', officialEmail: 'divya.m@santhigiricollege.ac.in', contactNumber: '+91 94477 88910', status: 'Active', avatar: makeAvatar('DM', '#BE185D') },
  { id: 'fac-109', employeeCode: 'SCF102', name: 'Dr. Sigma Sathyan', designation: 'Associate Professor', qualification: 'Ph.D. in Computer Science', departmentId: 'dept-cs', officialEmail: 'sigma.s@santhigiricollege.ac.in', contactNumber: '+91 94471 22304', status: 'Active', avatar: makeAvatar('SS', '#2563EB') },
  { id: 'fac-110', employeeCode: 'SCF110', name: 'Fr. Shinto Joseph CMI', designation: 'Bursar', qualification: 'M.Com., MBA', departmentId: 'dept-fin', officialEmail: 'bursar@santhigiricollege.ac.in', contactNumber: '+91 94478 99011', status: 'Active', avatar: makeAvatar('SJ', '#0F766E') },
];

const INITIAL_INSTITUTIONS = [
  {
    id: 'inst-sccs',
    collegeCode: 'SCCS',
    collegeName: 'Santhigiri College of Computer Sciences',
    collegeShortName: 'Santhigiri College',
    collegeType: 'Self-Financing',
    institutionCategory: 'Arts & Science',
    establishedYear: 2002,
    institutionLogo: null,
    collegeWebsite: 'https://www.santhigiricollege.ac.in',
    status: 'Active',
    addressLine1: 'Santhigiri Campus, Vazhithala P.O.',
    addressLine2: 'Thodupuzha',
    place: 'Vazhithala',
    postOffice: 'Vazhithala',
    pinCode: '685584',
    district: 'Idukki',
    state: 'Kerala',
    country: 'India',
    officialContactNumber: '+91 4862 273006',
    alternateContactNumber: '+91 4862 273007',
    officialEmail: 'office@santhigiricollege.ac.in',
    alternateEmail: 'admissions@santhigiricollege.ac.in',
    website: 'https://www.santhigiricollege.ac.in',
    affiliatedUniversity: 'Mahatma Gandhi University, Kottayam',
    universityAffiliationNumber: 'MGU/ACAD/A1/2002/114',
    affiliationType: 'Permanent',
    naacGrade: 'B++',
    naacValidity: '2028-03-31',
    ugcRecognitionDetails: 'Recognized under Section 2(f) & 12(B) of UGC Act 1956',
    aisheCode: 'C-11821',
    nirfParticipation: 'Yes',
    managementTrustName: 'Santhigiri Educational & Charitable Trust',
    managementType: 'Minority Christian Trust (CMI)',
    principalFacultyId: 'fac-101',
    governingBodyRemarks: 'Meets bi-annually for academic and infrastructure review.',
    academicYearFormat: 'YYYY-YY (e.g. 2026-27)',
    gradingSystem: 'CBCSS (10-Point Grade Scale)',
    timezone: 'Asia/Kolkata (IST)',
    enableAutoCodeUppercase: true,
  },
];

const INITIAL_DEPARTMENTS = [
  { id: 'dept-cs', departmentCode: 'CS', departmentName: 'Department of Computer Science', departmentShortName: 'Comp. Science', departmentType: 'Academic', departmentCategory: 'Computer Science', establishedYear: 2002, description: 'Offers undergraduate and postgraduate programmes in Computer Applications and Software Engineering.', departmentLogo: null, status: 'Active', officialEmail: 'hod.cs@santhigiricollege.ac.in', contactNumber: '+91 4862 273110', alternateContactNumber: '+91 94471 22304', officeLocation: 'Block A, 2nd Floor, Room 204', website: 'https://www.santhigiricollege.ac.in/departments/cs', hodFacultyId: 'fac-102', hodAppointmentDate: '2022-06-01' },
  { id: 'dept-mgmt', departmentCode: 'MGMT', departmentName: 'Department of Management Studies', departmentShortName: 'Management', departmentType: 'Academic', departmentCategory: 'Management', establishedYear: 2006, description: 'Focuses on business administration, analytics, and entrepreneurship.', departmentLogo: null, status: 'Active', officialEmail: 'hod.mgmt@santhigiricollege.ac.in', contactNumber: '+91 4862 273120', alternateContactNumber: '', officeLocation: 'Block B, 1st Floor, Room 108', website: 'https://www.santhigiricollege.ac.in/departments/management', hodFacultyId: 'fac-103', hodAppointmentDate: '2021-07-01' },
  { id: 'dept-com', departmentCode: 'COM', departmentName: 'Department of Commerce', departmentShortName: 'Commerce', departmentType: 'Academic', departmentCategory: 'Commerce', establishedYear: 2008, description: 'Provides specialized education in Finance, Taxation, and Accounting.', departmentLogo: null, status: 'Active', officialEmail: 'hod.com@santhigiricollege.ac.in', contactNumber: '+91 4862 273130', alternateContactNumber: '', officeLocation: 'Block B, Ground Floor, Room 004', website: 'https://www.santhigiricollege.ac.in/departments/commerce', hodFacultyId: 'fac-104', hodAppointmentDate: '2023-06-01' },
  { id: 'dept-msw', departmentCode: 'SW', departmentName: 'Department of Social Work', departmentShortName: 'Social Work', departmentType: 'Academic', departmentCategory: 'Humanities', establishedYear: 2010, description: 'Trains professional social workers in community development and medical social work.', departmentLogo: null, status: 'Active', officialEmail: 'hod.sw@santhigiricollege.ac.in', contactNumber: '+91 4862 273140', alternateContactNumber: '', officeLocation: 'Block C, 1st Floor, Room 112', website: 'https://www.santhigiricollege.ac.in/departments/social-work', hodFacultyId: 'fac-106', hodAppointmentDate: '2022-08-15' },
  { id: 'dept-lib', departmentCode: 'LIB', departmentName: 'Central Library & Information Centre', departmentShortName: 'Library', departmentType: 'Supporting', departmentCategory: 'Other', establishedYear: 2002, description: 'Automated academic library with DELNET/INFLIBNET e-resources.', departmentLogo: null, status: 'Active', officialEmail: 'library@santhigiricollege.ac.in', contactNumber: '+91 4862 273150', alternateContactNumber: '', officeLocation: 'Academic Knowledge Block, Ground Floor', website: 'https://www.santhigiricollege.ac.in/library', hodFacultyId: 'fac-107', hodAppointmentDate: '2019-01-10' },
  { id: 'dept-fin', departmentCode: 'FIN', departmentName: 'Department of Finance', departmentShortName: 'Finance', departmentType: 'Administrative', departmentCategory: 'Other', establishedYear: 2002, description: 'Manages institutional budgeting, student fee administration, and financial accounts.', departmentLogo: null, status: 'Active', officialEmail: 'finance@santhigiricollege.ac.in', contactNumber: '+91 4862 273160', alternateContactNumber: '', officeLocation: 'Main Block, Ground Floor, Room 102', website: '', hodFacultyId: 'fac-110', hodAppointmentDate: '2023-06-01' },
];

const INITIAL_PROGRAMMES = [
  { id: 'prog-bca', department_id: 'dept-cs', programme_name: 'Bachelor of Computer Applications', short_name: 'BCA', code: 'BCA', university_programme_code: 'MGU-UG-BCA-101', level: 'UG', degree_type: 'BCA', specialization: 'Full-Stack Development & Cloud Computing', description: 'Six-semester undergraduate programme in programming, databases, and web engineering.', established_year: 2002, status: 'Active', duration_months: 36, total_credits: 120, eligibility_criteria: 'Pass in 10+2 with Mathematics / Computer Science.', minimum_qualification_id: 'qual_10_2', admission_method_id: 'adm_merit', entrance_exam_required: false, programme_image: null, programme_brochure: null, career_opportunities: 'Software Engineer, Full-Stack Developer', created_by_id: 'fac-101', updated_by_id: 'fac-102', created_at: '2024-06-12T10:00:00.000Z' },
  { id: 'prog-mca', department_id: 'dept-cs', programme_name: 'Master of Computer Applications', short_name: 'MCA', code: 'MCA', university_programme_code: 'MGU-PG-MCA-201', level: 'PG', degree_type: 'MCA', specialization: 'Artificial Intelligence & Data Science', description: 'Two-year postgraduate professional degree focused on AI and enterprise systems.', established_year: 2005, status: 'Active', duration_months: 24, total_credits: 88, eligibility_criteria: 'BCA / B.Sc. CS / IT with 50% marks.', minimum_qualification_id: 'qual_ug_cs', admission_method_id: 'adm_entrance', entrance_exam_required: true, programme_image: null, programme_brochure: null, career_opportunities: 'ML Engineer, Solutions Architect', created_by_id: 'fac-101', updated_by_id: 'fac-102', created_at: '2024-06-14T11:15:00.000Z' },
  { id: 'prog-bba', department_id: 'dept-mgmt', programme_name: 'Bachelor of Business Administration', short_name: 'BBA', code: 'BBA', university_programme_code: 'MGU-UG-BBA-105', level: 'UG', degree_type: 'BBA', specialization: 'Finance & Digital Marketing', description: 'Undergraduate management programme developing leadership competencies.', established_year: 2006, status: 'Active', duration_months: 36, total_credits: 120, eligibility_criteria: 'Pass in 10+2 in any stream with 45% aggregate.', minimum_qualification_id: 'qual_10_2', admission_method_id: 'adm_merit', entrance_exam_required: false, programme_image: null, programme_brochure: null, career_opportunities: 'Business Analyst, Marketing Executive', created_by_id: 'fac-101', updated_by_id: 'fac-103', created_at: '2024-07-02T09:00:00.000Z' },
  { id: 'prog-bcom', department_id: 'dept-com', programme_name: 'Bachelor of Commerce (Finance & Taxation)', short_name: 'B.Com FT', code: 'BCOMFT', university_programme_code: 'MGU-UG-COM-109', level: 'UG', degree_type: 'B.Com.', specialization: 'Finance & Taxation', description: 'Comprehensive commerce degree covering corporate accounting and GST.', established_year: 2008, status: 'Active', duration_months: 36, total_credits: 120, eligibility_criteria: 'Pass in 10+2 with Commerce.', minimum_qualification_id: 'qual_10_2', admission_method_id: 'adm_merit', entrance_exam_required: false, programme_image: null, programme_brochure: null, career_opportunities: 'Tax Consultant, Audit Associate', created_by_id: 'fac-101', updated_by_id: 'fac-104', created_at: '2024-07-10T14:20:00.000Z' },
  { id: 'prog-msw', department_id: 'dept-msw', programme_name: 'Master of Social Work', short_name: 'MSW', code: 'MSW', university_programme_code: 'MGU-PG-MSW-212', level: 'PG', degree_type: 'MSW', specialization: 'Community Development & Medical Social Work', description: 'Field-intensive postgraduate degree with hospital and NGO placements.', established_year: 2010, status: 'Active', duration_months: 24, total_credits: 80, eligibility_criteria: 'Any Bachelor’s degree with 50% aggregate.', minimum_qualification_id: 'qual_ug_any', admission_method_id: 'adm_mgmt', entrance_exam_required: false, programme_image: null, programme_brochure: null, career_opportunities: 'Medical Social Worker, CSR Coordinator', created_by_id: 'fac-101', updated_by_id: 'fac-106', created_at: '2024-08-01T08:45:00.000Z' },
];

const INITIAL_BATCHES = [
  { id: 'batch-bca-2024', batchCode: 'BCA-2024', batchName: 'BCA 2024–2027 Batch', admissionYear: 2024, programmeId: 'prog-bca', departmentId: 'dept-cs', description: 'Undergraduate Computer Applications cohort admitted in 2024.', status: 'Active' },
  { id: 'batch-mca-2025', batchCode: 'MCA-2025', batchName: 'MCA 2025–2027 Batch', admissionYear: 2025, programmeId: 'prog-mca', departmentId: 'dept-cs', description: 'Postgraduate Computer Applications cohort with AI & Data Science specialization.', status: 'Active' },
  { id: 'batch-bba-2026', batchCode: 'BBA-2026', batchName: 'BBA 2026–2029 Batch', admissionYear: 2026, programmeId: 'prog-bba', departmentId: 'dept-mgmt', description: 'Upcoming Management Studies undergraduate intake.', status: 'Upcoming' },
  { id: 'batch-bcom-2023', batchCode: 'BCOMFT-2023', batchName: 'B.Com FT 2023–2026 Batch', admissionYear: 2023, programmeId: 'prog-bcom', departmentId: 'dept-com', description: 'Finance & Taxation graduating batch.', status: 'Completed' },
];

const INITIAL_ALLOCATIONS = [
  { id: 'alloc-1', facultyId: 'fac-102', departmentId: 'dept-cs', programmeId: 'prog-mca', roleInDept: 'HOD & Course Lead', workloadHours: 14 },
  { id: 'alloc-2', facultyId: 'fac-105', departmentId: 'dept-cs', programmeId: 'prog-bca', roleInDept: 'Lab Coordinator & Mentor', workloadHours: 18 },
  { id: 'alloc-3', facultyId: 'fac-103', departmentId: 'dept-mgmt', programmeId: 'prog-bba', roleInDept: 'HOD & Academic Advisor', workloadHours: 16 },
  { id: 'alloc-4', facultyId: 'fac-104', departmentId: 'dept-com', programmeId: 'prog-bcom', roleInDept: 'HOD & Taxation Lead', workloadHours: 15 },
  { id: 'alloc-5', facultyId: 'fac-108', departmentId: 'dept-com', programmeId: 'prog-bcom', roleInDept: 'Class Tutor', workloadHours: 18 },
  { id: 'alloc-6', facultyId: 'fac-106', departmentId: 'dept-msw', programmeId: 'prog-msw', roleInDept: 'HOD & Fieldwork Director', workloadHours: 14 },
  { id: 'alloc-7', facultyId: 'fac-107', departmentId: 'dept-lib', programmeId: null, roleInDept: 'Department Head (Supporting)', workloadHours: 20 },
  { id: 'alloc-8', facultyId: 'fac-110', departmentId: 'dept-fin', programmeId: null, roleInDept: 'Bursar & Finance Head', workloadHours: 20 },
];

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false);

  const activeRole = 'Admin';
  const [institutions, setInstitutions] = useState(INITIAL_INSTITUTIONS);
  const [institutionDraft, setInstitutionDraft] = useState(null);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [faculty, setFaculty] = useState(INITIAL_FACULTY);
  const [programmes, setProgrammes] = useState(INITIAL_PROGRAMMES);
  const [batches, setBatches] = useState(INITIAL_BATCHES);
  const [allocations, setAllocations] = useState(INITIAL_ALLOCATIONS);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSaveInstitution = (inst) => {
    setInstitutions((prev) =>
      prev.some((i) => i.id === inst.id)
        ? prev.map((i) => (i.id === inst.id ? inst : i))
        : [...prev, inst]
    );
  };

  const handleSaveDepartment = (dept) => {
    setDepartments((prev) =>
      prev.some((d) => d.id === dept.id)
        ? prev.map((d) => (d.id === dept.id ? dept : d))
        : [...prev, dept]
    );
  };

  const handleToggleDeptStatus = (deptId, status) => {
    setDepartments((prev) =>
      prev.map((d) => (d.id === deptId ? { ...d, status } : d))
    );
  };

  const handleAssignHod = (deptId, hodFacultyId, hodAppointmentDate) => {
    setDepartments((prev) =>
      prev.map((d) =>
        d.id === deptId ? { ...d, hodFacultyId, hodAppointmentDate } : d
      )
    );
  };

  const handleSaveProgramme = (prog) => {
    setProgrammes((prev) =>
      prev.some((p) => p.id === prog.id)
        ? prev.map((p) => (p.id === prog.id ? prog : p))
        : [...prev, prog]
    );
  };

  const handleToggleProgrammeStatus = (progId, status) => {
    setProgrammes((prev) =>
      prev.map((p) => (p.id === progId ? { ...p, status } : p))
    );
  };

  const handleSaveBatch = (batch) => {
    setBatches((prev) =>
      prev.some((b) => b.id === batch.id)
        ? prev.map((b) => (b.id === batch.id ? batch : b))
        : [...prev, batch]
    );
  };

  return (
    <BrowserRouter>
      <ToastProvider>
        <AppLayout
          primaryInstitution={institutions[0]}
          onOpenCommandPalette={() => setCmdOpen(true)}
        >
          <Routes>
            <Route
              path="/admin"
              element={
                <DashboardPage
                  activeRole={activeRole}
                  institutions={institutions}
                  departments={departments}
                  programmes={programmes}
                  faculty={faculty}
                />
              }
            />
            <Route
              path="/institution"
              element={
                <InstitutionRegistrationPage
                  activeRole={activeRole}
                  institutions={institutions}
                  draft={institutionDraft}
                  facultyRegistry={faculty}
                  onSaveDraft={setInstitutionDraft}
                  onClearDraft={() => setInstitutionDraft(null)}
                  onSaveInstitution={handleSaveInstitution}
                />
              }
            />
            <Route
              path="/departments"
              element={
                <DepartmentManagementPage
                  activeRole={activeRole}
                  departments={departments}
                  facultyRegistry={faculty}
                  programmes={programmes}
                  allocations={allocations}
                  onSaveDepartment={handleSaveDepartment}
                  onToggleStatus={handleToggleDeptStatus}
                />
              }
            />
            <Route
              path="/programmes"
              element={
                <ProgrammeMappingPage
                  activeRole={activeRole}
                  programmes={programmes}
                  departments={departments}
                  onSaveProgramme={handleSaveProgramme}
                  onToggleProgrammeStatus={handleToggleProgrammeStatus}
                />
              }
            />
            <Route
              path="/batches"
              element={
                <BatchRegistrationPage
                  activeRole={activeRole}
                  batches={batches}
                  programmes={programmes}
                  departments={departments}
                  onSaveBatch={handleSaveBatch}
                />
              }
            />
            <Route
              path="/hod-allocation"
              element={
                <HodAllocationPage
                  activeRole={activeRole}
                  departments={departments}
                  facultyRegistry={faculty}
                  onAssignHod={handleAssignHod}
                />
              }
            />
            <Route
              path="/faculty-allocation"
              element={
                <FacultyAllocationPage
                  activeRole={activeRole}
                  facultyRegistry={faculty}
                  departments={departments}
                  programmes={programmes}
                  allocations={allocations}
                  onAddAllocation={(alloc) => setAllocations((prev) => [...prev, alloc])}
                  onAddFaculty={(newFac) => setFaculty((prev) => [...prev, newFac])}
                  onUpdateAllocation={(updated) =>
                    setAllocations((prev) =>
                      prev.map((a) => (a.id === updated.id ? updated : a))
                    )
                  }
                  onUpdateFaculty={(updatedFac) =>
                    setFaculty((prev) =>
                      prev.map((f) => (f.id === updatedFac.id ? updatedFac : f))
                    )
                  }
                  onRemoveAllocation={(id) =>
                    setAllocations((prev) => prev.filter((a) => a.id !== id))
                  }
                />
              }
            />
            <Route
              path="/reports"
              element={
                <ReportsAnalyticsPage
                  activeRole={activeRole}
                  institutions={institutions}
                  departments={departments}
                  programmes={programmes}
                  facultyRegistry={faculty}
                  allocations={allocations}
                />
              }
            />
          </Routes>
        </AppLayout>

        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          activeRole={activeRole}
          institutions={institutions}
          departments={departments}
          programmes={programmes}
          batches={batches}
          faculty={faculty}
        />
      </ToastProvider>
    </BrowserRouter>
  );
}
=======
import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
>>>>>>> ed03253bf9aa9482a973e1109c17f6d6452cdfc0
