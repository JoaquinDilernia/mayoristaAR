import React, { useState } from 'react';

export const TruncatedText = ({ text, maxLength = 50, className = '' }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  if (!text) return '-';
  
  const shouldTruncate = text.length > maxLength;
  const displayText = isExpanded || !shouldTruncate 
    ? text 
    : `${text.substring(0, maxLength)}...`;

  if (!shouldTruncate) {
    return <span className={className}>{text}</span>;
  }

  return (
    <div className={`truncated-text ${className}`}>
      <span className="truncated-content">{displayText}</span>
      <button
        className="btn-link truncate-toggle"
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
        type="button"
      >
        {isExpanded ? 'Ver menos' : 'Ver más'}
      </button>
    </div>
  );
};

export default TruncatedText;