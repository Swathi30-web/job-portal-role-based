import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import Jobs from "./pages/candidate/Jobs";
import JobDetails from "./pages/candidate/JobDetails";
import Applications from "./pages/candidate/Applications";
import SavedJobs from "./pages/candidate/SavedJobs";
import CandidateProfile from "./pages/candidate/CandidateProfile";
import HRDashboard from "./pages/candidate/hr/HRDashboard";
import ManageJobs from "./pages/candidate/hr/ManageJobs";
import JobForm from "./pages/candidate/hr/JobForm";
import Applicants from "./pages/candidate/hr/Applicants";
import Recruitment from "./pages/candidate/hr/Recruitment";
import Register from "./pages/Register";
function Unauthorized(){return <div className="flex min-h-screen items-center justify-center"><div className="rounded-xl bg-white p-10 text-center shadow"><h1 className="text-3xl font-bold">403 - Unauthorized</h1><p className="mt-2 text-gray-500">You cannot access this feature.</p></div></div>}

export default function App(){
 return <Routes>
  <Route path="/login" element={<Login/>}/><Route path="/unauthorized" element={<Unauthorized/>}/>
  <Route element={<ProtectedRoute allowedRole="candidate"/>}>
   <Route path="/candidate" element={<CandidateDashboard/>}/><Route path="/candidate/jobs" element={<Jobs/>}/>
   <Route path="/candidate/jobs/:id" element={<JobDetails/>}/><Route path="/candidate/applications" element={<Applications/>}/>
   <Route path="/candidate/saved-jobs" element={<SavedJobs/>}/><Route path="/candidate/profile" element={<CandidateProfile/>}/>
  </Route>
  <Route element={<ProtectedRoute allowedRole="hr"/>}>
   <Route path="/hr" element={<HRDashboard/>}/><Route path="/hr/jobs" element={<ManageJobs/>}/>
   <Route path="/hr/jobs/create" element={<JobForm/>}/><Route path="/hr/jobs/edit/:id" element={<JobForm/>}/>
   <Route path="/hr/applicants" element={<Applicants/>}/><Route path="/hr/recruitment" element={<Recruitment/>}/>
  </Route>
  <Route path="/" element={<Navigate to="/login" replace/>}/><Route path="*" element={<Navigate to="/login" replace/>}/>
  <Route path="/register" element={<Register />} />
 </Routes>
}
