import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import cors from "cors";
import morgan from "morgan";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Database
const db = new Database("hospital.db");

// Create Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS beds (
    id TEXT PRIMARY KEY,
    ward_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available',
    patient_id TEXT
  );

  CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    disease TEXT NOT NULL,
    bed_id TEXT,
    admitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    discharged_at DATETIME
  );
`);

// Seed initial data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?)").run(
    "1", "Admin User", "2317054@nec.edu.in", "Admin"
  );
}

const bedCount = db.prepare("SELECT COUNT(*) as count FROM beds").get() as { count: number };
if (bedCount.count === 0) {
  const wards = ["ICU", "General", "Emergency"];
  const insertBed = db.prepare("INSERT INTO beds (id, ward_type, status) VALUES (?, ?, ?)");
  wards.forEach(ward => {
    for (let i = 1; i <= 5; i++) {
      insertBed.run(`${ward.charAt(0)}-${100 + i}`, ward, "Available");
    }
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(morgan("dev"));
  app.use(express.json());

  // --- API Routes ---

  // Auth Mock (Simple for demo)
  app.post("/api/auth/login", (req, res) => {
    const { email } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (user) {
      res.json(user);
    } else {
      // Auto-create user for demo if not exists
      const newUser = {
        id: Math.random().toString(36).substr(2, 9),
        name: email.split('@')[0],
        email,
        role: "Receptionist"
      };
      db.prepare("INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?)").run(
        newUser.id, newUser.name, newUser.email, newUser.role
      );
      res.json(newUser);
    }
  });

  // Beds
  app.get("/api/beds", (req, res) => {
    const beds = db.prepare("SELECT * FROM beds").all();
    res.json(beds);
  });

  // Patients
  app.get("/api/patients", (req, res) => {
    const patients = db.prepare("SELECT * FROM patients").all();
    res.json(patients);
  });

  app.post("/api/patients/allocate", (req, res) => {
    const { name, age, gender, disease, ward_type, manual_bed_id } = req.body;
    
    try {
      db.transaction(() => {
        let targetBed: any;
        if (manual_bed_id) {
          targetBed = db.prepare("SELECT * FROM beds WHERE id = ? AND status = 'Available'").get(manual_bed_id);
        } else {
          targetBed = db.prepare("SELECT * FROM beds WHERE ward_type = ? AND status = 'Available' LIMIT 1").get(ward_type);
        }

        if (!targetBed) {
          throw new Error("No available beds");
        }

        const patientId = Math.random().toString(36).substr(2, 9);
        db.prepare("INSERT INTO patients (id, name, age, gender, disease, bed_id) VALUES (?, ?, ?, ?, ?, ?)").run(
          patientId, name, age, gender, disease, targetBed.id
        );

        db.prepare("UPDATE beds SET status = 'Occupied', patient_id = ? WHERE id = ?").run(
          patientId, targetBed.id
        );

        res.json({ success: true, patientId, bedId: targetBed.id });
      })();
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/patients/discharge/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.transaction(() => {
        const patient = db.prepare("SELECT * FROM patients WHERE id = ?").get(id) as any;
        if (!patient) throw new Error("Patient not found");

        db.prepare("UPDATE patients SET discharged_at = CURRENT_TIMESTAMP, bed_id = NULL WHERE id = ?").run(id);
        if (patient.bed_id) {
          db.prepare("UPDATE beds SET status = 'Available', patient_id = NULL WHERE id = ?").run(patient.bed_id);
        }
        res.json({ success: true });
      })();
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Stats
  app.get("/api/stats", (req, res) => {
    const totalBeds = db.prepare("SELECT COUNT(*) as count FROM beds").get() as any;
    const availableBeds = db.prepare("SELECT COUNT(*) as count FROM beds WHERE status = 'Available'").get() as any;
    const occupiedBeds = db.prepare("SELECT COUNT(*) as count FROM beds WHERE status = 'Occupied'").get() as any;
    const activePatients = db.prepare("SELECT COUNT(*) as count FROM patients WHERE discharged_at IS NULL").get() as any;
    
    const wardStats = db.prepare(`
      SELECT ward_type, 
             COUNT(*) as total,
             SUM(CASE WHEN status = 'Available' THEN 1 ELSE 0 END) as available
      FROM beds
      GROUP BY ward_type
    `).all();

    res.json({
      totalBeds: totalBeds.count,
      availableBeds: availableBeds.count,
      occupiedBeds: occupiedBeds.count,
      activePatients: activePatients.count,
      wardStats
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
