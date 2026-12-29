import { useState } from "react";
function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("");
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.includes("@") || !form.message.trim()) {
      setStatus("error");
      return;
    }
    setStatus("success");
    setForm({ name: "", email: "", message: "" });
  };
  return (
    <div className="container">
      <h1>Contact Us</h1>
      <form className="form-box" onSubmit={handleSubmit}>
        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} />
        <label>Email</label>
        <input name="email" value={form.email} onChange={handleChange} />
        <label>Message</label>
        <textarea name="message" rows="4" value={form.message} onChange={handleChange} />
        <button type="submit">Send</button>
        {status === "error" && <p className="error">Please fill all fields with a valid email.</p>}
        {status === "success" && <p className="success">Thank you! Your message has been sent.</p>}
      </form>
    </div>
  );
}
export default Contact;