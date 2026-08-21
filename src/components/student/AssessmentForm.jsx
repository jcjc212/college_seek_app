import React from 'react';
import '../../Student.css';
import { Form } from 'react-bootstrap'


function AssessmentForm(){
    return(
        <div>
            <Form className = "text-primary-emphasis">
                {['radio'].map((type) => (
                    <div key={`inline-${type}`}>
                        <Form.Check
                            inline
                            label="Strongly Dislike"
                            type = {type}
                            id={`inline-${type}-1`}
                            name = "button"
                        />
                        <Form.Check
                            inline
                            label="Dislike"
                            type = {type}
                            id={`inline-${type}-1`}
                            name = "button"
                        />
                        <Form.Check
                            inline
                            label="Unsure"
                            type = {type}
                            id={`inline-${type}-1`}
                            name = "button"
                        />
                        <Form.Check
                            inline
                            label="Like"
                            type = {type}
                            id={`inline-${type}-1`}
                            name = "button"
                        />
                        <Form.Check
                            inline
                            label="Strongly Like"
                            type = {type}
                            id={`inline-${type}-1`}
                            name = "button"
                        />
                    </div>
                ))}
            </Form>
        </div>
    );
}


export default AssessmentForm;