import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Container,
  Form,
  Modal,
  Table,
  Card,
} from "react-bootstrap";
import { adminFetch, getAdminUser, hasAdminPermission } from "../../utils/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import SearchBar from "../../components/common/SearchBar";
import TablePage from "../../components/admin/TablePage";

const INITIAL_FORM = {
  username: "",
  email: "",
  first_name: "",
  last_name: "",
  password: "",
  can_edit_tables: false,
  can_train_model: false,
};

function AdminUsersPage() {
  const currentUser = getAdminUser();
  const isSuperadmin = Boolean(currentUser?.is_superuser);
  const canManageUsers = isSuperadmin || hasAdminPermission("can_manage_users");

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [editingUser, setEditingUser] = useState(null);
  const [accessForm, setAccessForm] = useState({
    can_edit_tables: false,
    can_train_model: false,
    is_active: true,
  });
  const [savingAccess, setSavingAccess] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminFetch("/admin/users/");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to load users.");
      }
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, entriesPerPage]);

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleOpenModal = () => {
    setForm(INITIAL_FORM);
    setFormErrors({});
    setShowAddModal(true);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormErrors({});
    try {
      const res = await adminFetch("/admin/users/", {
        method: "POST",
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormErrors(
          typeof data === "object" && data !== null
            ? data
            : { detail: "Could not create user." },
        );
        return;
      }
      setShowAddModal(false);
      setForm(INITIAL_FORM);
      await loadUsers();
    } catch {
      setFormErrors({ detail: "Could not reach the server." });
    } finally {
      setSaving(false);
    }
  };

  const handleOpenEditAccess = (targetUser) => {
    setEditingUser(targetUser);
    setAccessForm({
      can_edit_tables: Boolean(targetUser.can_edit_tables),
      can_train_model: Boolean(targetUser.can_train_model),
      is_active: targetUser.is_active !== false,
    });
  };

  const handleSaveAccess = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingAccess(true);
    try {
      const res = await adminFetch(`/admin/users/${editingUser.id}/`, {
        method: "PATCH",
        body: JSON.stringify(accessForm),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.detail || "Could not update user access.");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? data : u)));
      setEditingUser(null);
    } catch {
      alert("Could not reach the server.");
    } finally {
      setSavingAccess(false);
    }
  };

  const handleRemoveAccessTotally = async (targetUser) => {
    const confirmed = window.confirm(
      `Remove access completely for ${targetUser.full_name || targetUser.email}? This will revoke all permissions, sign them out, and deactivate their account.`,
    );
    if (!confirmed) return;

    try {
      const res = await adminFetch(`/admin/users/${targetUser.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ remove_access: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.detail || "Could not remove user access.");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? data : u)));
    } catch {
      alert("Could not reach the server.");
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.email?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      u.full_name?.toLowerCase().includes(q)
    );
  });

  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredUsers.length;
  const displayedUsers = filteredUsers.slice(startIndex, endIndex);

  if (loading) {
    return (
      <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
        <LoadingSpinner message="Loading users..." fullScreen={true} />
      </Container>
    );
  }

  return (
    <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
      <div className="d-flex justify-content-between align-items-start gap-2">
        <div className="d-flex gap-1 flex-column text-start">
          <h5 className="d-flex justify-content-start admin-heading m-0">
            Users List
          </h5>
          <p className="d-flex justify-content-start admin-subheading mb-0">
            List of all the admin accounts and permissions in the system.
          </p>
        </div>

        {/*{canManageUsers && (
          <Button variant="primary" size="sm" onClick={handleOpenModal}>
            <i className="bi bi-person-plus-fill me-1"></i>
            Add User
          </Button> */}
      </div>

      <hr className="w-100 my-0 divider" />

      {error && (
        <Alert variant="danger" className="mb-0 fs-7">
          {error}
        </Alert>
      )}

      <div className="d-flex flex-column gap-2">
        <div style={{ width: "100%", maxWidth: "200px" }}>
          <SearchBar
            search={search}
            setSearch={setSearch}
            placeholder="Search..."
          />
        </div>

        <div className="rounded overflow-hidden border border-primary-subtle mt-4 d-none d-lg-block bg-white">
          <Table className="mb-0 align-middle">
            <thead className="fs-7">
              <tr>
                <th className="bg-primary-subtle admin-heading text-start ps-3">
                  Name
                </th>
                <th className="bg-primary-subtle admin-heading text-start ps-3">
                  Email
                </th>
                <th className="bg-primary-subtle admin-heading text-center">
                  Role
                </th>
                <th className="bg-primary-subtle admin-heading text-center">
                  Status
                </th>
                <th className="bg-primary-subtle admin-heading text-center">
                  Edit Tables
                </th>
                <th className="bg-primary-subtle admin-heading text-center">
                  Train Model
                </th>
                {isSuperadmin && (
                  <th className="bg-primary-subtle admin-heading text-center">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {displayedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={isSuperadmin ? 7 : 6}
                    className="text-center text-muted py-4 fs-7"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                displayedUsers.map((u) => {
                  const roleLabel = u.is_superuser ? "Superadmin" : "Staff";
                  const isActive = u.is_active !== false;
                  const canModifyRow =
                    isSuperadmin && !u.is_superuser && u.id !== currentUser?.id;

                  return (
                    <tr key={u.id}>
                      <td className="text-start ps-3 fs-7 fw-semibold text-primary">
                        {u.full_name}
                      </td>
                      <td className="text-start text-break ps-3 fs-7">
                        {u.email || "—"}
                      </td>
                      <td className="text-center fs-7">
                        <Badge
                          bg={u.is_superuser ? "primary-subtle" : "secondary"}
                          text={u.is_superuser ? "primary" : "light"}
                          className="fw-normal rounded-pill px-3 py-1"
                        >
                          {roleLabel}
                        </Badge>
                      </td>
                      <td className="text-center fs-7">
                        <Badge
                          bg={isActive ? "success-subtle" : "danger-subtle"}
                          text={isActive ? "success" : "danger"}
                          className="fw-normal rounded-pill px-3 py-1"
                        >
                          {isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="text-center fs-7">
                        {u.can_edit_tables ? (
                          <i className="bi bi-check-circle-fill text-success"></i>
                        ) : (
                          <i className="bi bi-x-circle text-muted"></i>
                        )}
                      </td>
                      <td className="text-center fs-7">
                        {u.can_train_model ? (
                          <i className="bi bi-check-circle-fill text-success"></i>
                        ) : (
                          <i className="bi bi-x-circle text-muted"></i>
                        )}
                      </td>
                      {isSuperadmin && (
                        <td className="text-center fs-7">
                          {canModifyRow ? (
                            <div className="d-inline-flex gap-1">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() => handleOpenEditAccess(u)}
                              >
                                Edit Access
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleRemoveAccessTotally(u)}
                              >
                                Remove Access
                              </Button>
                            </div>
                          ) : (
                            <span className="text-muted fs-8">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </div>

        <div className="d-lg-none d-flex flex-column gap-3 mt-3">
          {displayedUsers.length === 0 ? (
            <Card className="border">
              <Card.Body className="p-3 text-center text-muted fs-7">
                No users found.
              </Card.Body>
            </Card>
          ) : (
            displayedUsers.map((u) => {
              const roleLabel = u.is_superuser ? "Superadmin" : "Staff";
              const isActive = u.is_active !== false;
              const canModifyRow =
                isSuperadmin && !u.is_superuser && u.id !== currentUser?.id;

              return (
                <Card key={u.id} className="border">
                  <Card.Body className="p-3">
                    <div className="d-flex justify-content-between align-items-center gap-2">
                      <h6 className="fw-bold text-primary text-start mb-0">
                        {u.full_name}
                      </h6>
                      <Badge
                        bg={u.is_superuser ? "primary-subtle" : "secondary"}
                        text={u.is_superuser ? "primary" : "light"}
                        className="fw-normal rounded-pill px-3 py-1"
                      >
                        {roleLabel}
                      </Badge>
                    </div>
                    <hr className="my-3 divider-light" />
                    <div className="d-flex justify-content-between align-items-center gap-2">
                      <span className="fs-7 fw-semibold text-start">
                        Status
                      </span>
                      <Badge
                        bg={isActive ? "success-subtle" : "danger-subtle"}
                        text={isActive ? "success" : "danger"}
                        className="fw-normal rounded-pill px-3 py-1"
                      >
                        {isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="d-flex justify-content-between align-items-center gap-2 mt-3">
                      <span className="fs-7 fw-semibold text-start">Email</span>
                      <span className="fs-7 text-end text-break">
                        {u.email || "—"}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center gap-2 mt-3">
                      <span className="fs-7 fw-semibold text-start">
                        Edit Tables
                      </span>
                      <span className="fs-7 text-end">
                        {u.can_edit_tables ? (
                          <i className="bi bi-check-circle-fill text-success"></i>
                        ) : (
                          <i className="bi bi-x-circle text-muted"></i>
                        )}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center gap-2 mt-3">
                      <span className="fs-7 fw-semibold text-start">
                        Train Model
                      </span>
                      <span className="fs-7 text-end">
                        {u.can_train_model ? (
                          <i className="bi bi-check-circle-fill text-success"></i>
                        ) : (
                          <i className="bi bi-x-circle text-muted"></i>
                        )}
                      </span>
                    </div>

                    {canModifyRow && (
                      <div className="d-flex justify-content-end gap-2 mt-3 pt-2 border-top">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleOpenEditAccess(u)}
                        >
                          Edit Access
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleRemoveAccessTotally(u)}
                        >
                          Remove Access
                        </Button>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              );
            })
          )}
        </div>

        <TablePage
          entriesPerPage={entriesPerPage}
          setEntriesPerPage={setEntriesPerPage}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
          totalEntries={totalEntries}
        />
      </div>

      {/* Add User Modal */}
      <Modal
        centered
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">Add User</Modal.Title>
        </Modal.Header>

        <Form onSubmit={handleCreateUser}>
          <Modal.Body className="d-flex flex-column gap-3 text-start fs-7">
            {formErrors.detail && (
              <Alert variant="danger" className="mb-0 py-2">
                {formErrors.detail}
              </Alert>
            )}

            <Form.Group>
              <Form.Label className="fs-8 fw-semibold mb-1">
                Username
              </Form.Label>
              <Form.Control
                type="text"
                size="sm"
                name="username"
                value={form.username}
                onChange={handleFieldChange}
                placeholder="Optional — auto-generated from email if blank"
              />
              {formErrors.username && (
                <div className="text-danger fs-8 mt-1">
                  {formErrors.username.join(" ")}
                </div>
              )}
            </Form.Group>

            <Form.Group>
              <Form.Label className="fs-8 fw-semibold mb-1">Email</Form.Label>
              <Form.Control
                type="email"
                size="sm"
                name="email"
                value={form.email}
                onChange={handleFieldChange}
                required
              />
              {formErrors.email && (
                <div className="text-danger fs-8 mt-1">
                  {formErrors.email.join(" ")}
                </div>
              )}
            </Form.Group>

            <div className="row g-2">
              <div className="col-12 col-sm-6">
                <Form.Group>
                  <Form.Label className="fs-8 fw-semibold mb-1">
                    First Name
                  </Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleFieldChange}
                  />
                </Form.Group>
              </div>
              <div className="col-12 col-sm-6">
                <Form.Group>
                  <Form.Label className="fs-8 fw-semibold mb-1">
                    Last Name
                  </Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleFieldChange}
                  />
                </Form.Group>
              </div>
            </div>

            <Form.Group>
              <Form.Label className="fs-8 fw-semibold mb-1">
                Password
              </Form.Label>
              <Form.Control
                type="password"
                size="sm"
                name="password"
                value={form.password}
                onChange={handleFieldChange}
                required
              />
              {formErrors.password && (
                <div className="text-danger fs-8 mt-1">
                  {formErrors.password.join(" ")}
                </div>
              )}
            </Form.Group>

            <div className="border rounded p-2 d-flex flex-column gap-2 bg-light">
              <div className="fw-semibold fs-8 text-primary">Permissions</div>
              <Form.Check
                type="checkbox"
                name="can_edit_tables"
                label="Allow adding, editing, and deleting table records"
                checked={form.can_edit_tables}
                onChange={handleFieldChange}
              />
              <Form.Check
                type="checkbox"
                name="can_train_model"
                label="Allow uploading CSV and retraining the model"
                checked={form.can_train_model}
                onChange={handleFieldChange}
              />
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button
              type="button"
              variant="outline-primary"
              size="sm"
              onClick={() => setShowAddModal(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? "Saving..." : "Create User"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Access Modal (Superadmin) */}
      <Modal
        centered
        show={Boolean(editingUser)}
        onHide={() => setEditingUser(null)}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            Edit User Access
          </Modal.Title>
        </Modal.Header>

        <Form onSubmit={handleSaveAccess}>
          <Modal.Body className="d-flex flex-column gap-3 text-start fs-7">
            <div>
              <div className="fw-semibold text-primary">
                {editingUser?.full_name}
              </div>
              <div className="text-muted fs-8">{editingUser?.email}</div>
            </div>

            <div className="border rounded p-3 d-flex flex-column gap-2 bg-light">
              <Form.Check
                type="checkbox"
                label="Allow adding, editing, and deleting table records"
                checked={accessForm.can_edit_tables}
                onChange={(e) =>
                  setAccessForm((prev) => ({
                    ...prev,
                    can_edit_tables: e.target.checked,
                  }))
                }
              />
              <Form.Check
                type="checkbox"
                label="Allow uploading CSV and retraining the model"
                checked={accessForm.can_train_model}
                onChange={(e) =>
                  setAccessForm((prev) => ({
                    ...prev,
                    can_train_model: e.target.checked,
                  }))
                }
              />
              <hr className="my-1" />
              <Form.Check
                type="checkbox"
                label="Account active (can sign in to admin)"
                checked={accessForm.is_active}
                onChange={(e) =>
                  setAccessForm((prev) => ({
                    ...prev,
                    is_active: e.target.checked,
                  }))
                }
              />
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button
              type="button"
              variant="outline-primary"
              size="sm"
              onClick={() => setEditingUser(null)}
              disabled={savingAccess}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={savingAccess}
            >
              {savingAccess ? "Saving..." : "Save Access"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default AdminUsersPage;
