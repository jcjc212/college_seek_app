import { useEffect, useState } from "react";
import { Form, Button, Spinner } from "react-bootstrap";

const BASEURL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");

function AlumniProfile({ token }) {
  const [programs, setPrograms] = useState([]);
  const [status, setStatus] = useState("");
  const [schoolYear, setSchoolYear] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("");
  const [otherProgram, setOtherProgram] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${BASEURL}/programs/active/`).then((r) => r.json()),
      fetch(`${BASEURL}/auth/enrolled-program/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((r) => r.json()),
    ])
      .then(([programList, profileData]) => {
        if (!active) return;
        setPrograms(Array.isArray(programList) ? programList : []);
        setStatus(profileData.status || "");
        setSchoolYear(profileData.school_year || "");
        if (profileData.enrolled_program) {
          setSelectedProgram(String(profileData.enrolled_program));
        } else if (profileData.enrolled_program_other) {
          setSelectedProgram("other");
        }
        setOtherProgram(profileData.enrolled_program_other || "");
      })
      .catch(() => {
        if (active) {
          setFeedback({ type: "danger", text: "Could not load your enrollment details." });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    if (selectedProgram === "other" && !otherProgram.trim()) {
      return setFeedback({ type: "danger", text: "Please enter your college program." });
    }

    setSaving(true);
    try {
      const res = await fetch(`${BASEURL}/auth/enrolled-program/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          enrolled_program: selectedProgram === "other" ? null : selectedProgram || null,
          enrolled_program_other: selectedProgram === "other" ? otherProgram.trim() : "",
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Could not save changes.");
      setFeedback({ type: "success", text: data?.message || "Saved!" });
    } catch (err) {
      setFeedback({ type: "danger", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Spinner animation="border" size="sm" />;
  }

  return (
    <div className="bg-white border rounded-4 p-4 mt-4 text-start">
      <h5 className="fw-bold text-primary-emphasis mb-1">
        College Enrollment Update
      </h5>
      <p className="text-muted small mb-3">
        Status: <strong className="text-capitalize">{status || "Student"}</strong>
        {schoolYear ? ` (S.Y. ${schoolYear})` : ""}
      </p>

      <Form onSubmit={handleSave}>
        <Form.Group className="mb-3" controlId="enrolledProgram">
          <Form.Label>Enrolled College Program</Form.Label>
          <Form.Select
            value={selectedProgram}
            onChange={(e) => setSelectedProgram(e.target.value)}
          >
            <option value="">Select your program...</option>
            {programs.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
            <option value="other">Other (not listed)</option>
          </Form.Select>
        </Form.Group>

        {selectedProgram === "other" && (
          <Form.Group className="mb-3" controlId="enrolledProgramOther">
            <Form.Label>Specify Program Name</Form.Label>
            <Form.Control
              type="text"
              value={otherProgram}
              onChange={(e) => setOtherProgram(e.target.value)}
              placeholder="e.g. BS Architecture"
            />
          </Form.Group>
        )}

        {feedback.text && (
          <div className={`alert alert-${feedback.type} py-2 small`} role="alert">
            {feedback.text}
          </div>
        )}

        <Button
          type="submit"
          variant="brand"
          className="fw-semibold text-white"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Enrollment Info"}
        </Button>
      </Form>
    </div>
  );
}

export default AlumniProfile;