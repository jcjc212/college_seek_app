import { Form, Pagination } from "react-bootstrap";
import "../../admin.css";
function TablePage({
  entriesPerPage,
  setEntriesPerPage,
  setCurrentPage,
  currentPage,
  totalEntries,
}) {
  const pageNumbers = [];

  for (let i = 1; i <= Math.ceil(totalEntries / entriesPerPage); i++) {
    pageNumbers.push(i);
  }

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };
  return (
    <div className="mt-3 d-flex flex-md-row flex-column gap-3 align-items-center justify-content-between">
      <div className="d-flex align-items-center gap-2">
        <Form.Select
          className="w-auto"
          size="sm"
          value={entriesPerPage}
          onChange={(e) => {
            setEntriesPerPage(Number(e.target.value));
            setCurrentPage(1);
          }}
        >
          <option value="10">10</option>
          <option value="15">15</option>
          <option value="20">20</option>
        </Form.Select>
        <span className="admin-subheading">entries per page</span>
      </div>

      <Pagination className="admin-pagination mb-0" size="sm">
        <Pagination.First
          onClick={() => handlePageChange(1)}
          disabled={currentPage === 1}
        />
        <Pagination.Prev
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        />
        {pageNumbers.map((number) => (
          <Pagination.Item
            key={number}
            active={number === currentPage}
            onClick={() => handlePageChange(number)}
          >
            {number}
          </Pagination.Item>
        ))}
        <Pagination.Next
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === pageNumbers[pageNumbers.length - 1]}
        />
        <Pagination.Last
          onClick={() => handlePageChange(pageNumbers[pageNumbers.length - 1])}
          disabled={currentPage === pageNumbers[pageNumbers.length - 1]}
        />
      </Pagination>
    </div>
  );
}

export default TablePage;
