import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";

export default function JobForm() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    jobType: "Full Time",
    experience: "",
    description: "",
    skills: "",
    status: "open",
  });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!id || !user) return;
    api
      .get<any>(`/jobs/${id}`)
      .then((r) => {
        const j = r.data;
        // Use loose comparison to avoid string vs number id issues
        if (String(j.hrId) !== String(user.id)) {
          setMsg("You cannot edit another HR user's job.");
          return;
        }
        setF({
          title: j.title || "",
          company: j.company || "",
          location: j.location || "",
          salary: j.salary ? String(j.salary) : "",
          jobType: j.jobType || "Full Time",
          experience: j.experience || "",
          description: j.description || "",
          skills: (j.skills || []).join(", "),
          status: j.status || "open",
        });
      })
      .catch(() => setMsg("Job not found."));
  }, [id, user]);

  const u = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const p = {
      ...f,
      salary: Number(f.salary),
      skills: f.skills
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      hrId: user.id,
      postedDate: id ? undefined : new Date().toISOString().slice(0, 10),
    };

    try {
      if (id) {
        await api.patch(`/jobs/${id}`, p);
      } else {
        await api.post("/jobs", p);
      }
      nav("/hr/jobs");
    } catch {
      setMsg("Could not save job.");
    }
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-5 py-10">
        <Link to="/hr/jobs" className="text-blue-600">
          ← Back
        </Link>
        <h1 className="mt-4 text-3xl font-bold">
          {id ? "Edit Job" : "Create Job"}
        </h1>
        <form
          onSubmit={submit}
          className="mt-6 space-y-4 rounded-xl bg-white p-7 shadow"
        >
          {msg && (
            <p className="rounded bg-red-50 p-3 text-red-600">{msg}</p>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {(
              ["title", "company", "location", "salary", "experience"] as const
            ).map((k) => (
              <label key={k} className="block">
                <span className="text-sm font-semibold">{k}</span>
                <input
                  required={k !== "experience"}
                  type={k === "salary" ? "number" : "text"}
                  value={f[k]}
                  onChange={(e) => u(k, e.target.value)}
                  className="mt-1 w-full rounded border p-3"
                />
              </label>
            ))}
            <label>
              <span className="text-sm font-semibold">jobType</span>
              <select
                value={f.jobType}
                onChange={(e) => u("jobType", e.target.value)}
                className="mt-1 w-full rounded border p-3"
              >
                <option>Full Time</option>
                <option>Part Time</option>
                <option>Remote</option>
                <option>Internship</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-sm font-semibold">Skills</span>
            <input
              value={f.skills}
              onChange={(e) => u("skills", e.target.value)}
              className="mt-1 w-full rounded border p-3"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Description</span>
            <textarea
              required
              rows={5}
              value={f.description}
              onChange={(e) => u("description", e.target.value)}
              className="mt-1 w-full rounded border p-3"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Status</span>
            <select
              value={f.status}
              onChange={(e) => u("status", e.target.value)}
              className="mt-1 w-full rounded border p-3"
            >
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </label>
          <button className="rounded bg-blue-600 px-6 py-3 font-bold text-white">
            {id ? "Update Job" : "Publish Job"}
          </button>
        </form>
      </main>
    </>
  );
}