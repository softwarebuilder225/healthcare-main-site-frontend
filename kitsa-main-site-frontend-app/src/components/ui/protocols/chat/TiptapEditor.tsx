import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { TableKit } from "@tiptap/extension-table";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { useEffect, useState, useRef } from "react";
import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { EditorView } from "@tiptap/pm/view";
import { SectionComment } from "@/types/protocol-agent";
import { TextStyle } from "@tiptap/extension-text-style";

/** Scroll the scrollable ancestor so `pos` is near the vertical center without changing PM selection. */
function scrollProseMirrorPosIntoView(view: EditorView, pos: number) {
  const { doc } = view.state;
  const size = doc.content.size;
  if (size <= 0) return;
  const safe = Math.max(0, Math.min(pos, size));

  try {
    const { node } = view.domAtPos(safe);
    const el: HTMLElement | null =
      node.nodeType === Node.TEXT_NODE
        ? (node.parentElement as HTMLElement | null)
        : (node as HTMLElement);
    el?.scrollIntoView({
      block: "center",
      inline: "nearest",
      behavior: "smooth",
    });
  } catch {
    // ignore invalid positions
  }
}

// --- Types ---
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
  selectedComment: SectionComment | null;
  removeToolbars?: boolean;
  /** Called when editor selection is cleared so any selected comment can be unselected. */
  onClearSelectedComment?: () => void;
}

// --- Extensions ---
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
          apply(tr, decorationSet, _old, newState) {
            const meta = tr.getMeta("selectedComment");
            if (meta !== undefined) {
              if (!meta || !meta.anchor_data) {
                return DecorationSet.empty;
              }
              const { absolute_start, absolute_end } = meta.anchor_data;
              const docSize = newState.doc.content.size;
              const from = Math.max(0, Math.min(absolute_start, docSize));
              const to = Math.max(from, Math.min(absolute_end, docSize));
              const decoration = Decoration.inline(from, to, {
                class: "comment-highlight-decoration",
              });
              return DecorationSet.create(newState.doc, [decoration]);
            }
            return decorationSet.map(tr.mapping, newState.doc);
          },
        },
        props: {
          decorations(state) {
            return (this as any).getState(state);
          },
        },
      }),
    ];
  },
});

// --- Toolbar Components ---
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
    className={`px-2 py-1.5 rounded text-sm font-medium transition-all duration-150
      ${isActive
        ? "bg-blue-100 text-blue-700 border border-blue-200"
        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      }
      ${disabled
        ? "opacity-50 cursor-not-allowed"
        : "cursor-pointer active:scale-95"
      }
      flex items-center justify-center min-w-[32px] h-8`}
  >
    {children}
  </button>
);

const Separator = () => <div className="w-px h-6 bg-gray-300 mx-1" />;

// Add a tiny extension to support font-size via textStyle
const FontSize = Extension.create({
  name: "fontSize",
  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => {
              const value = (element as HTMLElement).style?.fontSize || "";
              return value || null;
            },
            renderHTML: (attributes) => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ];
  },
});

// Text alignment extension
const TextAlign = Extension.create({
  name: "textAlign",
  addGlobalAttributes() {
    return [
      {
        types: ["heading", "paragraph"],
        attributes: {
          textAlign: {
            default: null,
            parseHTML: (element) => {
              const align =
                (element as HTMLElement).style?.textAlign ||
                (element as HTMLElement).getAttribute("data-text-align") ||
                "";
              return align || null;
            },
            renderHTML: (attributes) => {
              if (!attributes.textAlign) return {};
              return {
                style: `text-align: ${attributes.textAlign}`,
                "data-text-align": attributes.textAlign,
              };
            },
          },
        },
      },
    ];
  },
});

