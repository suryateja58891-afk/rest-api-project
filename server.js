const express = require("express");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3000;

app.use(express.json());

// Database connection
const db = new Database("database.sqlite");

// Create table
db.prepare(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL
  )
`).run();

// CREATE student
app.post("/students", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email required" });
  }

  const result = db.prepare(
    "INSERT INTO students (name, email) VALUES (?, ?)"
  ).run(name, email);

  res.status(201).json({
    message: "Student created",
    id: result.lastInsertRowid
  });
});

// READ all students
app.get("/students", (req, res) => {
  const students = db.prepare("SELECT * FROM students").all();
  res.json(students);
});

// READ one student
app.get("/students/:id", (req, res) => {
  const student = db.prepare(
    "SELECT * FROM students WHERE id = ?"
  ).get(req.params.id);

  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  res.json(student);
});

// UPDATE student
app.put("/students/:id", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email required" });
  }

  const result = db.prepare(
    "UPDATE students SET name = ?, email = ? WHERE id = ?"
  ).run(name, email, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Student not found" });
  }

  res.json({ message: "Student updated successfully" });
});

// DELETE student
app.delete("/students/:id", (req, res) => {
  const result = db.prepare(
    "DELETE FROM students WHERE id = ?"
  ).run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Student not found" });
  }

  res.json({ message: "Student deleted successfully" });
});

// Home route
app.get("/", (req, res) => {
  res.json({ message: "REST API is running successfully!" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});