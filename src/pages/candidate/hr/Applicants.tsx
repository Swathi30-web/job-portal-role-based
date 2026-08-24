import { useEffect, useState } from "react";

import Navbar from "../../../components/Navbar";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";

import type {
  Application,
  ApplicationStatus,
  Job,
  User,
} from "../../../types";

const statuses: ApplicationStatus[] = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

function Applicants() {
  const { user } = useAuth();

  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<User[]>([]);

  const [jobFilter, setJobFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [
        jobsResponse,
        applicationsResponse,
        usersResponse,
      ] = await Promise.all([
        api.get<Job[]>("/jobs"),
        api.get<Application[]>("/applications"),
        api.get<User[]>("/users"),
      ]);

      // Only jobs created by the logged-in HR
      const hrJobs = jobsResponse.data.filter(
        (job) =>
          String(job.hrId) === String(user.id)
      );

      // Only applications for this HR's jobs
      const hrJobIds = new Set(
        hrJobs.map((job) => String(job.id))
      );

      const hrApplications =
        applicationsResponse.data.filter(
          (application) =>
            hrJobIds.has(String(application.jobId))
        );

      // Only candidate users
      const candidateUsers =
        usersResponse.data.filter(
          (candidate) =>
            candidate.role === "candidate"
        );

      setJobs(hrJobs);
      setApplications(hrApplications);
      setCandidates(candidateUsers);
    } catch (err) {
      console.error(
        "Failed to fetch applicant data:",
        err
      );

      setError(
        "Failed to load applicants. Please make sure JSON Server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Apply filters
  const filteredApplications =
    applications.filter((application) => {
      const matchesJob =
        !jobFilter ||
        String(application.jobId) ===
          String(jobFilter);

      const matchesStatus =
        !statusFilter ||
        application.status === statusFilter;

      return matchesJob && matchesStatus;
    });

  const getJob = (jobId: string) => {
    return jobs.find(
      (job) =>
        String(job.id) === String(jobId)
    );
  };

  const getCandidate = (candidateId: string) => {
    return candidates.find(
      (candidate) =>
        String(candidate.id) ===
        String(candidateId)
    );
  };

  const updateStatus = async (
    applicationId: string,
    newStatus: ApplicationStatus
  ) => {
    try {
      await api.patch(
        `/applications/${applicationId}`,
        {
          status: newStatus,
        }
      );

      // Update UI immediately
      setApplications((previous) =>
        previous.map((application) =>
          String(application.id) ===
          String(applicationId)
            ? {
                ...application,
                status: newStatus,
              }
            : application
        )
      );
    } catch (err) {
      console.error(
        "Failed to update application status:",
        err
      );

      alert(
        "Failed to update application status."
      );
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-gray-500">
            Loading applicants...
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-10">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Applicants
          </h1>

          <p className="mt-2 text-gray-500">
            View applicants and update recruitment
            status.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="mt-6 grid gap-4 rounded-xl bg-white p-5 shadow md:grid-cols-2">

          {/* Job Filter */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Filter by Job
            </label>

            <select
              value={jobFilter}
              onChange={(e) =>
                setJobFilter(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
            >
              <option value="">
                All Jobs
              </option>

              {jobs.map((job) => (
                <option
                  key={job.id}
                  value={job.id}
                >
                  {job.title}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Filter by Status
            </label>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
            >
              <option value="">
                All Statuses
              </option>

              {statuses.map((status) => (
                <option
                  key={status}
                  value={status}
                >
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Count */}
        <div className="mt-6">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-900">
              {filteredApplications.length}
            </span>{" "}
            applicant
            {filteredApplications.length !== 1
              ? "s"
              : ""}
          </p>
        </div>

        {/* Applicants Table */}
        <div className="mt-4 overflow-x-auto rounded-xl bg-white shadow">

          {filteredApplications.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-lg font-medium text-gray-700">
                No applicants found.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Applications submitted for your jobs
                will appear here.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[1000px]">

              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4 text-left">
                    Candidate
                  </th>

                  <th className="p-4 text-left">
                    Job
                  </th>

                  <th className="p-4 text-left">
                    Applied Date
                  </th>

                  <th className="p-4 text-left">
                    Status
                  </th>

                  <th className="p-4 text-left">
                    Profile
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map(
                  (application) => {
                    const job = getJob(
                      application.jobId
                    );

                    const candidate =
                      getCandidate(
                        application.candidateId
                      );

                    return (
                      <tr
                        key={application.id}
                        className="border-t hover:bg-gray-50"
                      >

                        {/* Candidate */}
                        <td className="p-4">
                          <p className="font-semibold text-gray-900">
                            {
                              application.candidateName
                            }
                          </p>

                          <p className="text-sm text-gray-500">
                            {
                              application.candidateEmail
                            }
                          </p>
                        </td>

                        {/* Job */}
                        <td className="p-4">
                          <p className="font-medium">
                            {job?.title ||
                              "Unknown Job"}
                          </p>

                          <p className="text-sm text-gray-500">
                            {job?.company || ""}
                          </p>
                        </td>

                        {/* Applied Date */}
                        <td className="p-4 text-sm text-gray-600">
                          {
                            application.appliedDate
                          }
                        </td>

                        {/* Status */}
                        <td className="p-4">
                          <select
                            value={
                              application.status
                            }
                            onChange={(e) =>
                              updateStatus(
                                application.id,
                                e.target
                                  .value as ApplicationStatus
                              )
                            }
                            className={`rounded-lg border p-2 font-medium outline-none ${
                              application.status ===
                              "Selected"
                                ? "border-green-300 bg-green-50 text-green-700"
                                : application.status ===
                                  "Rejected"
                                ? "border-red-300 bg-red-50 text-red-700"
                                : application.status ===
                                  "Interview"
                                ? "border-purple-300 bg-purple-50 text-purple-700"
                                : application.status ===
                                  "Shortlisted"
                                ? "border-yellow-300 bg-yellow-50 text-yellow-700"
                                : "border-blue-300 bg-blue-50 text-blue-700"
                            }`}
                          >
                            {statuses.map(
                              (status) => (
                                <option
                                  key={status}
                                  value={status}
                                >
                                  {status}
                                </option>
                              )
                            )}
                          </select>
                        </td>

                        {/* Profile */}
                        <td className="p-4">
                          {candidate ? (
                            <details>
                              <summary className="cursor-pointer font-medium text-blue-600 hover:text-blue-800">
                                View Profile
                              </summary>

                              <div className="mt-3 space-y-1 rounded-lg bg-gray-50 p-4 text-sm">

                                <p>
                                  <strong>
                                    Name:
                                  </strong>{" "}
                                  {
                                    candidate.name
                                  }
                                </p>

                                <p>
                                  <strong>
                                    Email:
                                  </strong>{" "}
                                  {
                                    candidate.email
                                  }
                                </p>

                                <p>
                                  <strong>
                                    Phone:
                                  </strong>{" "}
                                  {
                                    candidate.phone ||
                                    "-"
                                  }
                                </p>

                                <p>
                                  <strong>
                                    Location:
                                  </strong>{" "}
                                  {
                                    candidate.location ||
                                    "-"
                                  }
                                </p>

                                <p>
                                  <strong>
                                    Experience:
                                  </strong>{" "}
                                  {
                                    candidate.experience ||
                                    "-"
                                  }
                                </p>

                                <p>
                                  <strong>
                                    Skills:
                                  </strong>{" "}
                                  {candidate.skills?.join(
                                    ", "
                                  ) || "-"}
                                </p>

                                <p>
                                  <strong>
                                    Resume:
                                  </strong>{" "}
                                  {
                                    candidate.resume ||
                                    application.resume ||
                                    "-"
                                  }
                                </p>

                              </div>
                            </details>
                          ) : (
                            <span className="text-gray-400">
                              Candidate not found
                            </span>
                          )}
                        </td>

                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </>
  );
}

export default Applicants;