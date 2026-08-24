import { useEffect, useMemo, useState } from "react";
import Navbar from "../../../components/Navbar";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import type { Application, ApplicationStatus, Job } from "../../../types";

const stages: ApplicationStatus[] = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

export default function Recruitment() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.get<Job[]>("/jobs"), api.get<Application[]>("/applications")])
      .then(([jobsRes, appsRes]) => {
        // Filter jobs belonging to this HR user loosely to avoid type mismatch issues
        const hrJobs = jobsRes.data.filter(
          (j: any) => String(j.hrId) === String(user.id)
        );
        setJobs(hrJobs);
        setApplications(appsRes.data);
      })
      .catch(() => {});
  }, [user]);

  const jobIds = useMemo(() => new Set(jobs.map((x) => String(x.id))), [jobs]);

  const own = applications.filter((x: any) => jobIds.has(String(x.jobId)));

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-5 py-10">
        <h1 className="text-3xl font-bold">Recruitment Pipeline</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-5">
          {stages.map((s) => {
            const stageApplicants = own.filter((x) => x.status === s);
            return (
              <div key={s} className="rounded-xl bg-white p-5 shadow">
                <h2 className="font-bold">{s}</h2>
                <p className="mt-2 text-4xl font-black">
                  {stageApplicants.length}
                </p>
                <div className="mt-4 space-y-2">
                  {stageApplicants.map((x: any) => (
                    <div
                      key={x.id}
                      className="rounded bg-slate-50 p-2 text-sm font-medium"
                    >
                      {x.candidateName}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}