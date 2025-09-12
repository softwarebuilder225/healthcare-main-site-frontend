import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { useEffect, useState } from "react";
import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { SectionComment } from "@/types/protocol-agent";

// Types for commenting system
interface SelectionRange {
  index: number;
  length: number;
  text: string;
  id?: string;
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
  comments: SectionComment[];
  selectedComment: SectionComment | null;
}

// Comment highlighting extension using decorations
const CommentHighlight = Extension.create({
  name: "commentHighlight",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("commentHighlight"),
        state: {
          init() {
            return DecorationSet.empty;
          },
          apply(tr, decorationSet) {
            // Get the selected comment from the transaction metadata
            const selectedComment = tr.getMeta("selectedComment");

            if (selectedComment) {
              const { absolute_start, absolute_end } =
                selectedComment.anchor_data;

              // Create decoration for the selected comment
              const decoration = Decoration.inline(
                absolute_start,
                absolute_end,
                {
                  class: "comment-highlight-decoration",
                }
              );

              return DecorationSet.create(tr.doc, [decoration]);
            }

            // If no selected comment, return empty decoration set
            return DecorationSet.empty;
          },
        },
        props: {
          decorations(state) {
            return this.getState(state);
          },
        },
      }),
    ];
  },
});

// Toolbar Button Component
const ToolbarButton = ({
  onClick,
  isActive = false,
  disabled = false,
  children,
  title,
}: {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title?: string;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`
      px-2 py-1.5 rounded text-sm font-medium transition-all duration-150
      ${
        isActive
          ? "bg-blue-100 text-blue-700 border border-blue-200"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      }
      ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "cursor-pointer active:scale-95"
      }
      flex items-center justify-center min-w-[32px] h-8
    `}
  >
    {children}
  </button>
);

// Toolbar Separator
const Separator = () => <div className="w-px h-6 bg-gray-300 mx-1" />;

export default function TiptapEditor({
  value,
  onChange,
  readOnly = false,
  setSelectedText,
  setSelectedRange,
  comments,
  selectedComment,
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
      CommentHighlight, // Add our custom comment highlighting extension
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
            .substring(2, 9)}`,
        };

        setCurrentSelection(range);
        setSelectedText(selectedText.trim());
        setSelectedRange(range);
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

  // Handle comment highlighting when selectedComment changes
  useEffect(() => {
    if (!editor) return;

    // Use transaction to update comment highlighting without modifying content
    const tr = editor.state.tr;
    tr.setMeta("selectedComment", selectedComment);
    editor.view.dispatch(tr);
  }, [editor, selectedComment]);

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

      {/* Toolbar */}
      {!readOnly && (
        <div className="flex items-center flex-wrap gap-1 p-3 bg-gray-50 border-b border-gray-200">
          {/* Undo/Redo */}
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo (Ctrl+Z)"
          >
            ↶
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo (Ctrl+Y)"
          >
            ↷
          </ToolbarButton>

          <Separator />

          {/* Text Formatting */}
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive("bold")}
            title="Bold (Ctrl+B)"
          >
            <strong>B</strong>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive("italic")}
            title="Italic (Ctrl+I)"
          >
            <em>I</em>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            isActive={editor.isActive("strike")}
            title="Strikethrough"
          >
            <span className="line-through">S</span>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleCode().run()}
            isActive={editor.isActive("code")}
            title="Inline Code"
          >
            {"<>"}
          </ToolbarButton>

          <Separator />

          {/* Headings */}
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
            isActive={editor.isActive("heading", { level: 1 })}
            title="Heading 1"
          >
            H1
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            isActive={editor.isActive("heading", { level: 2 })}
            title="Heading 2"
          >
            H2
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
            isActive={editor.isActive("heading", { level: 3 })}
            title="Heading 3"
          >
            H3
          </ToolbarButton>

          <Separator />

          {/* Lists */}
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive("bulletList")}
            title="Bullet List"
          >
            • List
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive("orderedList")}
            title="Numbered List"
          >
            1. List
          </ToolbarButton>

          <Separator />

          {/* Block Elements */}
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            isActive={editor.isActive("blockquote")}
            title="Blockquote"
          >
            " Quote
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            isActive={editor.isActive("codeBlock")}
            title="Code Block"
          >
            {"{ }"}
          </ToolbarButton>

          <Separator />

          {/* Highlight */}
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            isActive={editor.isActive("highlight")}
            title="Highlight"
          >
            🖍️
          </ToolbarButton>

          <Separator />

          {/* Clear Formatting */}
          <ToolbarButton
            onClick={() => editor.chain().focus().unsetAllMarks().run()}
            title="Clear Formatting"
          >
            Clear
          </ToolbarButton>

          {/* Hard Break */}
          <ToolbarButton
            onClick={() => editor.chain().focus().setHardBreak().run()}
            title="Line Break"
          >
            ↵
          </ToolbarButton>
        </div>
      )}

      {/* Editor Container */}
      <div className="bg-white border border-t-0 border-gray-200 shadow-lg overflow-hidden relative rounded-b-lg">
        <EditorContent editor={editor} className="tiptap-editor" />
      </div>
    </div>
  );
}
