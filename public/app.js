let selectedCourseId = null;

/* =========================
   LOAD DASHBOARD
========================= */

async function loadDashboard() {

  try {

    const response =
      await fetch("/api/dashboard");

    const data =
      await response.json();

    document.getElementById(
      "coursesCount"
    ).innerText =
      data.courses || 0;

    document.getElementById(
      "filesCount"
    ).innerText =
      data.files || 0;

  } catch (err) {

    console.error(err);

  }

}

/* =========================
   CREATE COURSE
========================= */

async function createCourse() {

  const title =
    document.getElementById(
      "courseTitle"
    ).value;

  const description =
    document.getElementById(
      "courseDescription"
    ).value;

  const category =
    document.getElementById(
      "courseCategory"
    ).value;

  if (!title) {

    alert("יש להזין שם קורס");

    return;

  }

  try {

    const response =
      await fetch(
        "/api/courses",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body: JSON.stringify({
            title,
            description,
            category
          })
        }
      );

    await response.json();

    document.getElementById(
      "courseTitle"
    ).value = "";

    document.getElementById(
      "courseDescription"
    ).value = "";

    loadCourses();

    loadDashboard();

    alert("הקורס נוצר");

  } catch (err) {

    console.error(err);

  }

}

/* =========================
   LOAD COURSES
========================= */

async function loadCourses() {

  try {

    const response =
      await fetch("/api/courses");

    const courses =
      await response.json();

    const container =
      document.getElementById(
        "coursesList"
      );

    container.innerHTML = "";

    if (courses.length === 0) {

      container.innerHTML = `
      <div class="empty-state">
        אין קורסים
      </div>
      `;

      return;

    }

    courses.forEach(course => {

      container.innerHTML += `
      <div class="course-card">

        <div class="course-info">

          <h3>
            ${course.title}
          </h3>

          <p>
            ${course.description || ""}
          </p>

          <span class="course-tag">
            ${course.category || ""}
          </span>

        </div>

        <div class="course-actions">

          <button
            onclick="openCourse(${course.id}, '${course.title}')">

            ניהול

          </button>

          <button
            class="danger-btn"
            onclick="deleteCourse(${course.id})">

            מחק

          </button>

        </div>

      </div>
      `;

    });

  } catch (err) {

    console.error(err);

  }

}

/* =========================
   DELETE COURSE
========================= */

async function deleteCourse(id) {

  const confirmed =
    confirm(
      "למחוק קורס?"
    );

  if (!confirmed) {

    return;

  }

  try {

    await fetch(
      "/api/courses/" + id,
      {
        method: "DELETE"
      }
    );

    loadDashboard();

    loadCourses();

  } catch (err) {

    console.error(err);

  }

}

/* =========================
   OPEN MODAL
========================= */

function openCourse(
  courseId,
  courseTitle
) {

  selectedCourseId =
    courseId;

  document.getElementById(
    "modalCourseTitle"
  ).innerText =
    courseTitle;

  document.getElementById(
    "courseModal"
  ).style.display =
    "flex";

  loadCourseFiles();

}

/* =========================
   CLOSE MODAL
========================= */

function closeModal() {

  document.getElementById(
    "courseModal"
  ).style.display =
    "none";

  document.getElementById(
    "modulesList"
  ).innerHTML = "";

}

/* =========================
   UPLOAD FILES
========================= */

async function uploadFiles() {

  if (
    !selectedCourseId
  ) {
    return;
  }

  const filesInput =
    document.getElementById(
      "courseFiles"
    );

  if (
    filesInput.files.length === 0
  ) {

    alert("בחר קבצים");

    return;

  }

  const formData =
    new FormData();

  for (
    let file of filesInput.files
  ) {

    formData.append(
      "files",
      file
    );

  }

  try {

    const response =
      await fetch(
        `/api/courses/${selectedCourseId}/upload`,
        {
          method: "POST",
          body: formData
        }
      );

    const result =
      await response.json();

    alert(
      `${result.uploaded} קבצים הועלו`
    );

    filesInput.value = "";

    loadCourseFiles();

    loadDashboard();

  } catch (err) {

    console.error(err);

  }

}

/* =========================
   LOAD FILES
========================= */

async function loadCourseFiles() {

  try {

    const response =
      await fetch(
        `/api/courses/${selectedCourseId}/files`
      );

    const files =
      await response.json();

    const container =
      document.getElementById(
        "filesList"
      );

    container.innerHTML = "";

    if (
      files.length === 0
    ) {

      container.innerHTML = `
      <div class="empty-state">
      אין קבצים
      </div>
      `;

      return;

    }

    files.forEach(file => {

      container.innerHTML += `
      <div class="file-item">
        📄 ${file.original_name}
      </div>
      `;

    });

  } catch (err) {

    console.error(err);

  }

}

/* =========================
   GENERATE COURSE
========================= */

async function generateCourse() {

  if (
    !selectedCourseId
  ) {

    return;

  }

  try {

    const response =
      await fetch(
        `/api/courses/${selectedCourseId}/generate`,
        {
          method: "POST"
        }
      );

    const result =
      await response.json();

    const container =
      document.getElementById(
        "modulesList"
      );

    container.innerHTML = "";

    result.modules.forEach(
      module => {

        container.innerHTML += `
        <div class="module-card">

          <h4>
            ${module.title}
          </h4>

        </div>
        `;

      }
    );

  } catch (err) {

    console.error(err);

  }

}

/* =========================
   INIT
========================= */

document.addEventListener(
  "DOMContentLoaded",
  () => {

    loadDashboard();

    loadCourses();

  }
);

function showTab(tabName, button){

document
.querySelectorAll(".tab-content")
.forEach(tab => {

tab.classList.add("hidden");

});

document
.querySelectorAll(".tab-btn")
.forEach(btn => {

btn.classList.remove("active");

});

document
.getElementById(tabName + "Tab")
.classList.remove("hidden");

button.classList.add("active");

}
