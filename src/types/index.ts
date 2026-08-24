export type Role = "candidate" | "hr";
export type ApplicationStatus = "Applied" | "Shortlisted" | "Interview" | "Selected" | "Rejected";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
  location?: string;
  skills?: string[];
  experience?: string;
  resume?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: number;
  jobType: string;
  experience: string;
  description: string;
  skills: string[];
  status: "open" | "closed";
  postedDate: string;
  hrId: string;
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  appliedDate: string;
  status:
    | "Applied"
    | "Shortlisted"
    | "Interview"
    | "Selected"
    | "Rejected";
  resume?: string;
}

export interface SavedJob {
  id: string;
  candidateId: string;
  jobId: string;
  savedDate: string;
}