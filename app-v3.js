import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDb6hO6c0cenkfewTSjrhzdaYCNNIW8SVI",
  authDomain: "product-manager0.firebaseapp.com",
  projectId: "product-manager0",
  storageBucket: "product-manager0.firebasestorage.app",
  messagingSenderId: "254725514974",
  appId: "1:254725514974:web:b1139cd6e7459b1fc4844f",
  measurementId: "G-0FG06E5RG7"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const tasksRef = collection(db, "tasks");

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const form = $("#task-form");
const list = $("#tasks-container");
const msg = $("#message");

const fields = {
  title: $("#task-input"),
  note: $("#subtitle-input"),
  priority: $("#priority-select"),
  date: $("#due-date-input"),
  start: $("#start-time-input"),
  end: $("#end-time-input")
};

let tasks = [];
let editId = null;
let filter = "all";
let query = "";

const esc = (v) =>
  String(v || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

const priorityText = (p) => ["", "منخفضة", "متوسطة", "قصوى"][p] || "متوسطة";

const flash = (text) => {
  msg.textContent = text;
  clearTimeout(flash.timer);
  flash.timer = setTimeout(() => {
    msg.textContent = "";
  }, 1800);
};

function reset() {
  editId = null;
  form.reset();
  fields.priority.value = "2";
  $("#sheet-title").textContent = "إضافة مهمة";
  $("#submit-btn span").textContent = "حفظ";
}

async function submit(e) {
  e.preventDefault();

  if (!fields.title.value.trim()) {
    return flash("اكتب عنوان المهمة");
  }

  const data = {
    title: fields.title.value.trim(),
    note: fields.note.value.trim(),
    priority: Number(fields.priority.value),
    date: fields.date.value,
    start: fields.start.value,
    end: fields.end.value
  };

  try {
    if (editId) {
      await updateDoc(doc(db, "tasks", editId), data);
      flash("تم التعديل");
    } else {
      await addDoc(tasksRef, {
        ...data,
        done: false,
        created: new Date().toLocaleString("ar-EG", {
          day: "numeric",
          month: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        }),
        createdAt: serverTimestamp()
      });

      flash("تمت الإضافة");
    }

    reset();
  } catch (error) {
    console.error(error);
    flash("حدث خطأ في الاتصال مع Firebase");
  }
}

function edit(id) {
  const t = tasks.find((x) => x.id === id);
  if (!t) return;

  editId = id;

  fields.title.value = t.title;
  fields.note.value = t.note || "";
  fields.priority.value = t.priority || 2;
  fields.date.value = t.date || "";
  fields.start.value = t.start || "";
  fields.end.value = t.end || "";

  $("#sheet-title").textContent = "تعديل مهمة";
  $("#submit-btn span").textContent = "تحديث";

  form.scrollIntoView({ behavior: "smooth" });
}

async function remove(id) {
  if (!confirm("حذف المهمة؟")) return;

  try {
    await deleteDoc(doc(db, "tasks", id));
    flash("تم الحذف");
  } catch (error) {
    console.error(error);
    flash("حدث خطأ أثناء الحذف");
  }
}

async function toggle(id) {
  const t = tasks.find((x) => x.id === id);
  if (!t) return;

  try {
    await updateDoc(doc(db, "tasks", id), {
      done: !t.done
    });

    flash("تم تحديث حالة المهمة");
  } catch (error) {
    console.error(error);
    flash("حدث خطأ أثناء التحديث");
  }
}

function shownTasks() {
  return [...tasks]
    .sort((a, b) => {
      const doneA = a.done ? 1 : 0;
      const doneB = b.done ? 1 : 0;

      return (
        doneA - doneB ||
        (b.priority || 2) - (a.priority || 2)
      );
    })
    .filter((t) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "active" && !t.done) ||
        (filter === "completed" && t.done);

      const matchesSearch = (t.title || "").toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
}

function card(t) {
  const done = t.done;
  const date = t.date;
  const late =
    date &&
    !done &&
    new Date(date) < new Date().setHours(0, 0, 0, 0);

  return `
    <article class="task ${done ? "done" : ""}" data-id="${t.id}">
      <button class="check" aria-label="إنجاز"></button>

      <div>
        <div class="task-head">
          <h3 class="title">${esc(t.title)}</h3>
          <span class="tag p${t.priority}">${priorityText(t.priority)}</span>
        </div>

        ${t.note ? `<p class="note">${esc(t.note)}</p>` : ""}

        <div class="meta">
          <span>
            <i class="far fa-clock"></i>
            <span dir="ltr">${esc(t.created)}</span>
          </span>

          ${
            t.start || t.end
              ? `<span dir="ltr">
                  <i class="fas fa-history"></i>
                  ${esc(t.start || "--:--")} - ${esc(t.end || "--:--")}
                </span>`
              : ""
          }

          ${
            date
              ? `<span class="${late ? "late" : ""}">
                  <i class="far fa-calendar-alt"></i>
                  <span dir="ltr">${new Date(date).toLocaleDateString("en-GB")}</span>
                  ${late ? " متأخرة" : ""}
                </span>`
              : ""
          }
        </div>
      </div>

      <button class="edit" aria-label="تعديل">
        <i class="fas fa-edit"></i>
      </button>

      <button class="del" aria-label="حذف">
        <i class="fas fa-trash-alt"></i>
      </button>
    </article>
  `;
}

function render() {
  const items = shownTasks();

  list.innerHTML = items.length
    ? items.map(card).join("")
    : `<p class="empty">${query ? "لا توجد نتائج" : "لا توجد مهام حالياً"}</p>`;

  const done = tasks.filter((t) => t.done).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  $("#progress-fill").style.width = `${percent}%`;
  $("#progress-percent").textContent = `${percent}%`;
}

/* Read from Firestore */
onSnapshot(
  tasksRef,
  (snapshot) => {
    tasks = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data()
    }));

    render();
  },
  (error) => {
    console.error(error);
    flash("فشل الاتصال مع Firestore");
  }
);

/* Events */
form.addEventListener("submit", submit);

$("#search-input").addEventListener("input", (e) => {
  query = e.target.value.trim().toLowerCase();
  render();
});

$("#clear-completed").addEventListener("click", async () => {
  const completed = tasks.filter((t) => t.done);

  try {
    for (const task of completed) {
      await deleteDoc(doc(db, "tasks", task.id));
    }

    flash("تم مسح المكتملة");
  } catch (error) {
    console.error(error);
    flash("حدث خطأ أثناء مسح المهام");
  }
});

list.addEventListener("click", (e) => {
  const item = e.target.closest(".task");
  if (!item) return;

  const id = item.dataset.id;

  if (e.target.closest(".del")) return remove(id);
  if (e.target.closest(".edit")) return edit(id);
  if (e.target.closest(".check, .task > div")) return toggle(id);
});

$$(".filter-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    $$(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    filter = btn.dataset.filter;
    render();
  })
);