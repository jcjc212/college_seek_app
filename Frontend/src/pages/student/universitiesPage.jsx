import { React, useEffect, useState, useMemo, useCallback } from "react";
import { Row, Col, Container, Button } from "react-bootstrap";
import UniversityFilter from "../../components/common/UniversityFilter";
import UniversitiesList from "../../components/student/universitiesList";
import SearchBar from "../../components/common/SearchBar";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import UniversityMapModal from "../../components/student/MapModal";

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
  const [showMap, setShowMap] = useState(false);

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

      <div className="mt-3 d-flex align-items-center gap-2">
        <SearchBar
          search={search}
          setSearch={setSearch}
          placeholder="Search University"
        />
        <UniversityFilter
          selectedLocation={selectedLocation}
          setSelectedLocation={setSelectedLocation}
          selectedType={selectedType}
          setSelectedType={setSelectedType}
        />
        <Button
          variant="brand"
          className="text-nowrap text-white ms-auto"
          onClick={() => setShowMap(true)}
        >
          <i className="bi bi-geo-alt-fill me-1" />
          View Map
        </Button>
      </div>

      <UniversitiesList universities={filteredUniversities} />

      <UniversityMapModal
        show={showMap}
        onHide={() => setShowMap(false)}
        universities={filteredUniversities}
      />
    </Container>
  );
}

export default StudUniv;
