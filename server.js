import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();

const PORT = process.env.PORT || 3000;
const DB_FILE = "./db.json";

app.use(cors());
app.use(express.json());

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function writeDB(data) {
  fs.writeFileSync(
    DB_FILE,
    JSON.stringify(data, null, 2)
  );
}

app.get("/", (req, res) => {
  res.json({
    message: "Job Portal API is running",
  });
});

app.get("/users", (req, res) => {
  const db = readDB();
  res.json(db.users || []);
});

app.get("/jobs", (req, res) => {
  const db = readDB();
  res.json(db.jobs || []);
});

app.get("/savedJobs", (req, res) => {
  const db = readDB();
  res.json(db.savedJobs || []);
});

app.get("/applications", (req, res) => {
  const db = readDB();
  res.json(db.applications || []);
});

app.get("/users/:id", (req, res) => {
  const db = readDB();

  const user = (db.users || []).find(
    (x) => String(x.id) === String(req.params.id)
  );

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  res.json(user);
});

app.get("/jobs/:id", (req, res) => {
  const db = readDB();

  const job = (db.jobs || []).find(
    (x) => String(x.id) === String(req.params.id)
  );

  if (!job) {
    return res.status(404).json({
      message: "Job not found",
    });
  }

  res.json(job);
});

app.post("/savedJobs", (req, res) => {
  const db = readDB();

  const newSavedJob = {
    id: Date.now().toString(),
    ...req.body,
  };

  if (!db.savedJobs) {
    db.savedJobs = [];
  }

  db.savedJobs.push(newSavedJob);

  writeDB(db);

  res.status(201).json(newSavedJob);
});

app.delete("/savedJobs/:id", (req, res) => {
  const db = readDB();

  const index = (db.savedJobs || []).findIndex(
    (x) => String(x.id) === String(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({
      message: "Saved job not found",
    });
  }

  const deleted = db.savedJobs[index];

  db.savedJobs.splice(index, 1);

  writeDB(db);

  res.json(deleted);
});

app.post("/applications", (req, res) => {
  const db = readDB();

  const newApplication = {
    id: Date.now().toString(),
    ...req.body,
  };

  if (!db.applications) {
    db.applications = [];
  }

  db.applications.push(newApplication);

  writeDB(db);

  res.status(201).json(newApplication);
});

app.patch("/applications/:id", (req, res) => {
  const db = readDB();

  const application = (db.applications || []).find(
    (x) => String(x.id) === String(req.params.id)
  );

  if (!application) {
    return res.status(404).json({
      message: "Application not found",
    });
  }

  Object.assign(application, req.body);

  writeDB(db);

  res.json(application);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Job Portal API running on port ${PORT}`);
});