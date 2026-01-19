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
  // Display em dash for empty strings
  if (text === "") return <span className="text-gray-400">—</span>;

  return (
    <div className="w-full p-2 text-sm text-gray-900 bg-transparent">
      <HighlightWithinTextarea
        highlight={searchText || null}
        value={text}
        readOnly={true}
      />
    </div>
  );
};

export default HighlightTableCell;
