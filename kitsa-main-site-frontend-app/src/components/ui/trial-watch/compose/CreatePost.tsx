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
          <div className="relative h-12 w-12 rounded-full overflow-hidden border border-border flex-shrink-0">
            <Link
              href={`/o/${activeOrganization?.profile_id}`}
              className="relative h-12 w-12 rounded-full overflow-hidden border border-border flex-shrink-0 block hover:opacity-90 transition-opacity"
            >
              {activeOrganization?.logo_url ? (
                <ProfileImage
                  src={activeOrganization.logo_url}
                  alt={activeOrganization.name || "Organization"}
                  className="w-full h-full object-cover"
                  fallbackSrc=""
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-semibold text-sm bg-muted text-muted-foreground">
                  {initials}
                </div>
              )}
            </Link>
          </div>

          <button
            onClick={() => handleOpenModal(null)}
            className="flex-1 text-left px-4 py-2.5 rounded-full border border-border text-muted-foreground text-sm font-semibold hover:bg-muted hover:border-foreground/30 transition-colors"
          >
            Start a post
          </button>
        </div>

        {/* Divider */}
        <div className="border-t border-border mt-3 mb-1" />

        {/* Post type action row — dynamically built from templates */}
        <div className="flex items-center justify-around pt-1">
          {/* General Post — always shown first */}
          <button
            type="button"
            onClick={() => handleOpenModal(null)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors group"
          >
            <PenLine className="w-5 h-5 flex-shrink-0 text-primary" />
            <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground hidden sm:block">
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
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors group"
                >
                  <Icon className="w-5 h-5 flex-shrink-0 text-primary" />
                  <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground hidden sm:block">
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
