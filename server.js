const express = require("express");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const app = express();

/* =========================
   DATABASE
========================= */

const db = new sqlite3.Database("./database.sqlite");

db.serialize(() => {

  db.run(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER,
      original_name TEXT,
      file_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

});

/* =========================
   MIDDLEWARE
========================= */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

/* =========================
   FILE UPLOAD
========================= */

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + file.originalname
    );
  }

});

const upload = multer({ storage });

/* =========================
   ROUTES
========================= */

app.get("/", (req, res) => {

  res.sendFile(
    path.join(
      __dirname,
      "public",
      "index.html"
    )
  );

});

/* =========================
   COURSES
========================= */

app.get("/api/courses", (req, res) => {

  db.all(
    "SELECT * FROM courses ORDER BY id DESC",
    [],
    (err, rows) => {

      if (err) {

        return res.status(500).json({
          error: err.message
        });

      }

      res.json(rows);

    }
  );

});

app.get("/api/courses/:id", (req, res) => {

  db.get(
    "SELECT * FROM courses WHERE id = ?",
    [req.params.id],
    (err, row) => {

      if (err) {

        return res.status(500).json({
          error: err.message
        });

      }

      res.json(row);

    }
  );

});

app.post("/api/courses", (req, res) => {

  const {
    title,
    description,
    category
  } = req.body;

  db.run(
    `
    INSERT INTO courses
    (title,description,category)
    VALUES
    (?,?,?)
    `,
    [
      title,
      description,
      category
    ],
    function (err) {

      if (err) {

        return res.status(500).json({
          error: err.message
        });

      }

      res.json({
        success: true,
        id: this.lastID
      });

    }
  );

});

app.delete("/api/courses/:id", (req, res) => {

  db.run(
    "DELETE FROM courses WHERE id=?",
    [req.params.id],
    function (err) {

      if (err) {

        return res.status(500).json({
          error: err.message
        });

      }

      res.json({
        success: true
      });

    }
  );

});

/* =========================
   FILES
========================= */

app.post(
  "/api/courses/:id/upload",
  upload.array("files"),
  (req, res) => {

    const courseId = req.params.id;

    if (!req.files) {

      return res.json({
        success: false
      });

    }

    req.files.forEach(file => {

      db.run(
        `
        INSERT INTO files
        (
        course_id,
        original_name,
        file_name
        )
        VALUES
        (?,?,?)
        `,
        [
          courseId,
          file.originalname,
          file.filename
        ]
      );

    });

    res.json({
      success: true,
      uploaded: req.files.length
    });

  }
);

app.get(
  "/api/courses/:id/files",
  (req, res) => {

    db.all(
      `
      SELECT *
      FROM files
      WHERE course_id = ?
      ORDER BY id DESC
      `,
      [req.params.id],
      (err, rows) => {

        if (err) {

          return res.status(500).json({
            error: err.message
          });

        }

        res.json(rows);

      }
    );

  }
);

/* =========================
   GENERATE COURSE
========================= */

app.post(
  "/api/courses/:id/generate",
  (req, res) => {

    const mockModules = [

      {
        title: "מבוא"
      },

      {
        title: "מושגי יסוד"
      },

      {
        title: "ריביות"
      },

      {
        title: "תמהילי משכנתא"
      },

      {
        title: "תרגול וסימולציות"
      }

    ];

    res.json({
      success: true,
      modules: mockModules
    });

  }
);

/* =========================
   DASHBOARD
========================= */

app.get("/api/dashboard", (req, res) => {

  db.get(
    `
    SELECT COUNT(*) as total
    FROM courses
    `,
    [],
    (err, courseCount) => {

      db.get(
        `
        SELECT COUNT(*) as total
        FROM files
        `,
        [],
        (err2, fileCount) => {

          res.json({

            courses:
              courseCount?.total || 0,

            files:
              fileCount?.total || 0

          });

        }
      );

    }
  );

});

/* =========================
   HEALTH CHECK
========================= */

app.get("/health", (req, res) => {

  res.json({
    status: "OK"
  });

});

/* =========================
   START SERVER
========================= */

const PORT =
process.env.PORT || 3000;

app.listen(PORT, () => {

  console.log(
    `Server running on port ${PORT}`
  );

});
