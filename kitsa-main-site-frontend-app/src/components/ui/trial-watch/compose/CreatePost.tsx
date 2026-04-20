"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { PenLine } from "lucide-react";

import ProfileImage from "@/components/ui/ProfileImage";
import { Card } from "@/components/ui/Card";
import CreatePostModal from "./CreatePostModal";
import { SYSTEM_TEMPLATES } from "@/constants/system-templates";
import { listPostTemplates } from "@/app/api/social/templates";
import { getIcon } from "@/utils/icon-map";
import type { PostTemplate } from "@/types/post-template";

interface CreatePostBoxProps {
  onPostCreated?: () => void;
}

const CreatePostBox = ({ onPostCreated }: CreatePostBoxProps = {}) => {
  const [activeOrganization] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("active-org");
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTemplateId, setModalTemplateId] = useState<string | null>(null);
  const [templates, setTemplates] = useState<PostTemplate[]>(SYSTEM_TEMPLATES);

  useEffect(() => {
    listPostTemplates().then(setTemplates);
  }, []);

  const initials = activeOrganization?.name
    ? activeOrganization.name
      .split(" ")
      .map((n: any) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
    : "JD";

  const handleOpenModal = (id: string | null = null) => {
    setModalTemplateId(id);
    setIsModalOpen(true);
  };

  const handlePostCreated = () => {
    setIsModalOpen(false);
    if (onPostCreated) {
      onPostCreated();
    }
  };

  return (
    <>
      <Card className="p-4 mb-4">
        {/* Top row — avatar + "Start a post" */}
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
            <Link
              href={`/o/${activeOrganization?.profile_id}`}
              className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0 block hover:opacity-90 transition-opacity"
            >
              {activeOrganization?.logo_url ? (
                <ProfileImage
                  src={activeOrganization.logo_url}
                  alt={activeOrganization.name || "Organization"}
                  className="w-full h-full object-cover"
                  fallbackSrc=""
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-semibold text-sm bg-gray-100 text-gray-600">
                  {initials}
                </div>
              )}
            </Link>
          </div>

          <button
            onClick={() => handleOpenModal(null)}
            className="flex-1 text-left px-4 py-2.5 rounded-full border border-gray-300 text-gray-500 text-sm font-semibold hover:bg-gray-100 hover:border-gray-400 transition-colors"
          >
            Start a post
          </button>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 mt-3 mb-1" />

        {/* Post type action row — dynamically built from templates */}
        <div className="flex items-center justify-around pt-1">
          {/* General Post — always shown first */}
          <button
            type="button"
            onClick={() => handleOpenModal(null)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors group"
          >
            <PenLine className="w-5 h-5 flex-shrink-0 text-blue-500" />
            <span className="text-xs font-semibold text-gray-600 group-hover:text-gray-800 hidden sm:block">
              General Post
            </span>
          </button>

          {templates
            .filter((tmpl) => tmpl.is_public === true)
            .slice(0, 4)
            .map((tmpl) => {
              const Icon = getIcon(tmpl.icon) ?? PenLine;
              return (
                <button
                  key={tmpl.template_uq_id}
                  type="button"
                  onClick={() => handleOpenModal(tmpl.template_uq_id)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors group"
                >
                  <Icon className="w-5 h-5 flex-shrink-0 text-blue-500" />
                  <span className="text-xs font-semibold text-gray-600 group-hover:text-gray-800 hidden sm:block">
                    {tmpl.name}
                  </span>
                </button>
              );
            })}
        </div>
      </Card>

      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialTemplateId={modalTemplateId}
        onPostCreated={handlePostCreated}
        templates={templates}
      />
    </>
  );
};

export default CreatePostBox;
