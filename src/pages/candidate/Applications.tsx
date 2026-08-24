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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // LOAD APPLICATIONS
  // --------------------------------------------------
  useEffect(() => {
    const fetchApplications = async () => {
      if (!user) {
        setApplications([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [
          applicationsResponse,
          jobsResponse,
        ] = await Promise.all([
          api.get<Application[]>("/applications"),
          api.get<Job[]>("/jobs"),
        ]);

        // Filter using String() to support
        // both number and string IDs
        const userApplications =
          applicationsResponse.data.filter(
            (application) =>
              String(application.candidateId) ===
              String(user.id)
          );

        setApplications(userApplications);
        setJobs(jobsResponse.data);
      } catch (error) {
        console.error(
          "Failed to fetch applications:",
          error
        );

        setError(
          "Failed to load applications. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [user]);

  // --------------------------------------------------
  // FIND JOB
  // --------------------------------------------------
  const getJob = (jobId: string | number) => {
    return jobs.find(
      (job) =>
        String(job.id) === String(jobId)
    );
  };

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------
  if (loading) {
    return (
      <>
        <Navbar />

        <main className="mx-auto max-w-6xl px-6 py-10">
          <h1 className="text-3xl font-bold">
            My Applications
          </h1>

          <div className="mt-8 rounded-xl bg-white p-8 text-center shadow">
            <p className="text-gray-500">
              Loading applications...
            </p>
          </div>
        </main>
      </>
    );
  }

  // --------------------------------------------------
  // PAGE
  // --------------------------------------------------
  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-10">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            My Applications
          </h1>

          <p className="mt-2 text-gray-500">
            Track the status of your job applications
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* NO APPLICATIONS */}
        {applications.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow">
            <div className="text-5xl">
              📄
            </div>

            <h2 className="mt-4 text-xl font-semibold">
              No applications yet.
            </h2>

            <p className="mt-2 text-gray-500">
              Apply for a job to see your applications here.
            </p>
          </div>
        ) : (
          /* APPLICATION LIST */
          <div className="space-y-4">

            {applications.map((application) => {
              const job = getJob(
                application.jobId
              );

              return (
                <div
                  key={String(application.id)}
                  className="rounded-xl bg-white p-6 shadow transition hover:shadow-lg"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row">

                    {/* JOB DETAILS */}
                    <div className="flex-1">

                      <h2 className="text-xl font-bold text-gray-900">
                        {job?.title || "Job"}
                      </h2>

                      <p className="mt-1 font-medium text-blue-600">
                        {job?.company || "Company"}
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

                      {job?.jobType && (
                        <p className="mt-1 text-sm text-gray-500">
                          Job Type: {job.jobType}
                        </p>
                      )}
                    </div>

                    {/* STATUS */}
                    <div>
                      <span
                        className={`inline-block rounded-full px-4 py-2 text-sm font-semibold ${
                          application.status ===
                          "Selected"
                            ? "bg-green-100 text-green-700"
                            : application.status ===
                              "Rejected"
                            ? "bg-red-100 text-red-700"
                            : application.status ===
                              "Interview"
                            ? "bg-purple-100 text-purple-700"
                            : application.status ===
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
            })}

          </div>
        )}
      </main>
    </>
  );
}

export default Applications;