import { useState, useMemo } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
import { adminFetch } from "../../utils/api";
import CancelModal from "../../components/admin/CancelModal";

function EditProfile({
  adminProfile,
  setAdminProfile,
  setIsEditing,
  onSuccess,
}) {
  const toForm = (profile) => ({
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    username: profile?.username || "",
    email: profile?.email || "",
  });

  const normalizeForm = (f) => ({
    first_name: String(f?.first_name || "").trim(),
    last_name: String(f?.last_name || "").trim(),
    username: String(f?.username || "").trim(),
    email: String(f?.email || "").trim(),
  });
  const [form, setForm] = useState(() => toForm(adminProfile));
  const [initialForm, setInitialForm] = useState(() => toForm(adminProfile));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const isDirty = useMemo(
    () =>
      JSON.stringify(normalizeForm(form)) !==
      JSON.stringify(normalizeForm(initialForm)),
    [form, initialForm],
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const forceClose = () => {
    setShowCancelConfirm(false);
    setIsEditing(false);
  };

  const handleRequestCancel = () => {
    if (saving) return;
    if (isDirty) {
      setShowCancelConfirm(true);
    } else {
      forceClose();
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setErrors({});
    try {
      const res = await adminFetch("/admin/profile/", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setAdminProfile(data);
        setInitialForm(toForm(data));
        onSuccess?.("Profile updated successfully.");
        forceClose();
      } else {
        setErrors(data);
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
      setErrors({ general: "Could not reach the server." });
    } finally {
      setSaving(false);
    }
  };

  const field = (label, name, type = "text") => (
    <Row>
      <Col xs={12} md={4} className="fw-bold">
        {label}
      </Col>
      <Col>
        <Form.Control
          type={type}
          name={name}
          value={form[name]}
          className="fs-7"
          onChange={handleChange}
          disabled={saving}
        />
        {errors[name] && (
          <div className="text-danger fs-8 mt-1">{errors[name]}</div>
        )}
      </Col>
    </Row>
  );

  return (
    <>
      <Row>
        <div className="d-flex flex-row justify-content-between align-items-center">
          <span className="fs-6 fw-bold text-primary">
            Personal Information
          </span>
        </div>
      </Row>
      <hr className="my-2 divider-light" />
      <Form className="d-flex flex-column gap-3 mb-3 text-start fs-7 p-2">
        {field("First Name", "first_name")}
        {field("Last Name", "last_name")}
        {field("Username", "username")}
        {field("Email Address", "email", "email")}
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            Role
          </Col>
          <Col>{adminProfile.role}</Col>
        </Row>
        {errors.general && <div className="text-danger">{errors.general}</div>}
      </Form>
      <div className="d-flex justify-content-end gap-2">
        <Button
          variant="outline-primary"
          className="w-auto"
          size="sm"
          onClick={handleRequestCancel}
          disabled={saving}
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

      <CancelModal
        show={showCancelConfirm}
        busy={saving}
        onKeepEditing={() => setShowCancelConfirm(false)}
        onConfirmCancel={forceClose}
        title="Discard profile changes?"
        message="Are you sure you want to cancel? Any unsaved changes to your profile will be lost."
        keepLabel="Keep Editing"
        confirmLabel="Discard Changes"
      />
    </>
  );
}

export default EditProfile;
