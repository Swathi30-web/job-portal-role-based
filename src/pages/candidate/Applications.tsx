import { useEffect, useState } from "react";

import Navbar from "../../components/Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import type {
  Application,
  Job,
} from "../../types";

function Applications() {
  const { user } = useAuth();

  const [applications, setApplications] = useState<
    Application[]
  >([]);

  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
  const fetchData = async () => {
    if (!user) return;

    try {
      // Fetch all applications and filter on client-side to prevent type mismatch issues (number vs string IDs)
      const applicationsResponse = await api.get<Application[]>("/applications");
      const jobsResponse = await api.get<Job[]>("/jobs");

      const userApplications = applicationsResponse.data.filter(
        (app: any) => String(app.candidateId) === String(user.id)
      );

      setApplications(userApplications);
      setJobs(jobsResponse.data);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    }
  };

  fetchData();
}, [user]);

  const getJob = (jobId: string) => {
    return jobs.find(
      (job) => job.id === jobId
    );
  };

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            My Applications
          </h1>

          <p className="mt-2 text-gray-500">
            Track the status of your job applications
          </p>
        </div>

        {/* Applications */}
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow">
              <p className="text-gray-500">
                No applications yet.
              </p>
            </div>
          ) : (
            applications.map((application) => {
              const job = getJob(
                application.jobId
              );

              return (
                <div
                  key={application.id}
                  className="rounded-xl bg-white p-6 shadow transition hover:shadow-lg"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row">
                    
                    {/* Job Information */}
                    <div>
                      <h2 className="text-xl font-bold">
                        {job?.title || "Job"}
                      </h2>

                      <p className="mt-1 text-blue-600">
                        {job?.company ||
                          "Company"}
                      </p>

                      {job?.location && (
                        <p className="mt-2 text-sm text-gray-500">
                          📍 {job.location}
                        </p>
                      )}

                      <p className="mt-2 text-sm text-gray-500">
                        Applied on:{" "}
                        {application.appliedDate}
                      </p>
                    </div>

                    {/* Status */}
                    <div>
                      <span
                        className={`inline-block rounded-full px-4 py-2 text-sm font-semibold ${
                          (application.status as string) ===
                          "Selected"
                            ? "bg-green-100 text-green-700"
                            : (application.status as string) ===
                              "Rejected"
                            ? "bg-red-100 text-red-700"
                            : (application.status as string) ===
                              "Interview"
                            ? "bg-purple-100 text-purple-700"
                            : (application.status as string) ===
                              "Shortlisted"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {application.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </>
  );
}

export default Applications;