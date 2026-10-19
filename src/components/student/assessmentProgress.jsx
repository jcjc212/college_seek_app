
import { Container } from 'react-bootstrap';

function AssessmentProgress({currentStage, labels}){
    return (
        <Container>
            <div className = "border border-primary-subtle rounded mx-auto my-3 w-75 py-3 px-5 bg-white bg-opacity-50 progress-container">
            <div className = "d-flex flex-row justify-content-between align-items-center m-1 progress-step">
                    <div className = "progress-line">
                        <div className= {`progress-line-active stage-${currentStage}`}></div>
                    </div>

                    {labels.map((label, index) => (
                        <div 
                            key={label}
                            className={`circle d-flex justify-content-center align-items-center ${
                                index + 1 <= currentStage ? 'active' : ''
                            }`}
                            aria-label={label}
                            aria-current={
                                index + 1 === currentStage ? 'step' : undefined
                            }  
                        >  
                        {index + 1}
                        </div>
                    ))}
            </div>
            </div>
        </Container>
    );
}

export default AssessmentProgress;