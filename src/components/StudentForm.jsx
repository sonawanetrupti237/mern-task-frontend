import { useState } from "react";

function StudentForm() {
  const [form, setForm] = useState({ name: "", email: "", course: "MERN Stack" });
  const [error, setError] = useState("");
  const [students, setStudents] = useState([]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name.trim() === "" || !form.email.includes("@")) {
      setError("Please enter a valid name and email.");
      return;
    }
    setError("");
    setStudents([...students, form]);
    setForm({ name: "", email: "", course: "MERN Stack" });
  };

  return (
    <div style={{ maxWidth: "400px", margin: "30px auto", textAlign: "left" }}>
      <h2>Student Registration</h2>
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Enter name" value={form.name} onChange={handleChange} />
        <br /><br />
        <input name="email" placeholder="Enter email" value={form.email} onChange={handleChange} />
        <br /><br />
        <select name="course" value={form.course} onChange={handleChange}>
          <option>MERN Stack</option>
          <option>Java</option>
          <option>Python</option>
        </select>
        <br /><br />
        <button type="submit">Submit</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <h3>Registered Students ({students.length})</h3>
      {students.length === 0 ? (
        <p>No students yet.</p>
      ) : (
        <ul>
          {students.map((s, i) => (
            <li key={i}>{s.name} - {s.email} - {s.course}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
export default StudentForm;