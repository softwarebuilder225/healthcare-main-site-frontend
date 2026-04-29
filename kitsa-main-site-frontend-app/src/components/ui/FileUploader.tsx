import React, { useState, useRef } from "react";
import { twMerge } from "tailwind-merge";

interface FileUploaderProps {
  handleChange: (file: File) => void;
  name: string;
  types?: string[];
  className?: string;
  disabled?: boolean;
  multiple?: boolean;
  maxSize?: number; // in MB
  children?: React.ReactNode;
  /** Use tighter padding / smaller height */
  compact?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({
  handleChange,
  name,
  types = ["JPG", "PNG", "GIF", "PDF", "DOC", "DOCX", "XLS", "XLSX", "TXT"],
  className = "",
  disabled = false,
  multiple = false,
  maxSize, // no limit by default
  children,
  compact = false,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (files: FileList | null) => {
    if (disabled || !files || files.length === 0) return;

    const fileArray = Array.from(files);

    // Check file size and type
    const validFiles = fileArray.filter((file) => {
      const fileSizeMB = file.size / (1024 * 1024);
      if (maxSize !== undefined && fileSizeMB > maxSize) {
        console.warn(
          `File ${file.name} is too large. Maximum size is ${maxSize}MB`
        );
        return false;
      }

      const fileExtension = file.name.split(".").pop()?.toUpperCase();
      if (fileExtension && !types.includes(fileExtension)) {
        console.warn(
          `File ${
            file.name
          } is not a supported type. Supported types: ${types.join(", ")}`
        );
        return false;
      }

      return true;
    });

    if (validFiles.length > 0) {
      if (multiple) {
        validFiles.forEach((file) => handleChange(file));
      } else {
        handleChange(validFiles[0]);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!disabled) {
      handleFileChange(e.dataTransfer.files);
    }
  };

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const basePadding = compact ? "p-3" : "p-6";

  const dropZoneClasses = twMerge(
    "border-2 border-dashed border-border rounded-lg text-center cursor-pointer transition-colors duration-200",
    basePadding,
    "hover:border-primary/50 hover:bg-primary/5",
    "focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent",
    isDragOver && "border-primary/50 bg-primary/5",
    disabled &&
      "opacity-50 cursor-not-allowed hover:border-border hover:bg-transparent",
    className
  );

  const defaultChildren = (
    <div className="space-y-2 text-sm">
      <div className="text-muted-foreground">
        <svg
          className="mx-auto h-8 w-8"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <path
            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="text-muted-foreground">
        <span className="font-medium text-primary hover:text-primary">
          Click to upload
        </span>{" "}
        or drag and drop
      </div>
      <div className="text-xs text-muted-foreground">
        {types.join(", ")} files{maxSize !== undefined ? ` up to ${maxSize}MB` : ""}
      </div>
    </div>
  );

  return (
    <div
      className={dropZoneClasses}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        name={name}
        accept={types.map((type) => `.${type.toLowerCase()}`).join(",")}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => handleFileChange(e.target.files)}
        className="hidden"
      />
      {children || defaultChildren}
    </div>
  );
};

export default FileUploader;
