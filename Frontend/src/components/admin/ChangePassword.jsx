import { useMemo, useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
import { adminFetch, setToken } from "../../utils/api";
import CancelModal from "../../components/admin/CancelModal";

function ChangePassword({ setChangePassword, onSuccess }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const isDirty = useMemo(
    () => Boolean(form.current || form.next || form.confirm),
    [form],
  );
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const forceClose = () => {
    setShowCancelConfirm(false);
    setChangePassword(false);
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
    if (form.next !== form.confirm) {
      setErrors({ confirm: "Passwords do not match." });
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const res = await adminFetch("/admin/profile/password/", {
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
        if (data?.token) {
          setToken(data.token); // the old token no longer works
        }
        onSuccess?.();
        forceClose();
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
          disabled={saving}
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
        title="Discard password changes?"
        message="Are you sure you want to cancel? Any entered password fields will be cleared."
        keepLabel="Keep Editing"
        confirmLabel="Discard Changes"
      />
    </>
  );
}

export default ChangePassword;
