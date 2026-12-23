import { Form, Pagination } from "react-bootstrap";
import "../../admin.css";
function TablePage({
  entriesPerPage,
  setEntriesPerPage,
  setCurrentPage,
  currentPage,
  totalEntries,
}) {
  const totalPages = Math.max(1, Math.ceil(totalEntries / entriesPerPage));
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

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
          <option value="20">20</option>
          <option value="30">30</option>
          <option value="40">40</option>
          <option value="50">50</option>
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
          disabled={currentPage >= totalPages}
        />
        <Pagination.Last
          onClick={() => handlePageChange(totalPages)}
          disabled={currentPage >= totalPages}
        />
      </Pagination>
    </div>
  );
}

export default TablePage;
