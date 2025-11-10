import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageResize from "tiptap-extension-resize-image";
import Highlight from "@tiptap/extension-highlight";
import { TableKit } from "@tiptap/extension-table";
import { useEffect, useState, useRef } from "react";
import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { SectionComment } from "@/types/protocol-agent";
import { TextStyle } from "@tiptap/extension-text-style";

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
  onImageUpload?: (file: File) => Promise<string>;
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
          apply(tr, decorationSet) {
            const selectedComment = tr.getMeta("selectedComment");
            if (selectedComment) {
              const { absolute_start, absolute_end } =
                selectedComment.anchor_data;
              const decoration = Decoration.inline(
                absolute_start,
                absolute_end,
                {
                  class: "comment-highlight-decoration",
                }
              );
              return DecorationSet.create(tr.doc, [decoration]);
            }
            return DecorationSet.empty;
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

const ImageUpload = Extension.create<{
  onImageUpload: (file: File) => Promise<string>;
}>({
  name: "imageUpload",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("imageUpload"),
        props: {
          handleDOMEvents: {
            drop: (view, event) => {
              const files = Array.from(event.dataTransfer?.files || []);
              const imageFiles = files.filter((file) =>
                file.type.startsWith("image/")
              );

              if (!imageFiles.length) return false;

              event.preventDefault();
              const pos =
                view.posAtCoords({ left: event.clientX, top: event.clientY })
                  ?.pos ?? view.state.selection.from;

              imageFiles.forEach(async (file) => {
                try {
                  const url = await ImageUpload.options.onImageUpload?.(file);
                  view.dispatch(
                    view.state.tr.insert(
                      pos,
                      view.state.schema.nodes.image.create({
                        src: url,
                        // Add these attributes to make images resizable from the start
                        width: null,
                        height: null,
                      })
                    )
                  );
                } catch (e) {
                  console.error("Image upload failed:", e);
                }
              });

              return true;
            },

            paste: (view, event) => {
              const items = Array.from(event.clipboardData?.items || []);
              const imageItems = items.filter((item) =>
                item.type.startsWith("image/")
              );

              if (!imageItems.length) return false;

              event.preventDefault();

              imageItems.forEach(async (item) => {
                const file = item.getAsFile();
                if (file) {
                  try {
                    const url = await ImageUpload.options.onImageUpload?.(file);
                    const { from } = view.state.selection;
                    view.dispatch(
                      view.state.tr.insert(
                        from,
                        view.state.schema.nodes.image.create({
                          src: url,
                          width: null,
                          height: null,
                        })
                      )
                    );
                  } catch (e) {
                    console.error("Image upload failed:", e);
                  }
                }
              });

              return true;
            },
          },
        },
      }),
    ];
  },
});

// Add this extension following the same pattern as CommentHighlight and ImageUpload
const InitializeImages = Extension.create({
  name: "initializeImages",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("initializeImages"),
        state: {
          init() {
            return { initialized: false };
          },
          apply(tr, value) {
            // Check if we need to initialize images
            const meta = tr.getMeta("initializeImages");
            if (meta === "trigger") {
              return { initialized: false };
            }
            return value;
          },
        },
        view(editorView) {
          return {
            update: (view, prevState) => {
              const pluginState = this.getState(view.state);

              if (!pluginState.initialized) {
                // Small delay to ensure the DOM is ready
                setTimeout(() => {
                  let hasChanges = false;
                  const tr = view.state.tr;

                  view.state.doc.descendants((node, pos) => {
                    if (node.type.name === "image") {
                      const { containerStyle, wrapperStyle, width, height } =
                        node.attrs;

                      // Check if the node needs initialization for the resize extension
                      if (!containerStyle || !wrapperStyle) {
                        const newAttrs = {
                          ...node.attrs,
                          containerStyle:
                            containerStyle ||
                            "width: 100%; height: auto; cursor: pointer; display: inline-block;",
                          wrapperStyle:
                            wrapperStyle ||
                            "display: inline-block; float: left; padding-right: 8px;",
                        };

                        tr.setNodeMarkup(pos, undefined, newAttrs);
                        hasChanges = true;
                      }
                    }
                  });

                  if (hasChanges) {
                    // Mark as initialized
                    tr.setMeta("initializeImages", "initialized");
                    view.dispatch(tr);
                  }

                  // Update the plugin state
                  const newTr = view.state.tr;
                  newTr.setMeta("initializeImagesState", { initialized: true });
                  view.dispatch(newTr);
                }, 100);
              }
            },
          };
        },
      }),
    ];
  },
});

