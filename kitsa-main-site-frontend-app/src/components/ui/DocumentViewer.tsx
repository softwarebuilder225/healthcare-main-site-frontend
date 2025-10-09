import React, { useState, useEffect } from 'react';
import { FileText, Download, Eye, AlertCircle } from 'lucide-react';

interface DocumentViewerProps {
  src: string;
  fileName?: string;
  className?: string;
  showPreview?: boolean;
  onDownload?: () => void;
  fallbackMessage?: string;
  compact?: boolean; // New prop for compact/modal mode
}

export default function DocumentViewer({ 
  src, 
  fileName = 'document',
  className = '', 
  showPreview = true,
  onDownload,
  fallbackMessage = 'Document not available',
  compact = false // Show only preview without card wrapper
}: DocumentViewerProps) {
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);

  useEffect(() => {
    if (!src) {
      setError('No document URL provided');
      setLoading(false);
      return;
    }

    // Check if this is a CloudFront authenticated URL
    if (src.includes('cloudfront.net') && (src.includes('/authenticated/') || src.includes('/org/'))) {
      console.log('📄 [DocumentViewer] Loading authenticated document:', src);
      
      // Route through our document proxy for authenticated CloudFront URLs
      const proxyUrl = `/api/document-proxy?url=${encodeURIComponent(src)}`;
      
      fetch(proxyUrl, {
        credentials: 'include', // Include cookies for authentication
      })
        .then(response => {
          const contentType = response.headers.get('content-type');
          const contentLength = response.headers.get('content-length');
          const contentDisposition = response.headers.get('content-disposition');
          
          console.log(`📄 [DocumentViewer] Proxy response:`, {
            status: response.status,
            contentType,
            contentLength,
            contentDisposition,
            url: proxyUrl,
            headers: Object.fromEntries(response.headers.entries())
          });
          
          if (response.ok) {
            setFileType(contentType || 'application/octet-stream');
            setFileSize(parseInt(contentLength || '0', 10));
            return response.blob();
          }
          throw new Error(`Failed to load document: ${response.status} ${response.statusText}`);
        })
        .then(blob => {
          console.log(`📄 [DocumentViewer] Blob created:`, {
            size: blob.size,
            type: blob.type,
            isValidSize: blob.size > 0,
            originalSrc: src
          });
          
          // Validate blob before processing
          if (blob.size === 0) {
            console.error('📄 [DocumentViewer] Blob is empty - invalid document data');
            throw new Error('Document is empty');
          }
          
          // Create blob URL for document viewing/download
          const blobUrl = URL.createObjectURL(blob);
          setDocumentUrl(blobUrl);
          setError(null);
        })
        .catch(err => {
          console.error('📄 [DocumentViewer] Failed to load document:', err);
          setError(err.message || 'Failed to load document');
          setDocumentUrl(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      // Use the URL directly for non-authenticated documents
      console.log('📄 [DocumentViewer] Using direct URL:', src);
      setDocumentUrl(src);
      setLoading(false);
    }

    // Cleanup blob URL when component unmounts
    return () => {
      if (documentUrl && documentUrl.startsWith('blob:')) {
        URL.revokeObjectURL(documentUrl);
      }
    };
  }, [src]);

  const getFileExtension = (url: string): string => {
    const pathname = new URL(url, window.location.origin).pathname;
    const parts = pathname.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  };

  const getFileTypeIcon = (type: string, url: string): React.ReactNode => {
    const ext = getFileExtension(url);
    
    // PDF files
    if (type.includes('pdf') || ext === 'pdf') {
      return <FileText className="w-12 h-12 text-red-500" />;
    }
    
    // Word documents
    if (type.includes('word') || type.includes('msword') || ['doc', 'docx'].includes(ext)) {
      return <FileText className="w-12 h-12 text-blue-500" />;
    }
    
    // Excel files
    if (type.includes('excel') || type.includes('spreadsheet') || ['xls', 'xlsx'].includes(ext)) {
      return <FileText className="w-12 h-12 text-green-500" />;
    }
    
    // PowerPoint files
    if (type.includes('powerpoint') || type.includes('presentation') || ['ppt', 'pptx'].includes(ext)) {
      return <FileText className="w-12 h-12 text-orange-500" />;
    }
    
    // Image files
    if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
      return <FileText className="w-12 h-12 text-purple-500" />;
    }
    
    // Default
    return <FileText className="w-12 h-12 text-gray-500" />;
  };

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
    if (documentUrl) {
      window.open(documentUrl, '_blank');
    }
  };

  const canPreview = (): boolean => {
    if (!showPreview || !documentUrl) return false;
    
    const ext = getFileExtension(src);
    const previewableTypes = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp'];
    return previewableTypes.includes(ext) || fileType.includes('pdf') || fileType.includes('image');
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

  // Compact mode - just show the preview (for use in modals)
  if (compact && canPreview()) {
    return (
      <div className={`${className}`}>
        {/* Document Preview */}
        <div className="w-full bg-gray-50 flex items-center justify-center border border-gray-200 rounded-lg overflow-hidden" style={{ minHeight: '600px' }}>
          {fileType.includes('pdf') ? (
            <iframe
              src={documentUrl}
              className="w-full h-full"
              style={{ minHeight: '600px' }}
              title={fileName}
            />
          ) : fileType.includes('image') ? (
            <img
              src={documentUrl}
              alt={fileName}
              className="max-w-full max-h-full object-contain"
              onLoad={(e) => {
                const img = e.target as HTMLImageElement;
                console.log(`📄 [DocumentViewer] Image preview loaded:`, {
                  naturalWidth: img.naturalWidth,
                  naturalHeight: img.naturalHeight,
                  src: documentUrl
                });
              }}
            />
          ) : (
            <div className="text-center p-8">
              {getFileTypeIcon(fileType, src)}
              <p className="text-gray-500 mt-2">Preview not available</p>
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
                onClick={handleView}
                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                title="Open in new tab"
              >
                <Eye className="w-4 h-4 mr-1" />
                Open
              </button>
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

  // Full card mode (original)
  return (
    <div className={`bg-white rounded-lg border border-gray-200 overflow-hidden ${className}`}>
      {/* Document Preview */}
      {canPreview() && (
        <div className="aspect-video bg-gray-50 flex items-center justify-center border-b border-gray-200">
          {fileType.includes('pdf') ? (
            <iframe
              src={documentUrl}
              className="w-full h-full"
              title={fileName}
            />
          ) : fileType.includes('image') ? (
            <img
              src={documentUrl}
              alt={fileName}
              className="max-w-full max-h-full object-contain"
              onLoad={(e) => {
                const img = e.target as HTMLImageElement;
                console.log(`📄 [DocumentViewer] Image preview loaded:`, {
                  naturalWidth: img.naturalWidth,
                  naturalHeight: img.naturalHeight,
                  src: documentUrl
                });
              }}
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