import React from "react";
import HighlightWithinTextarea from "react-highlight-within-textarea";

interface HighlightTableCellProps {
  text: string;
  searchText?: string;
}

const HighlightTableCell: React.FC<HighlightTableCellProps> = ({
  text,
  searchText,
}) => {
  if (!text) return null;

  return (
    <div className="w-full p-2 text-sm text-gray-900 bg-transparent">
      <HighlightWithinTextarea
        highlight={searchText || null}
        value={String(text)}
        readOnly={true}
      />
    </div>
  );
};

export default HighlightTableCell;
