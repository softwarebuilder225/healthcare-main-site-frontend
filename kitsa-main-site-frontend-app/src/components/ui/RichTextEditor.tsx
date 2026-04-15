"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { useEffect } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  showCounter?: boolean;
  className?: string;
}

const RichTextEditor = ({
  value,
  onChange,
  placeholder = "What's on your mind?",
  disabled = false,
  maxLength,
  showCounter = false,
  className = "",
}: RichTextEditorProps) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Disable features we don't need
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        hardBreak: false,
        listItem: false,
        orderedList: false,
        bulletList: false,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 underline cursor-pointer",
        },
      }),
    ],
    content: value,
    editable: !disabled,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      // If maxLength is set, check text length
      if (maxLength) {
        const text = editor.getText();
        if (text.length > maxLength) {
          // Truncate if needed
          return;
        }
      }
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: `prose prose-sm max-w-none focus:outline-none min-h-[80px] p-2 [&_p]:my-0 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 ${className}`,
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [editor, disabled]);

  if (!editor) {
    return null;
  }

  return (
    <div className="tiptap-editor border border-gray-200 rounded-lg overflow-hidden">
      {/* Editor Content */}
      <div className="relative">
        <EditorContent editor={editor} />
        {!value && (
          <div className="absolute top-2 left-2 text-gray-400 pointer-events-none">
            {placeholder}
          </div>
        )}
      </div>
    </div>
  );
};

export default RichTextEditor;

