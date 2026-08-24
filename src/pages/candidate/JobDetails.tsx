import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../../components/Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import type { Application, Job, SavedJob } from "../../types";

function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [savedJob, setSavedJob] = useState<SavedJob | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  // --------------------------------------------------
  // LOAD JOB + CHECK SAVED JOB
  // --------------------------------------------------
  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setMessage("");

        // Get job
        const jobResponse = await api.get<Job>(`/jobs/${id}`);
        setJob(jobResponse.data);

        // If candidate is logged in, check saved jobs
        if (user?.id) {
          const savedResponse = await api.get<SavedJob[]>("/savedJobs");

          const existingSavedJob = savedResponse.data.find(
            (item) =>
              String(item.candidateId) === String(user.id) &&
              String(item.jobId) === String(id)
          );

          setSavedJob(existingSavedJob || null);
        } else {
          setSavedJob(null);
        }
      } catch (error) {
        console.error("Failed to load job details:", error);

        setMessage("Failed to load job details.");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, user?.id]);

  // --------------------------------------------------
  // SAVE / UNSAVE JOB
  // --------------------------------------------------
  const handleSave = async () => {
    if (!user) {
      setMessage("Please login as a candidate to save this job.");
      setMessageType("error");
      return;
    }

    if (!job) return;

    try {
      setSaving(true);
      setMessage("");

      // UNSAVE
      if (savedJob) {
        await api.delete(`/savedJobs/${savedJob.id}`);

        setSavedJob(null);

        setMessage("Job removed from saved jobs.");
        setMessageType("success");

        return;
      }

      // Double-check before creating
      const response = await api.get<SavedJob[]>("/savedJobs");

      const alreadySaved = response.data.find(
        (item) =>
          String(item.candidateId) === String(user.id) &&
          String(item.jobId) === String(job.id)
      );

      if (alreadySaved) {
        setSavedJob(alreadySaved);

        setMessage("Job is already saved.");
        setMessageType("success");

        return;
      }

      // SAVE
      const newSavedJob = {
        candidateId: String(user.id),
        jobId: String(job.id),
        savedDate: new Date().toISOString().split("T")[0],
      };

      const saveResponse = await api.post<SavedJob>(
        "/savedJobs",
        newSavedJob
      );

      setSavedJob(saveResponse.data);

      setMessage("Job saved successfully.");
      setMessageType("success");
    } catch (error) {
      console.error("Save job error:", error);

      setMessage("Unable to update saved job.");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // APPLY JOB
  // --------------------------------------------------
  const handleApply = async () => {
    if (!user) {
      setMessage("Please login as a candidate to apply.");
      setMessageType("error");
      return;
    }

    if (!job) return;

    try {
      setApplying(true);
      setMessage("");

      // Check existing applications
      const response = await api.get<Application[]>(
        "/applications"
      );

      const alreadyApplied = response.data.find(
        (application) =>
          String(application.candidateId) === String(user.id) &&
          String(application.jobId) === String(job.id)
      );

      if (alreadyApplied) {
        setMessage("You already applied for this job.");
        setMessageType("error");
        return;
      }

      // Create application
      const newApplication = {
        jobId: String(job.id),
        candidateId: String(user.id),
        candidateName: user.name,
        candidateEmail: user.email,
        appliedDate: new Date().toISOString().split("T")[0],
        status: "Applied" as const,
        resume: user.resume || "",
      };

      await api.post<Application>(
        "/applications",
        newApplication
      );

      setMessage("Application submitted successfully!");
      setMessageType("success");
    } catch (error) {
      console.error("Failed to submit application:", error);

      setMessage(
        "Failed to submit application. Please try again."
      );
      setMessageType("error");
    } finally {
      setApplying(false);
    }
  };

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------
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

  // --------------------------------------------------
  // JOB NOT FOUND
  // --------------------------------------------------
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

  // --------------------------------------------------
  // PAGE
  // --------------------------------------------------
  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-10">

        {/* BACK */}
        <Link
          to="/candidate/jobs"
          className="font-medium text-blue-600 hover:text-blue-800"
        >
          ← Back to Jobs
        </Link>

        {/* JOB CARD */}
        <div className="mt-6 rounded-xl bg-white p-8 shadow">

          {/* HEADER */}
          <div className="flex flex-col justify-between gap-4 md:flex-row">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {job.title}
              </h1>

              <p className="mt-2 text-xl font-medium text-blue-600">
                {job.company}
              </p>
            </div>

            <span
              className={`h-fit rounded-full px-4 py-2 font-medium ${
                job.status === "open"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {job.status}
            </span>
          </div>

          {/* JOB INFO */}
          <div className="mt-8 grid gap-6 border-y py-6 md:grid-cols-4">

            <div>
              <p className="text-sm text-gray-500">
                Location
              </p>

              <p className="mt-1 font-semibold">
                📍 {job.location}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Salary
              </p>

              <p className="mt-1 font-semibold">
                ₹{Number(job.salary).toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Job Type
              </p>

              <p className="mt-1 font-semibold">
                {job.jobType}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Experience
              </p>

              <p className="mt-1 font-semibold">
                {job.experience}
              </p>
            </div>

          </div>

          {/* DESCRIPTION */}
          <div className="mt-8">
            <h2 className="text-xl font-bold">
              Job Description
            </h2>

            <p className="mt-3 leading-7 text-gray-600">
              {job.description}
            </p>
          </div>

          {/* SKILLS */}
          <div className="mt-8">
            <h2 className="text-xl font-bold">
              Required Skills
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {job.skills?.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* MESSAGE */}
          {message && (
            <div
              className={`mt-6 rounded-lg p-4 ${
                messageType === "success"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {message}
            </div>
          )}

          {/* BUTTONS */}
          <div className="mt-8 flex flex-wrap items-center gap-4">

            {/* SAVE */}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className={`rounded-lg border px-5 py-3 font-semibold transition ${
                savedJob
                  ? "border-red-300 bg-red-50 text-red-600 hover:bg-red-100"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {saving
                ? "Saving..."
                : savedJob
                ? "♥ Unsave Job"
                : "♡ Save Job"}
            </button>

            {/* APPLY */}
            <button
              type="button"
              onClick={handleApply}
              disabled={
                job.status === "closed" ||
                applying
              }
              className="rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {applying
                ? "Applying..."
                : job.status === "closed"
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