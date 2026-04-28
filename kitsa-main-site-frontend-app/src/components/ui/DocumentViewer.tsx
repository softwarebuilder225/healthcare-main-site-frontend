import React, { useState, useEffect, useMemo, useRef } from "react";
import { FileText, Download, Eye, AlertCircle } from "lucide-react";
import { renderAsync, Options as DocxOptions } from "docx-preview";

interface DocumentViewerProps {
  src: string;
  fileName?: string;
  className?: string;
  showPreview?: boolean;
  onDownload?: () => void;
  fallbackMessage?: string;
  compact?: boolean;
  fileSizeBytes?: number;
}

const IMAGE_EXTS = ["jpg", "jpeg", "png", "gif", "webp"] as const;
const DOCX_RENDER_OPTIONS: Partial<DocxOptions> = {
  className: "docx",
  inWrapper: true,
  useBase64URL: true,
  ignoreWidth: true,
  ignoreHeight: false,
  ignoreFonts: false,
  breakPages: false,
  renderHeaders: true,
  renderFooters: true,
  debug: false,
};

export default function DocumentViewer({
  src,
  fileName = "document",
  className = "",
  showPreview = true,
  onDownload,
  fallbackMessage = "Document not available",
  compact = false,
  fileSizeBytes,
}: DocumentViewerProps) {
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string>("");
  const [fileSize, setFileSize] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Prefer the explicitly-passed fileSizeBytes (from API) over the HTTP header value
  const displayFileSize = fileSizeBytes ?? (fileSize > 0 ? fileSize : undefined);

  const docxContainerRef = useRef<HTMLDivElement | null>(null);
  const [wordBlob, setWordBlob] = useState<Blob | null>(null);

  const ext = useMemo(() => {
    if (!src) return "";
    try {
      const pathname = new URL(src, window.location.origin).pathname;
      const parts = pathname.split(".");
      return parts.length > 1 ? (parts.pop() || "").toLowerCase() : "";
    } catch {
      const clean = src.split("?")[0];
      const parts = clean.split(".");
      return parts.length > 1 ? (parts.pop() || "").toLowerCase() : "";
    }
  }, [src]);

  const isDocx = ext === "docx";
  const isImageExt = IMAGE_EXTS.includes(ext as any);
  const isAuthenticatedSrc = useMemo(
    () =>
      !!src &&
      src.includes("cloudfront.net") &&
      (src.includes("/authenticated/") || src.includes("/org/")),
    [src]
  );

  const formatFileSize = (bytes: number): string => {
    if (!bytes || Number.isNaN(bytes)) return "0 B";
    const units = ["B", "KB", "MB", "GB", "TB"];
    let size = bytes;
    let i = 0;
    while (size >= 1024 && i < units.length - 1) {
      size /= 1024;
      i++;
    }
    const value =
      size < 10 && i > 0 ? size.toFixed(1) : Math.round(size).toString();
    return `${value} ${units[i]}`;
  };

  const getFileTypeIcon = (): JSX.Element => (
    <FileText className="w-10 h-10 text-muted-foreground" aria-hidden="true" />
  );

  // Load source (proxy or direct) and capture Word blob for styled rendering
  useEffect(() => {
    let toRevoke: string | null = null;

    const load = async () => {
      setLoading(true);
      setError(null);
      setWordBlob(null);

      // Revoke prior blob URL (if any)
      setDocumentUrl((prev) => {
        if (prev?.startsWith("blob:")) {
          URL.revokeObjectURL(prev);
          toRevoke = prev;
        }
        return null;
      });

      if (!src) {
        setError("No document URL provided");
        setLoading(false);
        return;
      }

      try {
        if (isAuthenticatedSrc) {
          const proxyUrl = `/api/proxy/document-proxy?url=${encodeURIComponent(
            src
          )}`;
          const response = await fetch(proxyUrl, { credentials: "include" });
          if (!response.ok)
            throw new Error(
              `Failed to load document: ${response.status} ${response.statusText}`
            );

          const contentType = response.headers.get("content-type") || "";
          const contentLength = response.headers.get("content-length") || "0";
          setFileType(contentType || "application/octet-stream");
          setFileSize(parseInt(contentLength || "0", 10));

          const blob = await response.blob();
          if (!blob.size) throw new Error("Document is empty");

          const blobUrl = URL.createObjectURL(blob);
          setDocumentUrl(blobUrl);
          if (isDocx) setWordBlob(blob);
        } else {
          // Direct URL
          setDocumentUrl(src);
          setFileType("");
          setFileSize(0);

          if (isDocx) {
            // Try fetch blob for styled rendering (ignore CORS failure)
            try {
              const resp = await fetch(src);
              if (resp.ok) setWordBlob(await resp.blob());
            } catch {
              // no-op
            }
          }
        }
      } catch (err: any) {
        console.error("📄 [DocumentViewer] Failed to load document:", err);
        setError(err.message || "Failed to load document");
        setDocumentUrl(null);
      } finally {
        setLoading(false);
      }
    };

    load();

    return () => {
      if (toRevoke?.startsWith("blob:")) URL.revokeObjectURL(toRevoke);
    };
  }, [src, isAuthenticatedSrc, isDocx]);

  // Render DOCX with preserved styles on container
  useEffect(() => {
    const container = docxContainerRef.current;
    if (!container) return;

    container.innerHTML = "";
    if (wordBlob) {
      renderAsync(wordBlob, container, undefined, DOCX_RENDER_OPTIONS).catch(
        (err) =>
          console.error("❌ [DocumentViewer] docx-preview render failed:", err)
      );
    }
  }, [wordBlob]);

  const handleDownload = () => {
    if (!documentUrl) return;
    const link = document.createElement("a");
    link.href = documentUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onDownload?.();
  };

  const canPreview = useMemo(() => {
    if (!showPreview || !documentUrl) return false;
    if (isDocx && wordBlob) return true; // DOCX via docx-preview
    if (fileType.includes("pdf")) return true;
    if (fileType.includes("image")) return true;
    return isImageExt || ext === "pdf";
  }, [showPreview, documentUrl, fileType, isDocx, wordBlob, isImageExt, ext]);

  const handleView = () => {
    if (isDocx && wordBlob) {
      const win = window.open("", "_blank");
      if (!win) return;
      win.document.write(`
        <!doctype html>
        <html>
          <head>
            <meta charset="utf-8"/>
            <meta name="viewport" content="width=device-width, initial-scale=1"/>
            <title>${fileName}</title>
            <style>html,body{margin:0;background:#fff}#docx-root{height:100vh;overflow:auto}</style>
          </head>
          <body><div id="docx-root"></div></body>
        </html>
      `);
      win.document.close();
      const target = win.document.getElementById(
        "docx-root"
      ) as HTMLDivElement | null;
      if (target) {
        renderAsync(wordBlob, target, undefined, DOCX_RENDER_OPTIONS).catch(
          (err) =>
            console.error(
              "❌ [DocumentViewer] docx-preview popup render failed:",
              err
            )
        );
      }
      return;
    }
    if (documentUrl) window.open(documentUrl, "_blank");
  };

  // Plain function (not a React component) so the DOCX container div is never
  // unmounted/remounted when the parent re-renders. Defining it as a component
  // inside the render body would create a new type identity on every render,
  // causing React to unmount+remount the div and lose the rendered DOCX content.
  const renderPreview = (): React.ReactNode => {
    if (!canPreview || !documentUrl) return null;
    const style: React.CSSProperties = { height: "100%" };

    if (isDocx && wordBlob) {
      return (
        <div
          ref={docxContainerRef}
          className="w-full h-full overflow-auto bg-card"
          style={style}
        />
      );
    }
    if (fileType.includes("pdf") || ext === "pdf") {
      return (
        <iframe
          src={`${documentUrl}#toolbar=0`}
          className="w-full h-full border-0"
          title={fileName}
          style={style}
        />
      );
    }
    if (fileType.includes("image") || isImageExt) {
      return (
        <img
          src={documentUrl}
          alt={fileName}
          className="max-w-full max-h-full object-contain"
        />
      );
    }
    return (
      <div className="text-center p-8">
        {getFileTypeIcon()}
        <p className="text-muted-foreground mt-2">Preview not available</p>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`bg-muted rounded-lg p-6 ${className}`}>
        <div className="flex items-center justify-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="text-muted-foreground">Loading document...</span>
        </div>
      </div>
    );
  }

  if (error || !documentUrl) {
    return (
      <div
        className={`bg-red-50 border border-red-200 rounded-lg p-6 ${className}`}
      >
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-red-800 font-medium">Document Error</h3>
            <p className="text-red-600 text-sm mt-1">
              {error || fallbackMessage}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Compact mode
  if (compact) {
    return (
      <div className={`${className}`}>
        <div
          className="w-full bg-card overflow-hidden"
          style={{ height: 600 }}
        >
          {canPreview ? (
            renderPreview()
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-background border border-border rounded-lg p-12">
              {getFileTypeIcon()}
              <p className="text-foreground font-medium mt-4 text-lg">
                Preview not available
              </p>
              <p className="text-muted-foreground text-sm mt-2">
                This file type cannot be previewed in the browser.
              </p>
              <p className="text-muted-foreground text-sm">
                Please download to view the contents.
              </p>
              <button
                onClick={handleDownload}
                className="mt-6 inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
              >
                <Download className="w-4 h-4 mr-2" />
                Download {fileName}
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 p-4 bg-card border border-border rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              <div className="flex-shrink-0">{getFileTypeIcon()}</div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground truncate">
                  {fileName}
                </h3>
                {displayFileSize !== undefined && displayFileSize > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatFileSize(displayFileSize)}
                    {fileType && ` • ${fileType.split("/")[1] || fileType}`}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2 ml-4">
              <button
                onClick={handleDownload}
                className="inline-flex items-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
                title="Download document"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Full card mode
  return (
    <div
      className={`bg-card rounded-lg border border-border overflow-hidden ${className}`}
    >
      {canPreview && (
        // Rounded, bordered section that contains the document and scrolls internally
        <div
          className="m-4 rounded-lg border border-border bg-background overflow-hidden"
          style={{ height: "70vh" }}
        >
          {renderPreview()}
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1 min-w-0">
            {!canPreview && (
              // If no preview, show the rounded bordered placeholder instead
              <div className="w-full">
                <div
                  className="rounded-lg border border-border bg-background overflow-hidden"
                  style={{ height: "50vh" }}
                >
                  <div className="w-full h-full flex flex-col items-center justify-center p-12">
                    {getFileTypeIcon()}
                    <p className="text-foreground font-medium mt-4 text-lg">
                      Preview not available
                    </p>
                    <p className="text-muted-foreground text-sm mt-2">
                      This file type cannot be previewed in the browser.
                    </p>
                    <p className="text-muted-foreground text-sm">
                      Please download to view the contents.
                    </p>
                    <button
                      onClick={handleDownload}
                      className="mt-6 inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download {fileName}
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-foreground truncate">
                {fileName}
              </h3>
              {displayFileSize !== undefined && displayFileSize > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {formatFileSize(displayFileSize)}
                  {fileType && ` • ${fileType.split("/")[1] || fileType}`}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 ml-4">
            {canPreview && (
              <button
                onClick={handleView}
                className="inline-flex items-center px-3 py-2 border border-border rounded-md text-sm font-medium text-foreground bg-card hover:bg-background focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
                title="View document"
              >
                <Eye className="w-4 h-4 mr-1" />
                View
              </button>
            )}
            <button
              onClick={handleDownload}
              className="inline-flex items-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
              title="Download document"
            >
              <Download className="w-4 h-4 mr-1" />
              Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
