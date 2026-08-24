import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";

function CandidateDashboard() {
  return (
    <>
      <Navbar />

      <div className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold">
          Candidate Dashboard
        </h1>

        <p className="mt-2 text-gray-600">
          Find your next opportunity
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Link
            to="/candidate/jobs"
            className="rounded-xl bg-white p-6 shadow hover:shadow-lg"
          >
            <h2 className="text-xl font-bold">
              🔎 Find Jobs
            </h2>

            <p className="mt-2 text-gray-500">
              Search and apply for jobs
            </p>
          </Link>

          <Link
            to="/candidate/saved-jobs"
            className="rounded-xl bg-white p-6 shadow hover:shadow-lg"
          >
            <h2 className="text-xl font-bold">
              ❤️ Saved Jobs
            </h2>

            <p className="mt-2 text-gray-500">
              View your saved jobs
            </p>
          </Link>

          <Link
            to="/candidate/applications"
            className="rounded-xl bg-white p-6 shadow hover:shadow-lg"
          >
            <h2 className="text-xl font-bold">
              📋 Applications
            </h2>

            <p className="mt-2 text-gray-500">
              Track your application status
            </p>
          </Link>
        </div>
      </div>
    </>
  );
}

export default CandidateDashboard;