const resizeImage = (
  file: File,
  maxWidth = 1024,
  maxHeight = 768
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      if (!e.target?.result) return reject("Invalid image file");
      img.src = e.target.result as string;
    };

    img.onload = () => {
      const canvas = document.createElement("canvas");
      let { width, height } = img;

      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = width * ratio;
        height = height * ratio;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return reject("Failed to get canvas context");

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob((blob) => {
        if (!blob) return reject("Canvas blob creation failed");
        resolve(new File([blob], file.name, { type: file.type }));
      }, file.type);
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const convertToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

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
  onImageUpload,
}: TiptapEditorProps) {
  const [currentSelection, setCurrentSelection] =
    useState<SelectionRange | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<Error | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultImageUpload = async (file: File): Promise<string> => {
    setIsUploading(true);
    try {
      const resized = await resizeImage(file);
      return await convertToBase64(resized);
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageUpload = onImageUpload || defaultImageUpload;

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      FontSize,
      TableKit,
      ImageResize.configure({
        inline: true,
        allowBase64: true,
        // Improved configuration for better resize handling
        HTMLAttributes: {
          class: "editor-image",
          style: "max-width: 100%; height: auto;",
        },
      }),
      Highlight.configure({ HTMLAttributes: { class: "highlight" } }),
      ImageUpload.configure({ onImageUpload: handleImageUpload }),
      CommentHighlight,
    ],
    content: value,
    editable: !readOnly,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
      if (uploadError) setUploadError(null);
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
      } else if (currentSelection) {
        setCurrentSelection(null);
        setSelectedText("");
        setSelectedRange(null);
      }
    },
  });

  useEffect(() => {
    if (editor) {
      editor.setEditable(!readOnly);
    }
  }, [editor, readOnly]);

  // Replace your current useEffect with this enhanced version
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);

      // Wait for the DOM to update, then initialize images for resize
      setTimeout(() => {
        const tr = editor.state.tr;
        let hasUpdates = false;

        editor.state.doc.descendants((node, pos) => {
          if (node.type.name === "imageResize") {
            const { width, height, src, containerStyle, wrapperStyle } =
              node.attrs;

            // Prepare new attributes
            const newAttrs = { ...node.attrs };
            let needsUpdate = false;

            // Add dimensions if missing
            if (!width || !height) {
              const img = new Image();
              img.onload = () => {
                const updateTr = editor.state.tr.setNodeMarkup(pos, undefined, {
                  ...newAttrs,
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                  containerStyle:
                    containerStyle ||
                    `width: ${img.naturalWidth}px; height: auto; cursor: pointer; display: inline-block;`,
                  wrapperStyle:
                    wrapperStyle ||
                    "display: inline-block; float: left; padding-right: 8px;",
                });
                editor.view.dispatch(updateTr);
              };
              img.src = src;
            }

            // Add resize extension attributes if missing
            if (!containerStyle || !wrapperStyle) {
              newAttrs.containerStyle =
                containerStyle ||
                `width: ${
                  width || "100%"
                }px; height: auto; cursor: pointer; display: inline-block;`;
              newAttrs.wrapperStyle =
                wrapperStyle ||
                "display: inline-block; float: left; padding-right: 8px;";
              needsUpdate = true;
            }

            if (needsUpdate) {
              tr.setNodeMarkup(pos, undefined, newAttrs);
              hasUpdates = true;
            }
          }
        });

        if (hasUpdates) {
          editor.view.dispatch(tr);

          // Force a re-render to make sure the resize extension recognizes the changes
          setTimeout(() => {
            editor.view.updateState(editor.view.state);
          }, 50);
        }
      }, 200); // Increased delay to ensure content is fully loaded
    }
  }, [editor, value]);

  useEffect(() => {
    if (editor) {
      const tr = editor.state.tr;
      tr.setMeta("selectedComment", selectedComment);
      editor.view.dispatch(tr);
    }
  }, [editor, selectedComment]);

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || !editor) return;

    for (const file of Array.from(files)) {
      if (file.type.startsWith("image/")) {
        try {
          const url = await handleImageUpload(file);
          editor
            .chain()
            .focus()
            .setImage({
              src: url,
            })
            .run();
        } catch (e) {
          console.error("Upload failed", e);
        }
      }
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const insertImageFromUrl = () => {
    const url = prompt("Enter image URL:");
    if (url && editor) {
      editor
        .chain()
        .focus()
        .setImage({
          src: url,
        })
        .run();
    }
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

  return (
    <div className="w-full relative">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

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

      {!readOnly && (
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
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? "⏳" : "📷"}
          </ToolbarButton>
          <ToolbarButton onClick={insertImageFromUrl}>🌐</ToolbarButton>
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

      <div className="bg-white border border-t-0 border-gray-200 shadow-lg overflow-hidden relative rounded-b-lg">
        <EditorContent editor={editor} className="tiptap-editor" />
      </div>

      {isUploading && (
        <div className="absolute inset-0 bg-black bg-opacity-10 flex items-center justify-center rounded-lg">
          <div className="bg-white p-4 rounded-lg shadow-lg flex items-center space-x-2">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" />
            <span>Uploading image...</span>
          </div>
        </div>
      )}
    </div>
  );
}
