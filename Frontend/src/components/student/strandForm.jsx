import React from 'react';
import '../../Student.css';
import { Form } from 'react-bootstrap'

 
function StrandForm({strands, selectedStrand, setSelectedStrand}){
    return(
        <Form >
            {strands.map((strand) => (
                <div className = "text-primary-emphasis border border-primary-subtle m-1 p-2 rounded" key={strand.id}>
                    <Form.Check
                        label={strand.name}
                        type = "radio"
                        id={`strand-${strand.id}-1`}
                        name = "strand"
                        checked={selectedStrand === strand.id}
                        onChange={() => setSelectedStrand(strand.id)}
                    />
                </div>
            ))}
        </Form>
    );
}


export default StrandForm;