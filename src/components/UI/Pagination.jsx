import React from 'react';

export const Pagination = ({ 
  currentPage, 
  totalPages, 
  totalItems,
  startIndex,
  endIndex,
  onPageChange, 
  onNext, 
  onPrevious,
  hasNextPage,
  hasPreviousPage 
}) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  return (
    <div className="pagination-container">
      <div className="pagination-info">
        <span className="pagination-text">
          Mostrando {startIndex + 1} - {endIndex} de {totalItems} resultados
        </span>
      </div>
      
      <div className="pagination-controls">
        <button
          className="btn btn-secondary btn-sm pagination-btn"
          onClick={onPrevious}
          disabled={!hasPreviousPage}
        >
          ← Anterior
        </button>
        
        <div className="pagination-numbers">
          {currentPage > 2 && (
            <>
              <button
                className="btn btn-secondary btn-sm page-number"
                onClick={() => onPageChange(1)}
              >
                1
              </button>
              {currentPage > 3 && <span className="pagination-ellipsis">...</span>}
            </>
          )}
          
          {getPageNumbers().map(pageNum => (
            <button
              key={pageNum}
              className={`btn btn-sm page-number ${
                pageNum === currentPage ? 'btn-primary' : 'btn-secondary'
              }`}
              onClick={() => onPageChange(pageNum)}
            >
              {pageNum}
            </button>
          ))}
          
          {currentPage < totalPages - 1 && (
            <>
              {currentPage < totalPages - 2 && <span className="pagination-ellipsis">...</span>}
              <button
                className="btn btn-secondary btn-sm page-number"
                onClick={() => onPageChange(totalPages)}
              >
                {totalPages}
              </button>
            </>
          )}
        </div>
        
        <button
          className="btn btn-secondary btn-sm pagination-btn"
          onClick={onNext}
          disabled={!hasNextPage}
        >
          Siguiente →
        </button>
      </div>
    </div>
  );
};

export default Pagination;