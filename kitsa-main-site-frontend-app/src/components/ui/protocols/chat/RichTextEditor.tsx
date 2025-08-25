import React, { useEffect, useRef, useState } from "react";
import ReactQuill, { Range } from "react-quill";
import "react-quill/dist/quill.snow.css";

interface ReactQuillEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  height?: number;
  setSelectedText: (value: string) => void;
  setSelectedRange: (value: Range) => void;
}

export default function RichTextEditor({
  value,
  onChange,
  readOnly = false,
  height = 500,
  setSelectedText,
  setSelectedRange,
}: ReactQuillEditorProps) {
  const quillRef = useRef<ReactQuill>(null);
  const [lastSelectedRange, setLastSelectedRange] = useState<Range | null>(
    null
  );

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
    "background",
  ];

  const handleBlur = (previousRange: Range, source: any, editor: any) => {
    // When the editor loses focus, apply the custom highlight to the last selected range.
    const curEditor = quillRef.current?.getEditor();
    if (!curEditor) return;

    console.log(previousRange);

    if (lastSelectedRange && lastSelectedRange.length > 0) {
      curEditor.formatText(lastSelectedRange.index, lastSelectedRange.length, {
        background: "#ffeb3b",
      });
    }
  };

  useEffect(() => {
    const quill = quillRef.current?.getEditor();

    if (quill) {
      const handleSelectionChange = (
        range: Range,
        oldRange: Range,
        source: any
      ) => {
        console.log(range, oldRange, lastSelectedRange);
        // Clear old highlight if needed
        if (range !== null && oldRange && oldRange.length > 0) {
          quill.formatText(oldRange.index, oldRange.length, {
            background: false, // Clear highlight
          });
        }

        if (range) {
          if (range.length === 0) {
            // No selection, so clear the saved range and text
            setSelectedText("");
            if (lastSelectedRange && lastSelectedRange.length > 0) {
              quill.formatText(range.index, range.length, false);
            }
            setSelectedRange(null);
            setLastSelectedRange(null);
          } else {
            const text = quill.getText(range.index, range.length);
            setSelectedText(text);
            setSelectedRange(range);
            setLastSelectedRange(range); // Save the latest selection range

            // Apply new highlight immediately
            quill.formatText(range.index, range.length, {
              background: "#ffeb3b",
            });
          }
        }
      };

      quill.on("selection-change", handleSelectionChange);

      return () => {
        quill.off("selection-change", handleSelectionChange);
      };
    }
  }, [setSelectedText, setSelectedRange]);

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <ReactQuill
        theme="snow"
        value={value}
        ref={quillRef}
        onChange={onChange}
        onBlur={handleBlur} // Add the onBlur handler here
        readOnly={readOnly}
        modules={modules}
        formats={formats}
        style={{ height: `${height}px` }}
        placeholder="Enter your protocol content here..."
      />
    </div>
  );
}
