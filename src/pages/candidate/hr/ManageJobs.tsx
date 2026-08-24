import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../../../components/Navbar";
import api from "../../../services/api";
import type { Job } from "../../../types";

function ManageJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      setLoading(true);

      const response = await api.get<Job[]>("/jobs");

      setJobs(response.data);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const closeJob = async (id: string) => {
    try {
      await api.patch(`/jobs/${id}`, {
        status: "closed",
      });

      await fetchJobs();
    } catch (error) {
      console.error("Failed to close job:", error);
    }
  };

  const deleteJob = async (id: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await api.delete(`/jobs/${id}`);

      await fetchJobs();
    } catch (error) {
      console.error("Failed to delete job:", error);
    }
  };

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">
              Manage Jobs
            </h1>

            <p className="mt-2 text-gray-500">
              Create, edit and manage your job postings
            </p>
          </div>

          <Link
            to="/hr/jobs/create"
            className="rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white hover:bg-blue-700"
          >
            + Create Job
          </Link>
        </div>

        {/* Jobs Table */}
        <div className="mt-8 overflow-hidden rounded-xl bg-white shadow">
          {loading ? (
            <div className="p-10 text-center">
              <p className="text-gray-500">
                Loading jobs...
              </p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-gray-500">
                No job postings found.
              </p>

              <Link
                to="/hr/jobs/create"
                className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
              >
                Create Your First Job
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-4 text-left">
                      Job
                    </th>

                    <th className="p-4 text-left">
                      Location
                    </th>

                    <th className="p-4 text-left">
                      Salary
                    </th>

                    <th className="p-4 text-left">
                      Type
                    </th>

                    <th className="p-4 text-left">
                      Status
                    </th>

                    <th className="p-4 text-left">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {jobs.map((job) => (
                    <tr
                      key={job.id}
                      className="border-t hover:bg-gray-50"
                    >
                      {/* Job */}
                      <td className="p-4">
                        <p className="font-semibold">
                          {job.title}
                        </p>

                        <p className="text-sm text-gray-500">
                          {job.company}
                        </p>
                      </td>

                      {/* Location */}
                      <td className="p-4">
                        {job.location}
                      </td>

                      {/* Salary */}
                      <td className="p-4">
                        ₹{job.salary.toLocaleString()}
                      </td>

                      {/* Job Type */}
                      <td className="p-4">
                        {job.jobType}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-sm font-medium ${
                            job.status === "open"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          {/* Edit */}
                          <Link
                            to={`/hr/jobs/edit/${job.id}`}
                            className="rounded bg-yellow-500 px-3 py-2 text-sm font-medium text-white hover:bg-yellow-600"
                          >
                            Edit
                          </Link>

                          {/* Close */}
                          {job.status === "open" && (
                            <button
                              type="button"
                              onClick={() =>
                                closeJob(job.id)
                              }
                              className="rounded bg-gray-700 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
                            >
                              Close
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() =>
                              deleteJob(job.id)
                            }
                            className="rounded bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default ManageJobs;