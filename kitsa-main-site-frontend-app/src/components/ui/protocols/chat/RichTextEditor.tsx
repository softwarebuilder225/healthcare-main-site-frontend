import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

import React from "react";

interface ReactQuillEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  height?: number;
}

export default function RichTextEditor({
  value,
  onChange,
  readOnly = false,
  height = 500,
}: ReactQuillEditorProps) {
  // ReactQuill configuration
  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ indent: "-1" }, { indent: "+1" }],
      ["link"],
      [{ align: [] }],
      ["clean"],
    ],
  };

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "bullet",
    "indent",
    "link",
    "align",
  ];

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        modules={modules}
        formats={formats}
        style={{ height: `${height}px` }}
        placeholder="Enter your protocol content here..."
      />
    </div>
  );
}
