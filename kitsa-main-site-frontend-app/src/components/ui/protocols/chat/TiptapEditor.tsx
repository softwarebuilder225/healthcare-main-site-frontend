import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { useEffect, useState } from "react";

// Types for commenting system
interface SelectionRange {
  index: number;
  length: number;
  text: string;
  id?: string;
}

interface Comment {
  id: string;
  range: SelectionRange;
  text: string;
  author: string;
  timestamp: Date;
  resolved?: boolean;
}

interface TiptapEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  setSelectedText: (value: string) => void;
  setSelectedRange: (value: SelectionRange | null) => void;
  title?: string;
  headerIcon?: React.ReactNode;
  // Commenting system props
  comments?: Comment[];
}

export default function TiptapEditor({
  value,
  onChange,
  readOnly = false,
  setSelectedText,
  setSelectedRange,
  comments = [],
  title,
  headerIcon,
}: TiptapEditorProps) {
  const [currentSelection, setCurrentSelection] =
    useState<SelectionRange | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Configure built-in extensions
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
        codeBlock: {
          HTMLAttributes: {
            class: "code-block",
          },
        },
        blockquote: {
          HTMLAttributes: {
            class: "blockquote",
          },
        },
      }),
      Highlight.configure({
        HTMLAttributes: {
          class: "highlight",
        },
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
    },
    onSelectionUpdate: ({ editor }) => {
      const { from, to } = editor.state.selection;
      const selectedText = editor.state.doc.textBetween(from, to, "");

      if (selectedText.trim() && selectedText.length > 0) {
        const range: SelectionRange = {
          index: from,
          length: to - from,
          text: selectedText.trim(),
          id: `selection-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 9)}`,
        };

        setCurrentSelection(range);
        setSelectedText(selectedText.trim());
        setSelectedRange(range);

        // Highlight selected text for commenting
        editor.chain().focus().setHighlight().run();
      } else {
        if (currentSelection) {
          setCurrentSelection(null);
          setSelectedText("");
          setSelectedRange(null);
        }
      }
    },
    editable: !readOnly,
    immediatelyRender: false,
  });

  // Update editor's editable state when readOnly prop changes
  useEffect(() => {
    if (editor) {
      editor.setEditable(!readOnly);
    }
  }, [editor, readOnly]);

  // Update editor content when value prop changes
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [editor, value]);

  // Apply comment highlights when editor loads
  useEffect(() => {
    if (editor && comments.length > 0) {
      comments.forEach((comment) => {
        if (!comment.resolved) {
          editor
            .chain()
            .focus()
            .setTextSelection({
              from: comment.range.index,
              to: comment.range.index + comment.range.length,
            })
            .setHighlight()
            .run();
        }
      });
    }
  }, [editor, comments]);

  if (!editor) {
    return (
      <div className="border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="animate-pulse bg-gray-200 h-96"></div>
      </div>
    );
  }

  return (
    <div className="w-full relative">
      {/* Header */}
      {title && (
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-white to-gray-50 rounded-t-lg shadow-sm">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              {headerIcon ? (
                headerIcon
              ) : (
                <span className="text-white text-sm font-bold">📝</span>
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Editor Container */}
      <div className="bg-white border border-t-0 border-gray-200 shadow-lg overflow-hidden relative rounded-b-lg">
        <EditorContent editor={editor} className="tiptap-editor" />
      </div>
    </div>
  );
}
