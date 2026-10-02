import React from 'react';
import { useState } from "react";
import '../../Student.css';
import { Row, Col, Button, Container, InputGroup, Form} from 'react-bootstrap'
import ProgramsList from '../../components/student/programsList';
import SearchBar from '../../components/common/SearchBar';
import { programs } from '../../mockData.jsx'


function StudProgram(){
     const [search, setSearch] = useState("");
        
        const filteredProgram = programs.filter((program) => {
            const matchesSearch = program.name
            .toLowerCase()
            .includes(search.toLowerCase()
            ); 
    
            return matchesSearch;
        });
    return(
       <Container>
            <div className = "bg-card-gradient mt-5 p-4 rounded text-start d-flex align-items-center text-white">
                <Row>
                    <Col xs={"auto"}>
                        <div className = "d-flex justify-content-start">
                            <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 24 24" fill="#ffffff">
                                <g fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
                                    <path d="M12 15a3 3 0 1 0 6 0a3 3 0 1 0-6 0"/><path d="M13 17.5V22l2-1.5l2 1.5v-4.5"/>
                                    <path d="M10 19H5a2 2 0 0 1-2-2V7c0-1.1.9-2 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-1 1.73M6 9h12M6 12h3m-3 3h2"/>
                                </g>
                            </svg>
                        </div>
                    </Col>
                    <Col xs={"auto"}>
                        <div className = "py-3">
                            <h1>Programs</h1>
                        </div>
                        <div>
                            <p>Explore all programs included in our system</p>
                        </div>
                    </Col>
                </Row>
            </div>

            <div className = "mt-3 d-flex align-items-center gap-2">
                 <SearchBar 
                    search={search}
                    setSearch={setSearch}
                    placeholder="Search Program"/>
            </div>

            <ProgramsList programs={filteredProgram}/>
       </Container>
    );
}

export default StudProgram;