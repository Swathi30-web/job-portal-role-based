import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { SavedJob } from "../../types";

export default function SavedJobs() {
  const { user } = useAuth();
  const [savedList, setSavedList] = useState<SavedJob[]>([]);
  const [jobsList, setJobsList] = useState<any[]>([]);

  const loadData = async () => {
    if (!user) return;
    try {
      const [a, b] = await Promise.all([
        api.get<SavedJob[]>("/savedJobs"),
        api.get<any[]>("/jobs"),
      ]);

      // Filter client-side to handle number/string ID mismatches
      const userSaved = a.data.filter(
        (x: any) => String(x.candidateId) === String(user.id)
      );

      setSavedList(userSaved);
      setJobsList(b.data);
    } catch (error) {
      console.error("Failed to load saved jobs", error);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-bold">Saved Jobs</h1>
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {savedList.length === 0 ? (
            <div className="rounded-xl bg-white p-10 text-center shadow md:col-span-2 text-gray-500">
              No saved jobs.
            </div>
          ) : (
            savedList.map((savedItem) => {
              const job = jobsList.find(
                (j) => String(j.id) === String(savedItem.jobId)
              );

              if (!job) return null;

              return (
                <div key={savedItem.id} className="rounded-xl bg-white p-6 shadow">
                  <h2 className="text-xl font-bold">{job.title}</h2>
                  <p className="font-medium text-blue-600">{job.company}</p>
                  <p className="mt-2 text-slate-500">📍 {job.location}</p>
                  <div className="mt-5 flex gap-2">
                    <Link
                      to={`/candidate/jobs/${job.id}`}
                      className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await api.delete(`/savedJobs/${savedItem.id}`);
                          loadData();
                        } catch (err) {
                          console.error("Failed to delete saved job", err);
                        }
                      }}
                      className="rounded-lg border px-4 py-2 font-medium hover:bg-gray-50"
                    >
                      Unsave
                    </button>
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