// --- Main Component ---
export default function TiptapEditor({
  value,
  onChange,
  readOnly = false,
  setSelectedText,
  setSelectedRange,
  selectedComment,
  title,
  headerIcon,
  removeToolbars = false,
  onClearSelectedComment,
}: TiptapEditorProps) {
  const [currentSelection, setCurrentSelection] =
    useState<SelectionRange | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      FontSize,
      TextAlign,
      TableKit,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 underline cursor-pointer",
        },
      }),
      Image.configure({
        inline: true,
        allowBase64: true,
        HTMLAttributes: {
          class: "max-w-full h-auto rounded",
        },
      }),
      Highlight.configure({ HTMLAttributes: { class: "highlight" } }),
      CommentHighlight,
    ],
    content: value,
    editable: !readOnly,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    onSelectionUpdate: ({ editor }) => {
      const { from, to } = editor.state.selection;
      const selectedText = editor.state.doc.textBetween(from, to, "");

      if (selectedText.trim()) {
        const range: SelectionRange = {
          index: from,
          length: to - from,
          text: selectedText.trim(),
          id: `sel-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        };
        setCurrentSelection(range);
        setSelectedText(range.text);
        setSelectedRange(range);
      } else {
        // No text currently selected in the editor.
        if (currentSelection) {
          setCurrentSelection(null);
        }
        setSelectedText("");
        setSelectedRange(null);

        // Any click that leaves the editor with no selection should also
        // clear the currently selected comment (and thus its highlight).
        if (onClearSelectedComment && selectedComment) {
          onClearSelectedComment();
        }
      }
    },
  });

  useEffect(() => {
    if (editor) {
      editor.setEditable(!readOnly);
    }
  }, [editor, readOnly]);

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [editor, value]);

  useEffect(() => {
    if (!editor) return;

    const tr = editor.state.tr;
    tr.setMeta("selectedComment", selectedComment);
    editor.view.dispatch(tr);

    const anchor = selectedComment?.anchor_data;
    if (
      !anchor ||
      typeof anchor.absolute_start !== "number" ||
      typeof anchor.absolute_end !== "number"
    ) {
      return;
    }

    const docSize = editor.state.doc.content.size;
    if (docSize <= 0) return;

    const from = Math.min(anchor.absolute_start, anchor.absolute_end);
    const to = Math.max(anchor.absolute_start, anchor.absolute_end);
    const mid = Math.floor((from + to) / 2);
    const scrollPos = Math.max(0, Math.min(mid, docSize));

    requestAnimationFrame(() => {
      if (!editor || editor.isDestroyed) return;
      scrollProseMirrorPosIntoView(editor.view, scrollPos);
    });
  }, [editor, selectedComment]);

  const normalizeUrl = (url: string): string => {
    if (!url) return url;

    // Trim whitespace
    url = url.trim();

    // If URL already has a protocol (http://, https://, mailto:, tel:, etc.), return as-is
    if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(url)) {
      return url;
    }

    // If it starts with //, it's a protocol-relative URL, add https:
    if (url.startsWith("//")) {
      return `https:${url}`;
    }

    // If it starts with /, it's a relative URL, return as-is (for internal links)
    if (url.startsWith("/")) {
      return url;
    }

    // Otherwise, assume it's a domain and add https://
    return `https://${url}`;
  };

  const setLink = () => {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl);

    // cancelled
    if (url === null) {
      return;
    }

    // empty
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    // Normalize URL to ensure it has a protocol (unless it's a relative path)
    const normalizedUrl = normalizeUrl(url);

    // update link
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: normalizedUrl })
      .run();
  };

  const setImage = () => {
    if (!editor) return;

    // First, try to open file picker
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editor) return;

    const file = e.target.files?.[0];
    if (!file) return;

    // Check if it's an image file
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Convert file to base64 data URL
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        editor.chain().focus().setImage({ src: dataUrl }).run();
      }
    };
    reader.onerror = () => {
      alert("Failed to read image file");
    };
    reader.readAsDataURL(file);

    // Reset input so the same file can be selected again
    e.target.value = "";
  };


  if (!editor) {
    return <div className="animate-pulse bg-gray-200 h-96 rounded-lg" />;
  }

  const currentFontSize =
    (editor.getAttributes("textStyle")?.fontSize as string | undefined) || "";

  const setFontSize = (value: string) => {
    if (!editor) return;
    if (!value) {
      // Unset only the fontSize while keeping other textStyle attrs if any
      (editor as any)
        .chain()
        .focus()
        .setMark("textStyle", { fontSize: null })
        .removeEmptyTextStyle()
        .run();
    } else {
      editor.chain().focus().setMark("textStyle", { fontSize: value }).run();
    }
  };

  const setTextAlignment = (
    alignment: "left" | "center" | "right" | "justify"
  ) => {
    if (!editor) return;

    const { state, dispatch } = editor.view;
    const { $from } = state.selection;

    // Find the paragraph or heading node containing the cursor
    const parentNode = $from.parent;

    if (
      parentNode.type.name === "paragraph" ||
      parentNode.type.name === "heading"
    ) {
      // Use $from.before() to get the position right before the node
      const pos = $from.before($from.depth);

      // Create transaction to update the node attributes
      const newAttrs = {
        ...parentNode.attrs,
        textAlign: alignment,
      };

      const tr = state.tr.setNodeMarkup(pos, undefined, newAttrs);
      dispatch(tr);

      // Log for debugging
      console.log(
        "Setting alignment:",
        alignment,
        "at pos:",
        pos,
        "attrs:",
        newAttrs
      );
    } else {
      // Search up the tree for paragraph or heading
      for (let depth = $from.depth; depth > 0; depth--) {
        const node = $from.node(depth);
        if (node.type.name === "paragraph" || node.type.name === "heading") {
          const pos = $from.before(depth);
          const newAttrs = {
            ...node.attrs,
            textAlign: alignment,
          };
          const tr = state.tr.setNodeMarkup(pos, undefined, newAttrs);
          dispatch(tr);
          console.log(
            "Setting alignment:",
            alignment,
            "at pos:",
            pos,
            "attrs:",
            newAttrs
          );
          break;
        }
      }
    }
  };

  return (
    <div className="w-full relative">
      {title && (
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-white to-gray-50 rounded-t-lg shadow-sm">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
              {headerIcon || "📝"}
            </div>
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          </div>
        </div>
      )}

      {!readOnly && !removeToolbars && (
        <div className="flex items-center flex-wrap gap-1 p-3 bg-gray-50 border-b border-gray-200">
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo"
          >
            ↶
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo"
          >
            ↷
          </ToolbarButton>
          <Separator />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive("bold")}
            title="Bold"
          >
            <strong>B</strong>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive("italic")}
            title="Italic"
          >
            <em>I</em>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            isActive={editor.isActive("strike")}
            title="Strike"
          >
            <span className="line-through">S</span>
          </ToolbarButton>
          <Separator />

          {/* Font size selector */}
          <div className="mx-1">
            <select
              title="Font size"
              value={currentFontSize}
              onChange={(e) => setFontSize(e.target.value)}
              disabled={readOnly}
              className="h-8 px-2 rounded border border-gray-300 text-sm bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">Default</option>
              <option value="12px">12px</option>
              <option value="14px">14px</option>
              <option value="16px">16px</option>
              <option value="18px">18px</option>
              <option value="24px">24px</option>
              <option value="32px">32px</option>
            </select>
          </div>

          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
            isActive={editor.isActive("heading", { level: 1 })}
          >
            H1
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            isActive={editor.isActive("heading", { level: 2 })}
          >
            H2
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
            isActive={editor.isActive("heading", { level: 3 })}
          >
            H3
          </ToolbarButton>
          <Separator />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive("bulletList")}
          >
            • List
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive("orderedList")}
          >
            1. List
          </ToolbarButton>
          <Separator />
          <ToolbarButton
            onClick={() => {
              setTextAlignment("left");
              // Force a re-render
              editor.view.dispatch(editor.view.state.tr);
            }}
            isActive={
              editor.getAttributes("paragraph").textAlign === "left" ||
              editor.getAttributes("heading").textAlign === "left"
            }
            title="Align left"
          >
            ⬅
          </ToolbarButton>
          <ToolbarButton
            onClick={() => {
              setTextAlignment("center");
              editor.view.dispatch(editor.view.state.tr);
            }}
            isActive={
              editor.getAttributes("paragraph").textAlign === "center" ||
              editor.getAttributes("heading").textAlign === "center"
            }
            title="Align center"
          >
            ⬌
          </ToolbarButton>
          <ToolbarButton
            onClick={() => {
              setTextAlignment("right");
              editor.view.dispatch(editor.view.state.tr);
            }}
            isActive={
              editor.getAttributes("paragraph").textAlign === "right" ||
              editor.getAttributes("heading").textAlign === "right"
            }
            title="Align right"
          >
            ➡
          </ToolbarButton>
          <ToolbarButton
            onClick={() => {
              setTextAlignment("justify");
              editor.view.dispatch(editor.view.state.tr);
            }}
            isActive={
              editor.getAttributes("paragraph").textAlign === "justify" ||
              editor.getAttributes("heading").textAlign === "justify"
            }
            title="Justify"
          >
            ⬌⬌
          </ToolbarButton>
          <Separator />
          <ToolbarButton
            onClick={setLink}
            isActive={editor.isActive("link")}
            title="Insert/edit link"
          >
            🔗
          </ToolbarButton>
          <ToolbarButton
            onClick={setImage}
            title="Insert image"
          >
            🖼️
          </ToolbarButton>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageFileSelect}
            className="hidden"
            aria-label="Upload image"
          />
          <Separator />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            isActive={editor.isActive("highlight")}
          >
            🖍️
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().setHardBreak().run()}
          >
            ↵
          </ToolbarButton>
        </div>
      )}

      <div className="bg-white border border-gray-200 shadow-lg overflow-hidden relative rounded-b-lg">
        <EditorContent editor={editor} className="tiptap-editor" />
      </div>
    </div>
  );
}
