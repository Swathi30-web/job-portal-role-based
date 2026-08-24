import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../../components/Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import type { Job, SavedJob } from "../../types";

function SavedJobs() {
  const { user, loading: authLoading } = useAuth();

  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSavedJobs = useCallback(async () => {
    if (!user) {
      setSavedJobs([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Get all saved jobs and all jobs
      const [savedResponse, jobsResponse] = await Promise.all([
        api.get<SavedJob[]>("/savedJobs"),
        api.get<Job[]>("/jobs"),
      ]);

      // Match candidate ID safely as string
      const userSavedJobs = savedResponse.data.filter(
        (saved) =>
          String(saved.candidateId) === String(user.id)
      );

      setSavedJobs(userSavedJobs);
      setJobs(jobsResponse.data);
    } catch (err) {
      console.error("Failed to load saved jobs:", err);
      setError("Failed to load saved jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      loadSavedJobs();
    }
  }, [authLoading, loadSavedJobs]);

  const handleUnsave = async (savedJobId: string) => {
    try {
      await api.delete(`/savedJobs/${savedJobId}`);

      // Remove immediately from UI
      setSavedJobs((previous) =>
        previous.filter(
          (item) => String(item.id) !== String(savedJobId)
        )
      );
    } catch (err) {
      console.error("Failed to unsave job:", err);
      setError("Unable to remove saved job.");
    }
  };

  if (authLoading || loading) {
    return (
      <>
        <Navbar />

        <main className="mx-auto max-w-6xl px-5 py-10">
          <div className="flex min-h-[50vh] items-center justify-center">
            <p className="text-gray-500">
              Loading saved jobs...
            </p>
          </div>
        </main>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Navbar />

        <main className="mx-auto max-w-6xl px-5 py-10">
          <div className="rounded-xl bg-white p-10 text-center shadow">
            <h2 className="text-xl font-bold text-gray-800">
              Please login
            </h2>

            <p className="mt-2 text-gray-500">
              Login as a candidate to view your saved jobs.
            </p>

            <Link
              to="/login"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Login
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 py-10">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Saved Jobs
          </h1>

          <p className="mt-2 text-gray-500">
            Jobs you saved for later
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* No Saved Jobs */}
        {savedJobs.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow">
            <div className="text-5xl">♡</div>

            <h2 className="mt-4 text-xl font-semibold text-gray-800">
              No saved jobs
            </h2>

            <p className="mt-2 text-gray-500">
              You haven't saved any jobs yet.
            </p>

            <Link
              to="/candidate/jobs"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">

            {savedJobs.map((savedItem) => {
              const job = jobs.find(
                (item) =>
                  String(item.id) === String(savedItem.jobId)
              );

              // If job was deleted from db.json
              if (!job) {
                return (
                  <div
                    key={savedItem.id}
                    className="rounded-xl bg-white p-6 shadow"
                  >
                    <p className="text-gray-500">
                      This job is no longer available.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        handleUnsave(String(savedItem.id))
                      }
                      className="mt-4 rounded-lg border px-4 py-2 font-medium hover:bg-gray-50"
                    >
                      Remove
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={savedItem.id}
                  className="rounded-xl bg-white p-6 shadow transition hover:shadow-lg"
                >
                  {/* Job Title */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {job.title}
                      </h2>

                      <p className="mt-1 font-medium text-blue-600">
                        {job.company}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      {job.status}
                    </span>
                  </div>

                  {/* Job Info */}
                  <div className="mt-4 space-y-2 text-sm text-gray-500">
                    <p>
                      📍 {job.location}
                    </p>

                    <p>
                      💰 ₹{Number(job.salary).toLocaleString()}
                    </p>

                    <p>
                      💼 {job.jobType}
                    </p>

                    <p>
                      🎓 {job.experience}
                    </p>
                  </div>

                  {/* Skills */}
                  {job.skills && job.skills.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="mt-6 flex gap-3">

                    <Link
                      to={`/candidate/jobs/${job.id}`}
                      className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
                    >
                      View Job
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        handleUnsave(String(savedItem.id))
                      }
                      className="rounded-lg border border-gray-300 px-5 py-2 font-semibold text-gray-700 hover:bg-gray-100"
                    >
                      ♥ Unsave
                    </button>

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

export default SavedJobs;