import React, {
  useEffect,
  useMemo,
  useRef,
  useCallback,
  useState,
} from "react";
import { Row, Col, Container } from "react-bootstrap";
import UniversityFilter from "../../components/common/UniversityFilter";
import UniversitiesList from "../../components/student/universitiesList";
import SearchBar from "../../components/common/SearchBar";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function getInitialLetter(name) {
  const firstChar = (name || "").trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(firstChar) ? firstChar : "#";
}

function StudUniv() {
  const [search, setSearch] = useState("");
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [selectedType, setSelectedType] = useState([]);
  const [activeLetter, setActiveLetter] = useState("");
  const letterRefs = useRef({});
  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  useEffect(() => {
    fetch(`${BASEURL}/universities/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => setUniversities(data))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [BASEURL]);

  const filteredUniversities = useMemo(() => {
    return universities.filter((university) => {
      const matchesSearch = (university.name || "")
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesLocation =
        selectedLocation.length > 0
          ? selectedLocation.includes(university.city)
          : true;
      const matchesType =
        selectedType.length > 0 ? selectedType.includes(university.type) : true;

      return matchesSearch && matchesLocation && matchesType;
    });
  }, [universities, search, selectedLocation, selectedType]);

  const availableLetters = useMemo(() => {
    return new Set(filteredUniversities.map((u) => getInitialLetter(u.name)));
  }, [filteredUniversities]);

  const registerLetterRef = useCallback((letter, el) => {
    if (el) {
      letterRefs.current[letter] = el;
    } else {
      delete letterRefs.current[letter];
    }
  }, []);

  const handleJumpToLetter = (letter) => {
    const target = letterRefs.current[letter];
    if (!target) return;
    setActiveLetter(letter);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) {
    return (
      <LoadingSpinner message="Loading universities..." fullScreen={false} />
    );
  }

  if (error) {
    return <p className="text-center text-danger">Error: {error.message}</p>;
  }

  return (
    <Container className="px-md-0 ps-4 pe-4 pe-sm-5">
      <div className="bg-card-gradient mt-5 p-4 rounded text-start d-flex align-items-center text-white">
        <Row className="align-items-center g-3 p-3">
          <Col xs={"auto"}>
            <div className="d-flex justify-content-start">
              <svg
                width="100"
                height="100"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 512 512"
              >
                <path
                  fill="#ffffff"
                  d="M271.9 20.2c-9.8-5.6-21.9-5.6-31.8 0l-224 128c-12.6 7.2-18.8 22-15.1 36S17.5 208 32 208h32v208l-51.2 38.4C4.7 460.4 0 469.9 0 480c0 17.7 14.3 32 32 32h448c17.7 0 32-14.3 32-32c0-10.1-4.7-19.6-12.8-25.6L448 416V208h32c14.5 0 27.2-9.8 30.9-23.8s-2.5-28.8-15.1-36l-224-128zM400 208v208h-64V208zm-112 0v208h-64V208zm-112 0v208h-64V208zm80-112a32 32 0 1 1 0 64a32 32 0 1 1 0-64"
                />
              </svg>
            </div>
          </Col>

          <Col>
            <div className="mb-1">
              <h2 className="fw-medium">Universities</h2>
            </div>
            <div>
              <p className="fs-md-7 fs-8">
                Explore all universities included in our system
              </p>
            </div>
          </Col>
        </Row>
      </div>

      <div className="mt-3 d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-md-between gap-2">
        <div className="d-flex flex-row align-items-center gap-2 flex-grow-1 min-w-0">
          <div
            className="flex-grow-1 flex-md-grow-0 min-w-0"
            style={{ width: "100%", maxWidth: "340px" }}
          >
            <SearchBar
              search={search}
              setSearch={setSearch}
              placeholder="Search University"
            />
          </div>
          <div className="flex-shrink-0">
            <UniversityFilter
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
            />
          </div>
        </div>

        <p className="fs-7 text-primary mb-0 ms-md-auto flex-shrink-0">
          Showing{" "}
          <strong className="text-primary">
            {filteredUniversities.length}
          </strong>{" "}
          {filteredUniversities.length === 1 ? "university" : "universities"}
          {filteredUniversities.length !== universities.length && (
            <>
              {" "}
              of <strong className="text-dark">{universities.length}</strong>
            </>
          )}
        </p>
      </div>

      <UniversitiesList
        universities={filteredUniversities}
        totalCount={universities.length}
        registerLetterRef={registerLetterRef}
      />

      {filteredUniversities.length > 0 && (
        <nav
          aria-label="Jump to university initial letter"
          className=" position-fixed end-0 top-50 translate-middle-y z-3 d-flex flex-column align-items-center py-2 px-md-1 px-0 me-1 shadow-sm bg-white bg-opacity-25 rounded-pill"
          style={{ userSelect: "none", lineHeight: 1.15 }}
        >
          {ALPHABET.map((letter) => {
            const hasMatches = availableLetters.has(letter);
            const isActive = activeLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={!hasMatches}
                onClick={() => handleJumpToLetter(letter)}
                className={`btn btn-link p-0 text-decoration-none fw-semibold ${
                  isActive
                    ? "text-primary text-opacity-100 text-decoration-underline"
                    : hasMatches
                      ? "text-dark text-opacity-75"
                      : "text-secondary text-opacity-25"
                }`}
                style={{ fontSize: "0.7rem", minWidth: "1.1rem" }}
              >
                {letter}
              </button>
            );
          })}
        </nav>
      )}
    </Container>
  );
}

export default StudUniv;
