import { Link } from "react-router-dom";
import Navbar from "../../../components/Navbar";

function HRDashboard() {
  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold">
          HR Dashboard
        </h1>

        <p className="mt-2 text-gray-500">
          Manage jobs and recruitment
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">

          {/* Manage Jobs */}
          <Link
            to="/hr/jobs"
            className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg"
          >
            <h2 className="text-xl font-bold">
              💼 Manage Jobs
            </h2>

            <p className="mt-2 text-gray-500">
              Create, edit and close jobs
            </p>
          </Link>

          {/* Applicants */}
          <Link
            to="/hr/applicants"
            className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg"
          >
            <h2 className="text-xl font-bold">
              👥 Applicants
            </h2>

            <p className="mt-2 text-gray-500">
              Manage candidate applications
            </p>
          </Link>

          {/* Recruitment */}
          <div className="rounded-xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold">
              📊 Recruitment
            </h2>

            <p className="mt-2 text-gray-500">
              Track recruitment pipeline
            </p>
          </div>

        </div>
      </main>
    </>
  );
}

export default HRDashboard;