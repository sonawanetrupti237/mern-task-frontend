import api from "../api";

export const fetchTasks = () => api.get("/api/tasks");
export const fetchTaskById = (id) => api.get(`/api/tasks/${id}`);
export const addTask = (payload) => api.post("/api/tasks", payload);
export const editTask = (id, payload) => api.put(`/api/tasks/${id}`, payload);
export const patchTask = (id, payload) => api.patch(`/api/tasks/${id}`, payload);
export const removeTask = (id) => api.delete(`/api/tasks/${id}`);

export default api;