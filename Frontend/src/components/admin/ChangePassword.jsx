import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
import { adminFetch, setToken } from "../../utils/api";

function ChangePassword({ setChangePassword, onSuccess }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (form.next !== form.confirm) {
      setErrors({ confirm: "Passwords do not match." });
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const res = await adminFetch("/api/admin/profile/password/", {
        method: "POST",
        body: JSON.stringify({
          current_password: form.current,
          new_password: form.next,
        }),
      });
      if (res.status === 429) {
        setErrors({ general: "Too many attempts. Please wait a minute." });
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setToken(data.token); // the old token no longer works
        onSuccess();
        setChangePassword(false);
      } else {
        setErrors(data);
      }
    } catch (error) {
      console.error("Failed to change password:", error);
      setErrors({ general: "Could not reach the server." });
    } finally {
      setSaving(false);
    }
  };

  const field = (label, name, errorKey) => (
    <Row>
      <Col xs={12} md={4} className="fw-bold">
        {label}
      </Col>
      <Col>
        <Form.Control
          type="password"
          name={name}
          value={form[name]}
          className="fs-7"
          autoComplete={
            name === "current" ? "current-password" : "new-password"
          }
          onChange={handleChange}
        />
        {errors[errorKey] && (
          <div className="text-danger fs-8 mt-1">
            {[].concat(errors[errorKey]).join(" ")}
          </div>
        )}
      </Col>
    </Row>
  );

  return (
    <>
      <Row>
        <div className="d-flex flex-row justify-content-between align-items-center">
          <span className="fs-6 fw-bold text-primary">Change Password</span>
        </div>
      </Row>
      <hr className="my-2 divider-light" />
      <Form className="d-flex flex-column gap-3 mb-3 text-start fs-7 p-2">
        {field("Current Password", "current", "current_password")}
        {field("New Password", "next", "new_password")}
        {field("Confirm New Password", "confirm", "confirm")}
        {errors.general && <div className="text-danger">{errors.general}</div>}
      </Form>
      <div className="d-flex justify-content-end gap-2">
        <Button
          variant="outline-primary"
          className="w-auto"
          size="sm"
          onClick={() => setIsEditing(false)} // or setChangePassword(false)
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          className="w-auto text-light"
          size="sm"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>
    </>
  );
}

export default ChangePassword;
