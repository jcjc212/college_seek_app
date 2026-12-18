import { useEffect, useState } from "react";
import { Alert, Badge, Card, Container, Table } from "react-bootstrap";
import { adminFetch } from "../../utils/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import SearchBar from "../../components/common/SearchBar";
import TablePage from "../../components/admin/TablePage";
import "../../admin.css";

const formatDate = (isoDate) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const ACTION_BADGE = {
  CREATE: { bg: "success-subtle", text: "success" },
  CREATE_USER: { bg: "success-subtle", text: "success" },
  ACTIVATE_USER: { bg: "success-subtle", text: "success" },
  UPDATE: { bg: "warning-subtle", text: "warning" },
  ARCHIVE: { bg: "warning-subtle", text: "warning" },
  DEACTIVATE_USER: { bg: "danger-subtle", text: "danger" },
  DELETE: { bg: "danger-subtle", text: "danger" },
  RETRAIN_MODEL: { bg: "primary-subtle", text: "primary" },
};

function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminFetch("/admin/audit-logs/")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.detail || "Failed to load audit logs.");
        }
        return data;
      })
      .then((data) => {
        if (active) setLogs(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load audit logs.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, entriesPerPage]);

  const filteredLogs = logs.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.actor?.toLowerCase().includes(q) ||
      item.action?.toLowerCase().includes(q) ||
      item.target?.toLowerCase().includes(q) ||
      item.details?.toLowerCase().includes(q)
    );
  });

  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredLogs.length;
  const displayedLogs = filteredLogs.slice(startIndex, endIndex);

  if (loading) {
    return (
      <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
        <LoadingSpinner message="Loading audit logs..." fullScreen={true} />
      </Container>
    );
  }

  return (
    <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
      <div className="d-flex gap-1 flex-column text-start">
        <h5 className="d-flex justify-content-start admin-heading m-0">
          Audit Logs
        </h5>
        <p className="d-flex justify-content-start admin-subheading mb-0">
          Record of administrative changes, user creation, and model updates.
        </p>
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

        <div className="rounded overflow-hidden border border-primary-subtle mt-4 d-none d-md-block bg-white">
          <Table className="mb-0 align-middle">
            <thead className="fs-7">
              <tr>
                <th className="bg-primary-subtle admin-heading text-start ps-3">
                  Date
                </th>
                <th className="bg-primary-subtle admin-heading text-start ps-3">
                  User
                </th>
                <th className="bg-primary-subtle admin-heading text-center">
                  Action
                </th>
                <th className="bg-primary-subtle admin-heading text-start ps-3">
                  Target
                </th>
                <th className="bg-primary-subtle admin-heading text-start ps-3">
                  Details
                </th>
              </tr>
            </thead>
            <tbody>
              {displayedLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4 fs-7">
                    No audit logs found.
                  </td>
                </tr>
              ) : (
                displayedLogs.map((log) => {
                  const badge = ACTION_BADGE[log.action] || {
                    bg: "secondary",
                    text: "light",
                  };
                  return (
                    <tr key={log.id}>
                      <td className="text-start ps-3 fs-7 text-nowrap">
                        {formatDate(log.date)}
                      </td>
                      <td className="text-start ps-3 fs-7">{log.actor}</td>
                      <td className="text-center fs-7">
                        <Badge
                          bg={badge.bg}
                          text={badge.text}
                          className="fw-normal rounded-pill px-3 py-1"
                        >
                          {log.action}
                        </Badge>
                      </td>
                      <td className="text-start ps-3 fs-7 fw-semibold text-primary">
                        {log.target}
                      </td>
                      <td className="text-start ps-3 fs-7">
                        {log.details || "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </div>

        <div className="d-md-none d-flex flex-column gap-3 mt-3">
          {displayedLogs.length === 0 ? (
            <Card className="border">
              <Card.Body className="p-3 text-center text-muted fs-7">
                No audit logs found.
              </Card.Body>
            </Card>
          ) : (
            displayedLogs.map((log) => {
              const badge = ACTION_BADGE[log.action] || {
                bg: "secondary",
                text: "light",
              };
              return (
                <Card key={log.id} className="border">
                  <Card.Body className="p-3">
                    <div className="d-flex justify-content-between align-items-center gap-2">
                      <h6 className="fw-bold text-primary text-start mb-0">
                        {log.target}
                      </h6>
                      <Badge
                        bg={badge.bg}
                        text={badge.text}
                        className="fw-normal rounded-pill px-3 py-1"
                      >
                        {log.action}
                      </Badge>
                    </div>
                    <hr className="my-3 divider-light" />
                    <div className="d-flex justify-content-between align-items-center gap-2">
                      <span className="fs-7 fw-semibold text-start">Date</span>
                      <span className="fs-7 text-end">
                        {formatDate(log.date)}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center gap-2 mt-3">
                      <span className="fs-7 fw-semibold text-start">User</span>
                      <span className="fs-7 text-end">{log.actor}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center gap-2 mt-3">
                      <span className="fs-7 fw-semibold text-start">
                        Details
                      </span>
                      <span className="fs-7 text-end text-break">
                        {log.details || "—"}
                      </span>
                    </div>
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
    </Container>
  );
}

export default AdminAuditLogsPage;
