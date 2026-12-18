import React from "react";
import { useState, useEffect } from "react";
import "../../Student.css";
import { Row, Col, Container } from "react-bootstrap";
import ProgramsList from "../../components/student/programsList";
import SearchBar from "../../components/common/SearchBar";
import LoadingSpinner from "../../components/common/LoadingSpinner";

function StudProgram() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  useEffect(() => {
    fetch(`${BASEURL}/programs/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => setPrograms(data))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [BASEURL]);

  if (loading) {
    return <LoadingSpinner message="Loading programs..." fullScreen={false} />;
  }

  if (error) {
    return <p className="text-center text-danger">Error: {error.message}</p>;
  }

  const filteredProgram = programs.filter((program) => {
    const matchesSearch = program.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesSearch;
  });

  return (
    <Container className="px-md-0 px-4">
      <div className="bg-card-gradient mt-5 p-4 rounded text-start d-flex align-items-center text-white">
        <Row className="align-items-center g-3">
          <Col xs={"auto"}>
            <div className="d-flex justify-content-start">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="140"
                height="140"
                viewBox="0 0 24 24"
                fill="#ffffff"
              >
                <g
                  fill="none"
                  stroke="#ffffff"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                >
                  <path d="M12 15a3 3 0 1 0 6 0a3 3 0 1 0-6 0" />
                  <path d="M13 17.5V22l2-1.5l2 1.5v-4.5" />
                  <path d="M10 19H5a2 2 0 0 1-2-2V7c0-1.1.9-2 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-1 1.73M6 9h12M6 12h3m-3 3h2" />
                </g>
              </svg>
            </div>
          </Col>
          <Col>
            <div className="mb-1">
              <h2 className="fw-medium">Programs</h2>
            </div>
            <div>
              <p className="fs-md-7 fs-8">
                Explore all programs included in our system
              </p>
            </div>
          </Col>
        </Row>
      </div>

      <div className="mt-3 d-flex align-items-center gap-2">
        <div style={{ width: "100%", maxWidth: "200px" }}>
          <SearchBar
            search={search}
            setSearch={setSearch}
            placeholder="Search..."
          />
        </div>
      </div>

      <ProgramsList programs={filteredProgram} />
    </Container>
  );
}

export default StudProgram;
