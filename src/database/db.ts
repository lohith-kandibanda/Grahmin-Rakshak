import * as SQLite from 'expo-sqlite';

// Open (or create) the local database file
const db = SQLite.openDatabaseSync('gramin_rakshak.db');

export const initDB = () => {
  try {
    // Create the table for patient history
    db.execSync(`
      CREATE TABLE IF NOT EXISTS triage_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        symptoms TEXT NOT NULL,
        severity TEXT NOT NULL,
        condition TEXT,
        action TEXT NOT NULL
      );
    `);
    console.log("Offline Database initialized successfully.");
  } catch (error) {
    console.error("Error initializing DB:", error);
  }
};

export const saveTriageRecord = (
  symptoms: string[], 
  severity: string, 
  condition: string | null, 
  action: string
) => {
  try {
    const timestamp = new Date().toISOString();
    // Convert the array of symptoms into a single comma-separated string
    const symptomsStr = symptoms.join(', ');

    // Insert the record
    db.runSync(
      `INSERT INTO triage_history (timestamp, symptoms, severity, condition, action) VALUES (?, ?, ?, ?, ?)`,
      [timestamp, symptomsStr, severity, condition || 'Unknown', action]
    );
    console.log("Patient record saved offline.");
  } catch (error) {
    console.error("Error saving record:", error);
  }
};