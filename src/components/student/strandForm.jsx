import React from 'react';
import '../../Student.css';
import { Form } from 'react-bootstrap'
import { strand } from '../../mockData.jsx'

function StrandForm({selectedStrand, setSelectedStrand}){
    return(
        <div>
            <Form >
                {strand.map((item, index) => (
                    <div className = "text-primary-emphasis border border-primary-subtle m-1 p-2 rounded" key={index}>

                        <Form.Check
                            label={item}
                            type = "radio"
                            id={`strand-${index}-1`}
                            name = "strand"
                            checked={selectedStrand === item}
                            onChange={() => setSelectedStrand(item)}
                        />
                    </div>
                ))}
            </Form>
        </div>
    );
}


export default StrandForm;