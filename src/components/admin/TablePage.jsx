import Pagination from 'react-bootstrap/Pagination';
import "../../admin.css";

function TablePage() {
  return (
    
    <div className = " mt-3 d-flex justify-content-between">
    <span className = "admin-subheading">Showing 10 of 10 results</span>
    <Pagination className = "admin-pagination" size="sm">
      <Pagination.First  />
      <Pagination.Prev />
      <Pagination.Item active>{1}</Pagination.Item>
      <Pagination.Item>{2}</Pagination.Item>
      <Pagination.Item>{3}</Pagination.Item>
      <Pagination.Item>{4}</Pagination.Item>
      <Pagination.Next />
      <Pagination.Last />
    </Pagination>

    </div>
  );
}

export default TablePage;