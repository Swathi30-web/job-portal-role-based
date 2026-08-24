import { useEffect, useState } from "react";
import {
  Link,
  useParams,
} from "react-router-dom";

import Navbar from "../../components/Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import type { Job, SavedJob } from "../../types";

function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [savedJob, setSavedJob] = useState<SavedJob | null>(null);

  useEffect(() => {
    const fetchJob = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<Job>(
          `/jobs/${id}`
        );

        setJob(response.data);
        const saved = await api.get<SavedJob[]>(`/savedJobs?candidateId=${user?.id}&jobId=${id}`);
        setSavedJob(saved.data[0] || null);
      } catch (error) {
        console.error(
          "Failed to fetch job:",
          error
        );

        setMessage("Failed to load job details.");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, user?.id]);

  const handleSave = async () => {
    if (!job || !user) return;
    try {
      if (savedJob) { 
        await api.delete(`/savedJobs/${savedJob.id}`); 
        setSavedJob(null); 
        setMessage("Job removed from saved jobs."); 
      } else { 
        const r = await api.post<SavedJob>("/savedJobs", { 
          candidateId: user.id, 
          jobId: job.id, 
          savedDate: new Date().toISOString().slice(0,10) 
        }); 
        setSavedJob(r.data); 
        setMessage("Job saved successfully."); 
      }
    } catch { 
      setMessage("Unable to update saved job."); 
    }
  };

  const handleApply = async () => {
    if (!job || !user) {
      setMessage("Please login as a candidate to apply.");
      return;
    }

    try {
      setApplying(true);
      setMessage("");

      // Check whether candidate already applied
      const existing = await api.get(
        `/applications?jobId=${job.id}&candidateId=${user.id}`
      );

      if (existing.data.length > 0) {
        setMessage(
          "You already applied for this job."
        );
        return;
      }

      const typedUser = user as any;

      // Create application
      await api.post("/applications", {
        jobId: job.id,
        candidateId: user.id,
        candidateName: user.name,
        candidateEmail: user.email,
        appliedDate: new Date()
          .toISOString()
          .split("T")[0],
        status: "Applied",
        resume: typedUser.resume || "",
      });

      setMessage(
        "Application submitted successfully!"
      );
    } catch (error) {
      console.error(
        "Failed to apply:",
        error
      );

      setMessage(
        "Failed to submit application. Please try again."
      );
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-gray-500">
            Loading job details...
          </p>
        </div>
      </>
    );
  }

  if (!job) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6">
          <h2 className="text-2xl font-bold">
            Job not found
          </h2>

          <Link
            to="/candidate/jobs"
            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Back to Jobs
          </Link>
        </div>
      </>
    );
  }

  const typedJob = job as any;

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Back Button */}
        <Link
          to="/candidate/jobs"
          className="font-medium text-blue-600 hover:text-blue-800"
        >
          ← Back to Jobs
        </Link>

        {/* Job Details Card */}
        <div className="mt-6 rounded-xl bg-white p-8 shadow">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 md:flex-row">
            <div>
              <h1 className="text-3xl font-bold">
                {typedJob.title}
              </h1>

              <p className="mt-2 text-xl font-medium text-blue-600">
                {typedJob.company}
              </p>
            </div>

            <span
              className={`h-fit rounded-full px-4 py-2 font-medium ${
                typedJob.status === "open"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {typedJob.status}
            </span>
          </div>

          {/* Job Information */}
          <div className="mt-8 grid gap-6 border-y py-6 md:grid-cols-4">
            <div>
              <p className="text-sm text-gray-500">
                Location
              </p>

              <p className="mt-1 font-semibold">
                📍 {typedJob.location}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Salary
              </p>

              <p className="mt-1 font-semibold">
                ₹{typedJob.salary?.toLocaleString() || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Job Type
              </p>

              <p className="mt-1 font-semibold">
                {typedJob.jobType || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Experience
              </p>

              <p className="mt-1 font-semibold">
                {typedJob.experience || "N/A"}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="mt-8">
            <h2 className="text-xl font-bold">
              Job Description
            </h2>

            <p className="mt-3 leading-7 text-gray-600">
              {typedJob.description}
            </p>
          </div>

          {/* Skills */}
          <div className="mt-8">
            <h2 className="text-xl font-bold">
              Required Skills
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {(typedJob.skills || []).map((skill: string) => (
                <span
                  key={skill}
                  className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Message */}
          {message && (
            <div
              className={`mt-6 rounded-lg p-4 ${
                message.includes("successfully")
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {message}
            </div>
          )}

          {/* Apply & Save Buttons */}
          <div className="mt-8 flex items-center gap-4">
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg border px-5 py-3 font-semibold"
            >
              {savedJob ? "♥ Unsave Job" : "♡ Save Job"}
            </button>

            <button
              type="button"
              onClick={handleApply}
              disabled={
                typedJob.status === "closed" ||
                applying
              }
              className="rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {applying
                ? "Applying..."
                : typedJob.status === "closed"
                ? "Job Closed"
                : "Apply Now"}
            </button>
          </div>
        </div>
      </main>
    </>
  );
}

export default JobDetails;