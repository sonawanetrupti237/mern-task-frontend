import { useEffect, useRef, useState } from "react";
import api, {
  fetchTasks,
  addTask,
  editTask,
  removeTask,
} from "../services/taskApi";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://mern-task-backend-1-3ieq.onrender.com"
).replace(/\/+$/, "");

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const getUserRole = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.role ?? null;
  } catch {
    return null;
  }
};

const getErrorMessage = (err, fallback) =>
  err?.forbiddenMessage || err?.response?.data?.message || fallback;

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadingTaskId, setUploadingTaskId] = useState(null);

  const formFileInputRef = useRef(null);
  const isAdmin = getUserRole() === "admin";

  const loadTasks = async () => {
    try {
      setError("");
      const res = await fetchTasks();
      setTasks(Array.isArray(res.data) ? res.data : res.data?.tasks ?? []);
    } catch (err) {
      if (err?.response?.status === 401) return;
      setError(getErrorMessage(err, "Backend se tasks load nahi ho paye"));
      console.error(err);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Sirf JPG, PNG, WEBP ya PDF files allowed hain";
    }
    if (file.size > MAX_FILE_SIZE) {
      return "File size 5 MB se kam hona chahiye";
    }
    return "";
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setUploadError("");
    if (formFileInputRef.current) {
      formFileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      clearSelectedFile();
      return;
    }

    const validationMsg = validateFile(file);
    if (validationMsg) {
      setUploadError(validationMsg);
      setSelectedFile(null);
      e.target.value = "";
      return;
    }

    setUploadError("");
    setError("");
    setSelectedFile(file);
  };

  const uploadAttachment = async (file, taskId = "") => {
    const formData = new FormData();
    formData.append("file", file);
    if (taskId) {
      formData.append("taskId", taskId);
    }

    setUploading(true);
    setUploadError("");

    try {
      const res = await api.post("/api/tasks/upload", formData);
      return res.data?.fileUrl || "";
    } catch (err) {
      const msg = getErrorMessage(err, "File upload nahi ho paya");
      setUploadError(msg);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Task title likhna zaroori hai");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setUploadError("");

      let attachmentUrl = "";
      if (selectedFile) {
        attachmentUrl = await uploadAttachment(selectedFile);
      }

      await addTask({
        title: cleanTitle,
        completed: false,
        ...(attachmentUrl ? { attachmentUrl } : {}),
      });

      setTitle("");
      clearSelectedFile();
      await loadTasks();
    } catch (err) {
      if (err?.response?.status === 401) return;
      setError(getErrorMessage(err, "Task add nahi ho paya"));
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAttachToExistingTask = async (taskId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationMsg = validateFile(file);
    if (validationMsg) {
      setUploadError(validationMsg);
      e.target.value = "";
      return;
    }

    try {
      setUploadingTaskId(taskId);
      setError("");
      await uploadAttachment(file, taskId);
      await loadTasks();
    } catch (err) {
      if (err?.response?.status === 401) return;
      setError(getErrorMessage(err, "Attachment upload nahi ho paya"));
      console.error(err);
    } finally {
      setUploadingTaskId(null);
      e.target.value = "";
    }
  };

  const handleToggle = async (task) => {
    try {
      setError("");
      await editTask(task._id, {
        title: task.title,
        completed: !task.completed,
        attachmentUrl: task.attachmentUrl || "",
      });
      await loadTasks();
    } catch (err) {
      if (err?.response?.status === 401) return;
      setError(getErrorMessage(err, "Task update nahi ho paya"));
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) {
      setError("Access denied: Sirf admin task delete kar sakta hai.");
      return;
    }

    try {
      setError("");
      await removeTask(id);
      await loadTasks();
    } catch (err) {
      if (err?.response?.status === 401) return;
      setError(getErrorMessage(err, "Task delete nahi ho paya"));
      console.error(err);
    }
  };

  const renderAttachment = (attachmentUrl) => {
    if (!attachmentUrl) return null;

    const cleanPath = attachmentUrl.startsWith("/")
      ? attachmentUrl
      : `/${attachmentUrl}`;
    const fullUrl = attachmentUrl.startsWith("http")
      ? attachmentUrl
      : `${API_BASE_URL}${cleanPath}`;
    const isPdf = attachmentUrl.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      return (
        <div style={{ marginTop: 6 }}>
          <a href={fullUrl} target="_blank" rel="noreferrer">
            Attachment PDF dekho
          </a>
        </div>
      );
    }

    return (
      <div style={{ marginTop: 6 }}>
        <a href={fullUrl} target="_blank" rel="noreferrer">
          <img
            src={fullUrl}
            alt="Task attachment"
            style={{
              maxWidth: 180,
              maxHeight: 120,
              objectFit: "cover",
              borderRadius: 6,
              border: "1px solid #ddd",
            }}
          />
        </a>
      </div>
    );
  };

  return (
    <div className="container" style={{ padding: 24 }}>
      <h2>Tasks</h2>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {uploadError && <p style={{ color: "crimson" }}>{uploadError}</p>}

      <form
        onSubmit={handleAdd}
        style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task title"
          disabled={submitting || uploading}
        />
        <input
          ref={formFileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          onChange={handleFileChange}
          disabled={submitting || uploading}
        />
        <button type="submit" disabled={submitting || uploading}>
          {uploading ? "Uploading..." : submitting ? "Adding..." : "Add"}
        </button>
      </form>

      {selectedFile && (
        <p style={{ fontSize: 13, color: "#444" }}>
          Selected file: <strong>{selectedFile.name}</strong>{" "}
          <button
            type="button"
            onClick={clearSelectedFile}
            disabled={submitting || uploading}
          >
            Remove
          </button>
        </p>
      )}

      <ul style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {tasks.map((t) => (
          <li key={t._id}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  textDecoration: t.completed ? "line-through" : "none",
                }}
              >
                {t.title}
              </span>
              <button type="button" onClick={() => handleToggle(t)}>
                Toggle
              </button>
              <label style={{ fontSize: 13, cursor: "pointer" }}>
                {uploadingTaskId === t._id ? "Uploading..." : "Attach File"}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  style={{ display: "none" }}
                  disabled={uploadingTaskId === t._id}
                  onChange={(e) => handleAttachToExistingTask(t._id, e)}
                />
              </label>
              {isAdmin && (
                <button type="button" onClick={() => handleDelete(t._id)}>
                  Delete
                </button>
              )}
            </div>
            {renderAttachment(t.attachmentUrl)}
          </li>
        ))}
      </ul>
    </div>
  );
}