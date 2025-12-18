import React, { useState, useEffect } from 'react';
import { FileText, Download, Eye, AlertCircle } from 'lucide-react';
import mammoth from 'mammoth';

interface DocumentViewerProps {
  src: string;
  fileName?: string;
  className?: string;
  showPreview?: boolean;
  onDownload?: () => void;
  fallbackMessage?: string;
  compact?: boolean;
}

export default function DocumentViewer({
  src,
  fileName = 'document',
  className = '',
  showPreview = true,
  onDownload,
  fallbackMessage = 'Document not available',
  compact = false
}: DocumentViewerProps) {
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [wordHtmlUrl, setWordHtmlUrl] = useState<string | null>(null);

  const getFileExtension = (url: string): string => {
    const pathname = new URL(url, window.location.origin).pathname;
    const parts = pathname.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  };

  const buildHtmlDocument = (bodyHtml: string): string => {
    // Simple, self-contained HTML to host the Mammoth output inside iframe
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${(fileName || 'Document').replace(/</g, '&lt;')}</title>
<style>
  html, body { margin: 0; padding: 0; background: #fff; }
  body { font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Arial, "Apple Color Emoji", "Segoe UI Emoji"; color: #111827; }
  .container { box-sizing: border-box; padding: 24px; max-width: 920px; margin: 0 auto; }
  p { margin: 0 0 1em; line-height: 1.6; }
  h1, h2, h3, h4, h5, h6 { margin: 1.2em 0 0.6em; line-height: 1.25; }
  table { border-collapse: collapse; max-width: 100%; }
  td, th { border: 1px solid #e5e7eb; padding: 6px 8px; vertical-align: top; }
  img { max-width: 100%; height: auto; }
  ul, ol { padding-left: 1.5em; }
</style>
</head>
<body>
  <div class="container">
    ${bodyHtml}
  </div>
</body>
</html>`;
  };

  useEffect(() => {
    let revokedDocUrl: string | null = null;
    let revokedWordUrl: string | null = null;

    const convertWordBlobToHtmlUrl = async (blob: Blob) => {
      try {
        const arrayBuffer = await blob.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        const html = buildHtmlDocument(result.value);
        const htmlBlob = new Blob([html], { type: 'text/html' });
        const htmlUrl = URL.createObjectURL(htmlBlob);
        setWordHtmlUrl(prev => {
          if (prev && prev.startsWith('blob:')) {
            URL.revokeObjectURL(prev);
          }
          return htmlUrl;
        });
      } catch (err) {
        console.error('❌ [DocumentViewer] Failed to convert Word document:', err);
        // Keep going; user can download
      }
    };

    const run = async () => {
      setLoading(true);
      setError(null);
      setWordHtmlUrl(prev => {
        if (prev && prev.startsWith('blob:')) {
          URL.revokeObjectURL(prev);
          revokedWordUrl = prev;
        }
        return null;
      });
      setDocumentUrl(prev => {
        if (prev && prev.startsWith('blob:')) {
          URL.revokeObjectURL(prev);
          revokedDocUrl = prev;
        }
        return null;
      });

      if (!src) {
        setError('No document URL provided');
        setLoading(false);
        return;
      }

      const isAuthenticated = src.includes('cloudfront.net') && (src.includes('/authenticated/') || src.includes('/org/'));
      const ext = getFileExtension(src);

      if (isAuthenticated) {
        try {
          const proxyUrl = `/api/document-proxy?url=${encodeURIComponent(src)}`;
          const response = await fetch(proxyUrl, { credentials: 'include' });
          const contentType = response.headers.get('content-type') || '';
          const contentLength = response.headers.get('content-length') || '0';

          if (!response.ok) {
            throw new Error(`Failed to load document: ${response.status} ${response.statusText}`);
          }

          setFileType(contentType || 'application/octet-stream');
          setFileSize(parseInt(contentLength || '0', 10));

          const blob = await response.blob();
          if (blob.size === 0) throw new Error('Document is empty');

          const blobUrl = URL.createObjectURL(blob);
          setDocumentUrl(blobUrl);

          if (['doc', 'docx'].includes(ext)) {
            await convertWordBlobToHtmlUrl(blob);
          }
        } catch (err: any) {
          console.error('📄 [DocumentViewer] Failed to load document:', err);
          setError(err.message || 'Failed to load document');
          setDocumentUrl(null);
        } finally {
          setLoading(false);
        }
      } else {
        // Direct URL case: set for download/view; optionally try to convert Word via CORS fetch.
        setDocumentUrl(src);
        if (['doc', 'docx'].includes(ext)) {
          try {
            const resp = await fetch(src);
            if (resp.ok) {
              const blob = await resp.blob();
              await convertWordBlobToHtmlUrl(blob);
            }
          } catch {
            // Ignore CORS errors; user can still download
          }
        }
        setLoading(false);
      }
    };

    run();

    return () => {
      if (revokedDocUrl && revokedDocUrl.startsWith('blob:')) URL.revokeObjectURL(revokedDocUrl);
      if (revokedWordUrl && revokedWordUrl.startsWith('blob:')) URL.revokeObjectURL(revokedWordUrl);
    };
  }, [src]);

  useEffect(() => {
    // Cleanup Word HTML URL on unmount
    return () => {
      if (wordHtmlUrl && wordHtmlUrl.startsWith('blob:')) {
        URL.revokeObjectURL(wordHtmlUrl);
      }
    };
  }, [wordHtmlUrl]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const handleDownload = () => {
    if (documentUrl) {
      const link = document.createElement('a');
      link.href = documentUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (onDownload) {
        onDownload();
      }
    }
  };

  const handleView = () => {
    if (isWordDocument() && wordHtmlUrl) {
      window.open(wordHtmlUrl, '_blank');
      return;
    }
    if (documentUrl) {
      window.open(documentUrl, '_blank');
    }
  };

  const isWordDocument = (): boolean => {
    const ext = getFileExtension(src);
    return ['doc', 'docx'].includes(ext);
  };

  const isOfficeDocument = (): boolean => {
    const ext = getFileExtension(src);
    return ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext);
  };

  const canPreview = (): boolean => {
    if (!showPreview || !documentUrl) return false;

    const ext = getFileExtension(src);
    // Word docs can be previewed via mammoth, others via native browser
    const previewableTypes = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp', 'doc', 'docx'];
    return previewableTypes.includes(ext) || fileType.includes('pdf') || fileType.includes('image');
  };

  const getFileTypeIcon = (_contentType: string, _url: string): JSX.Element => {
    // Minimal icon; extend to map by extension if needed
    return <FileText className="w-10 h-10 text-gray-400" aria-hidden="true" />;
  };

  if (loading) {
    return (
      <div className={`bg-gray-100 rounded-lg p-6 ${className}`}>
        <div className="flex items-center justify-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="text-gray-600">Loading document...</span>
        </div>
      </div>
    );
  }

  if (error || !documentUrl) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-6 ${className}`}>
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-red-800 font-medium">Document Error</h3>
            <p className="text-red-600 text-sm mt-1">{error || fallbackMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  // Compact mode - for use in modals
  if (compact) {
    if (!canPreview()) {
      return (
        <div className={`${className}`}>
          <div className="w-full bg-gray-50 flex flex-col items-center justify-center border border-gray-200 rounded-lg p-12" style={{ minHeight: '400px' }}>
            {getFileTypeIcon(fileType, src)}
            <p className="text-gray-700 font-medium mt-4 text-lg">Preview not available</p>
            <p className="text-gray-500 text-sm mt-2">
              This file type cannot be previewed in the browser.
            </p>
            <p className="text-gray-500 text-sm">
              Please download to view the contents.
            </p>
            <button
              onClick={handleDownload}
              className="mt-6 inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Download className="w-4 h-4 mr-2" />
              Download {fileName}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className={`${className}`}>
        {/* Document Preview */}
        <div className="w-full bg-white flex items-center justify-center border border-gray-200 rounded-lg overflow-hidden" style={{ minHeight: '600px' }}>
          {fileType.includes('pdf') ? (
            <iframe
              src={documentUrl || undefined}
              className="w-full h-full"
              style={{ minHeight: '600px' }}
              title={fileName}
            />
          ) : isWordDocument() && wordHtmlUrl ? (
            <iframe
              src={wordHtmlUrl}
              className="w-full h-full"
              style={{ minHeight: '600px' }}
              title={fileName}
            />
          ) : fileType.includes('image') ? (
            <img
              src={documentUrl || ''}
              alt={fileName}
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <div className="text-center p-8">
              {getFileTypeIcon(fileType, src)}
              <p className="text-gray-500 mt-2">Preview not available</p>
              <button
                onClick={handleDownload}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Download to view
              </button>
            </div>
          )}
        </div>

        {/* Document Info Bar */}
        <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              <div className="flex-shrink-0">
                {getFileTypeIcon(fileType, src)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 truncate">
                  {fileName}
                </h3>
                {fileSize > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    {formatFileSize(fileSize)}
                    {fileType && ` • ${fileType.split('/')[1] || fileType}`}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2 ml-4">
              <button
                onClick={handleDownload}
                className="inline-flex items-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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
    <div className={`bg-white rounded-lg border border-gray-200 overflow-hidden ${className}`}>
      {canPreview() && (
        <div className="aspect-video bg-gray-50 flex items-center justify-center border-b border-gray-200">
          {fileType.includes('pdf') ? (
            <iframe
              src={documentUrl || undefined}
              className="w-full h-full"
              title={fileName}
            />
          ) : isWordDocument() && wordHtmlUrl ? (
            <iframe
              src={wordHtmlUrl}
              className="w-full h-full"
              title={fileName}
            />
          ) : fileType.includes('image') ? (
            <img
              src={documentUrl || ''}
              alt={fileName}
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <div className="text-center p-8">
              {getFileTypeIcon(fileType, src)}
              <p className="text-gray-500 mt-2">Preview not available</p>
            </div>
          )}
        </div>
      )}

      {/* Document Info and Actions */}
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1 min-w-0">
            {!canPreview() && (
              <div className="flex-shrink-0">
                {getFileTypeIcon(fileType, src)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-gray-900 truncate">
                {fileName}
              </h3>
              {fileSize > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  {formatFileSize(fileSize)}
                  {fileType && ` • ${fileType.split('/')[1] || fileType}`}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 ml-4">
            {canPreview() && (
              <button
                onClick={handleView}
                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                title="View document"
              >
                <Eye className="w-4 h-4 mr-1" />
                View
              </button>
            )}
            <button
              onClick={handleDownload}
              className="inline-flex items-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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