import { useEffect, useMemo, useState } from "react";
import Navbar from "../../../components/Navbar";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import type { Application, ApplicationStatus, Job } from "../../../types";

const statuses: ApplicationStatus[] = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

export default function Applicants() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [jobFilter, setJobFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadData = async () => {
    if (!user) return;
    try {
      const [jobsRes, appsRes, usersRes] = await Promise.all([
        api.get<Job[]>("/jobs"),
        api.get<Application[]>("/applications"),
        api.get<any[]>("/users"),
      ]);

      // Filter jobs belonging to this HR user loosely (handles string/number mismatch)
      const hrJobs = jobsRes.data.filter(
        (j: any) => String(j.hrId) === String(user.id)
      );

      setJobs(hrJobs);
      setApplications(appsRes.data);
      setCandidates(usersRes.data);
    } catch (error) {
      console.error("Failed to fetch applicant data:", error);
    }
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, [user]);

  const jobIds = useMemo(() => new Set(jobs.map((x) => String(x.id))), [jobs]);

  const rows = applications.filter((x: any) => {
    const matchesJob = jobIds.has(String(x.jobId));
    const matchesJobFilter = !jobFilter || String(x.jobId) === String(jobFilter);
    const matchesStatusFilter = !statusFilter || x.status === statusFilter;
    return matchesJob && matchesJobFilter && matchesStatusFilter;
  });

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-5 py-10">
        <h1 className="text-3xl font-bold">Applicants</h1>
        <p className="mt-2 text-slate-500">
          Filter applicants and update the recruitment status.
        </p>

        {/* Filters */}
        <div className="mt-6 grid gap-3 rounded-xl bg-white p-4 shadow md:grid-cols-2">
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="rounded border p-3"
          >
            <option value="">All Jobs</option>
            {jobs.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border p-3"
          >
            <option value="">All Statuses</option>
            {statuses.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-slate-100">
              <tr>
                {["Candidate", "Job", "Applied", "Status", "Profile"].map((x) => (
                  <th key={x} className="p-4 text-left">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((x: any) => {
                const cand = candidates.find(
                  (y) => String(y.id) === String(x.candidateId)
                );
                const job = jobs.find(
                  (y) => String(y.id) === String(x.jobId)
                );

                return (
                  <tr key={x.id} className="border-t">
                    <td className="p-4">
                      <b>{x.candidateName}</b>
                      <p className="text-sm text-slate-500">{x.candidateEmail}</p>
                    </td>
                    <td className="p-4">{job?.title || "Unknown Job"}</td>
                    <td className="p-4">{x.appliedDate}</td>
                    <td className="p-4">
                      <select
                        value={x.status}
                        onChange={async (e) => {
                          try {
                            await api.patch(`/applications/${x.id}`, {
                              status: e.target.value,
                            });
                            loadData();
                          } catch (err) {
                            console.error("Failed to update status", err);
                          }
                        }}
                        className="rounded border p-2"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4">
                      {cand ? (
                        <details>
                          <summary className="cursor-pointer text-blue-600">
                            View Profile
                          </summary>
                          <div className="mt-2 text-sm space-y-1">
                            <p>Phone: {cand.phone || "-"}</p>
                            <p>Location: {cand.location || "-"}</p>
                            <p>Experience: {cand.experience || "-"}</p>
                            <p>Skills: {(cand.skills || []).join(", ") || "-"}</p>
                            <p>Resume: {cand.resume || x.resume || "-"}</p>
                          </div>
                        </details>
                      ) : (
                        "Not found"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && (
            <p className="p-10 text-center text-slate-500">
              No applicants found.
            </p>
          )}
        </div>
      </main>
    </>
  );
}