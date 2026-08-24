import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../../components/Navbar";
import api from "../../services/api";

import type { Job } from "../../types";

function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");
  const [minSalary, setMinSalary] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const jobsPerPage = 6;

  // Fetch jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get<Job[]>("/jobs");

        setJobs(response.data);
      } catch (error) {
        console.error("Failed to fetch jobs:", error);
      }
    };

    fetchJobs();
  }, []);

  // Filter jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((rawJob) => {
      const job = rawJob as any;
      const searchText = search.toLowerCase().trim();

      const searchMatch =
        !searchText ||
        job.title
          ?.toLowerCase()
          .includes(searchText) ||
        job.company
          ?.toLowerCase()
          .includes(searchText);

      const locationText =
        location.toLowerCase().trim();

      const locationMatch =
        !locationText ||
        job.location
          ?.toLowerCase()
          .includes(locationText);

      const typeMatch =
        !jobType || job.jobType === jobType;

      const salaryMatch =
        !minSalary ||
        (job.salary || 0) >= Number(minSalary);

      return (
        searchMatch &&
        locationMatch &&
        typeMatch &&
        salaryMatch &&
        job.status === "open"
      );
    });
  }, [
    jobs,
    search,
    location,
    jobType,
    minSalary,
  ]);

  // Pagination
  const totalPages = Math.ceil(
    filteredJobs.length / jobsPerPage
  );

  const startIndex =
    (currentPage - 1) * jobsPerPage;

  const displayedJobs = filteredJobs.slice(
    startIndex,
    startIndex + jobsPerPage
  );

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Find Jobs
          </h1>

          <p className="mt-2 text-gray-500">
            Search for your perfect job
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 grid gap-4 rounded-xl bg-white p-5 shadow md:grid-cols-4">
          {/* Search */}
          <input
            type="text"
            placeholder="Search job or company"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />

          {/* Location */}
          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />

          {/* Job Type */}
          <select
            value={jobType}
            onChange={(e) => {
              setJobType(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          >
            <option value="">
              All Job Types
            </option>

            <option value="Full Time">
              Full Time
            </option>

            <option value="Part Time">
              Part Time
            </option>

            <option value="Remote">
              Remote
            </option>

            <option value="Internship">
              Internship
            </option>
          </select>

          {/* Salary */}
          <input
            type="number"
            placeholder="Minimum Salary"
            value={minSalary}
            onChange={(e) => {
              setMinSalary(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </div>

        {/* Results Count */}
        <div className="mb-5">
          <p className="text-sm text-gray-500">
            {filteredJobs.length} job
            {filteredJobs.length !== 1
              ? "s"
              : ""}{" "}
            found
          </p>
        </div>

        {/* Jobs */}
        {displayedJobs.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow">
            <h2 className="text-xl font-semibold">
              No jobs found
            </h2>

            <p className="mt-2 text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayedJobs.map((rawJob) => {
              const job = rawJob as any;
              return (
                <div
                  key={job.id}
                  className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Job Title */}
                  <h2 className="text-xl font-bold">
                    {job.title}
                  </h2>

                  {/* Company */}
                  <p className="mt-2 font-medium text-blue-600">
                    {job.company}
                  </p>

                  {/* Job Information */}
                  <div className="mt-4 space-y-2 text-sm text-gray-600">
                    <p>
                      📍 {job.location}
                    </p>

                    <p>
                      💰 ₹
                      {job.salary?.toLocaleString() || "N/A"}
                    </p>

                    <p>
                      💼 {job.jobType || "N/A"}
                    </p>

                    <p>
                      🎓 {job.experience || "N/A"}
                    </p>
                  </div>

                  {/* Skills */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(job.skills || [])
                      .slice(0, 3)
                      .map((skill: string) => (
                        <span
                          key={skill}
                          className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700"
                        >
                          {skill}
                        </span>
                      ))}
                  </div>

                  {/* Details */}
                  <div className="mt-5">
                    <Link
                      to={`/candidate/jobs/${job.id}`}
                      className="block rounded-lg bg-blue-600 px-4 py-2 text-center font-medium text-white hover:bg-blue-700"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {/* Previous */}
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage(
                  (page) => page - 1
                )
              }
              className="rounded-lg bg-white px-4 py-2 shadow disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>

            {/* Page Numbers */}
            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            ).map((page) => (
              <button
                type="button"
                key={page}
                onClick={() =>
                  setCurrentPage(page)
                }
                className={`rounded-lg px-4 py-2 ${
                  currentPage === page
                    ? "bg-blue-600 text-white"
                    : "bg-white shadow hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            ))}

            {/* Next */}
            <button
              type="button"
              disabled={
                currentPage === totalPages
              }
              onClick={() =>
                setCurrentPage(
                  (page) => page + 1
                )
              }
              className="rounded-lg bg-white px-4 py-2 shadow disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </>
  );
}

export default Jobs;