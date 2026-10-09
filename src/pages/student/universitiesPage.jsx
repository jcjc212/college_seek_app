import React from "react";
import "../../Student.css";
import {
  Row,
  Col,
  Button,
  Container,
  InputGroup,
  Form,
  Dropdown,
} from "react-bootstrap";
import UniversityFilter from "../../components/common/UniversityFilter";
import UniversitiesList from "../../components/student/universitiesList";
import { useState } from "react";
import SearchBar from "../../components/common/SearchBar";
import { universities } from "../../mockData.jsx";

function StudUniv() {
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [minTuition, setMinTuition] = useState("");
  const [maxTuition, setMaxTuition] = useState("");

  const filteredUniversities = universities.filter((university) => {
    const matchesSearch = university.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesLocation =
      selectedLocation.length > 0
        ? selectedLocation.includes(university.city)
        : true;
    const matchesTuition =
      (minTuition !== ""
        ? university.minTuition >= Number(minTuition)
        : true) &&
      (maxTuition !== "" ? university.maxTuition <= Number(maxTuition) : true);

    return matchesSearch && matchesLocation && matchesTuition;
  });

  return (
    <Container>
      <div className="bg-card-gradient mt-5 p-4 rounded text-start d-flex align-items-center text-white">
        <div className="d-flex justify-start">
          <Row>
            <Col xs={"auto"}>
              <div className="d-flex justify-content-start m-3">
                <svg
                  width="120"
                  height="120"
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

            <Col xs={"auto"}>
              <div className="py-3">
                <h1>Universities</h1>
              </div>
              <div>
                <p>Explore all universities included in our system</p>
              </div>
            </Col>
          </Row>
        </div>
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
          minTuition={minTuition}
          setMinTuition={setMinTuition}
          maxTuition={maxTuition}
          setMaxTuition={setMaxTuition}
        />
      </div>

      <UniversitiesList universities={filteredUniversities} />
    </Container>
  );
}

export default StudUniv;
