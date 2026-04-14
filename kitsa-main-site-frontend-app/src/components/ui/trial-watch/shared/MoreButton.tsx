"use client";

import { useState, useRef, useEffect } from "react";
import {
  MoreVertical,
  Pencil,
  Trash2,
  Bookmark,
  Link as LinkIcon,
  EyeOff,
  Flag,
} from "lucide-react";
import { showSuccessToast, showErrorToast } from "@/components/ui/Toast";
import { LoadingOutlined } from "@ant-design/icons";

interface MoreButtonProps {
  isAuthor?: boolean;
  bookmarked?: boolean;
  isBookmarking?: boolean;
  postUqId?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onSave?: () => void;
  onCopyLink?: () => void;
  onHide?: () => void;
  onReport?: () => void;
}

const MoreButton = ({
  isAuthor = false,
  bookmarked = false,
  isBookmarking = false,
  postUqId,
  onEdit,
  onDelete,
  onSave,
  onCopyLink,
  onHide,
  onReport,
}: MoreButtonProps) => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(event.target as Node) &&
        moreButtonRef.current &&
        !moreButtonRef.current.contains(event.target as Node)
      ) {
        setShowMoreMenu(false);
      }
    };

    if (showMoreMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMoreMenu]);

  const handleSave = () => {
    if (onSave) {
      onSave();
    }
    setShowMoreMenu(false);
  };

  const handleCopyLink = async () => {
    if (onCopyLink) {
      onCopyLink();
      setShowMoreMenu(false);
    } else if (postUqId) {
      const postUrl = `${window.location.origin}/trial-watch?post=${postUqId}`;
      try {
        await navigator.clipboard.writeText(postUrl);
        showSuccessToast("Link copied to clipboard");
        setShowMoreMenu(false);
      } catch (err) {
        showErrorToast("Failed to copy link");
        console.error("Failed to copy link:", err);
      }
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit();
    }
    setShowMoreMenu(false);
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete();
    }
    setShowMoreMenu(false);
  };

  const handleHide = () => {
    if (onHide) {
      onHide();
    }
    setShowMoreMenu(false);
  };

  const handleReport = () => {
    if (onReport) {
      onReport();
    }
    setShowMoreMenu(false);
  };

  return (
    <div className="relative flex items-center gap-1">
      <button
        ref={moreButtonRef}
        onClick={() => setShowMoreMenu(!showMoreMenu)}
        className="p-2 rounded-full transition-colors text-gray-400 hover:text-gray-600 hover:bg-gray-100"
        aria-label="More options"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {/* More Menu Dropdown */}
      {showMoreMenu && (
        <div
          ref={moreMenuRef}
          className="absolute top-10 right-0 z-40 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden min-w-[180px]"
        >
          <div className="py-1">
            {isAuthor && (
              <>
                {onEdit && (
                  <button
                    onClick={handleEdit}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center gap-2"
                  >
                    <Pencil className="h-4 w-4" />
                    <span>Edit post</span>
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={handleDelete}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete post</span>
                  </button>
                )}
                {(onEdit || onDelete) && (
                  <hr className="border-gray-200 my-1" />
                )}
              </>
            )}
            {onSave && (
              <button
                onClick={handleSave}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center gap-2"
              >
                {isBookmarking ? (
                  <LoadingOutlined
                    className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`}
                  />
                ) : (
                  <Bookmark
                    className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`}
                  />
                )}

                <span>{bookmarked ? "Unsave post" : "Save post"}</span>
              </button>
            )}
            {(onCopyLink || postUqId) && (
              <button
                onClick={handleCopyLink}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center gap-2"
              >
                <LinkIcon className="h-4 w-4" />
                <span>Copy link to post</span>
              </button>
            )}
            {onHide && (
              <button
                onClick={handleHide}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center gap-2"
              >
                <EyeOff className="h-4 w-4" />
                <span>Hide post</span>
              </button>
            )}
            {onReport && (
              <button
                onClick={handleReport}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center gap-2"
              >
                <Flag className="h-4 w-4" />
                <span>Report post</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MoreButton;
