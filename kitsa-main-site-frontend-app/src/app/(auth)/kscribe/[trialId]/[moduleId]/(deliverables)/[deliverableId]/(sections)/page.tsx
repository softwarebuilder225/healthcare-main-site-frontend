"use client";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { BookOpen, ChevronRight, FileText, NotebookPen, Pencil, Plus, ShieldCheck, X } from "lucide-react";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Chip from "@/components/ui/Chip";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { convertSingleOptions } from "@/utils";
import { getKScribeDeliverables, getKScribeSections, KscribeSectionUpdate } from "@/app/api/kscribe";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
import { DeliverableSection } from "@/types/my-trials";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";

export default function MyTrialDeliverableSectionsPage() {
  const router = useRouter();
  const params = useParams();

  const trialId = params.trialId as string;
  const moduleId = params.moduleId as string;
  const deliverableId = params.deliverableId as string;

  const [myTrialDetails, setMyTrialDetails] = useState<MyTrial | null>(null);
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);
  const [genSections, setGenSections] = useState<{
    generateDocument: boolean;
    validator: boolean;
  }>({ generateDocument: false, validator: false });
  const [gdSectionId, setGdSectionId] = useState<number | null>(null);
  const [validatorSectionId, setValidatorSectionId] = useState<number | null>(null);
  const [sections, setSections] = useState<DeliverableSection[]>([]);
  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [loading, setLoading] = useState(false);

  // Tags modal state
  const [tagModalSection, setTagModalSection] = useState<DeliverableSection | null>(null);
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [tagSaving, setTagSaving] = useState(false);
  const tagInputRef = useRef<HTMLInputElement>(null);

  const userData = localStorage.getItem("user-data");

  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return false;
    }
  }, [userData]);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchMyTrialsDetail(),
          fetchMyTrialsDeliverables(),
          fetchStatusOptions(),
          fetchMyTrialsSectionDashboard(),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
      }
    };
    initializeData();
  }, []);

  // Focus input when tag modal opens
  useEffect(() => {
    if (tagModalSection) {
      setTimeout(() => tagInputRef.current?.focus(), 100);
    }
  }, [tagModalSection]);

  const fetchMyTrialsDetail = async () => {
    try {
      const responseData = await getTrialDetail(Number(trialId));
      setMyTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const fetchMyTrialsDeliverables = async () => {
    try {
      const responseData = await getKScribeDeliverables({
        trial_id: Number(trialId),
        module_id: Number(moduleId),
      });
      const deliverable =
        responseData?.deliverables.find(
          (d: any) => d.id === Number(deliverableId)
        ) || {};
      setCurrentDeliverable(deliverable);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial deliverables");
    }
  };

  const fetchStatusOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_trials_dashboard",
      });
      setStatusOptions(resp?.status || []);
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch status options:", err);
    }
  };

  const fetchMyTrialsSectionDashboard: () => Promise<void> = async () => {
    try {
      const responseData = await getKScribeSections({
        trial_id: parseInt(trialId, 10),
        module_id: parseInt(moduleId, 10),
        deliverable_id: parseInt(deliverableId, 10),
      });

      const mappedSections: DeliverableSection[] = (responseData?.sections || [])
        .map((section: any) => ({
          id: section.id,
          deliverable_id: parseInt(deliverableId, 10),
          section_type: section.section_type,
          section_number: section.sequence_order?.toString() || "",
          title: section.section_name,
          status: section.status,
          tags: section.tags || [],
          notes: section.notes ?? null,
          created_at: "",
          updated_at: "",
        }));

      setSections(mappedSections);

      const hasGenerateDocument = responseData?.virtual?.some(
        (s: any) => s.section_uq_id === "kscribe_generate_document_orchestrator"
      ) ?? false;
      const hasValidator = responseData?.virtual?.some(
        (s: any) => s.section_uq_id === "kscribe_validator_orchestrator"
      ) ?? false;
      setGenSections({ generateDocument: hasGenerateDocument, validator: hasValidator });

      const gdSection = responseData?.virtual?.find(
        (s: any) => s.section_uq_id === "kscribe_generate_document_orchestrator"
      );
      setGdSectionId(gdSection?.id || null);

      const validatorSection = responseData?.virtual?.find(
        (s: any) => s.section_uq_id === "kscribe_validator_orchestrator"
      );
      setValidatorSectionId(validatorSection?.id || null);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch sections");
    }
  };

  // ── Tag modal handlers ──────────────────────────────────────────────────────

  const openTagModal = (section: DeliverableSection) => {
    setTagModalSection(section);
    setDraftTags([...(section.tags || [])]);
    setTagInput("");
  };

  const closeTagModal = () => {
    setTagModalSection(null);
    setDraftTags([]);
    setTagInput("");
  };

  const addTag = (raw: string) => {
    const tag = raw.trim();
    if (tag && !draftTags.includes(tag)) {
      setDraftTags((prev) => [...prev, tag]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setDraftTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === "Backspace" && !tagInput && draftTags.length > 0) {
      setDraftTags((prev) => prev.slice(0, -1));
    }
  };

  const saveTagsForSection = async () => {
    if (!tagModalSection) return;
    // Include any pending unsaved input
    const finalTags =
      tagInput.trim() && !draftTags.includes(tagInput.trim())
        ? [...draftTags, tagInput.trim()]
        : draftTags;
    setTagSaving(true);
    try {
      await KscribeSectionUpdate(
        Number(trialId),
        Number(moduleId),
        tagModalSection.deliverable_id,
        tagModalSection.id,
        { tags: finalTags }
      );
      setSections((prev) =>
        prev.map((s) =>
          s.id === tagModalSection.id ? { ...s, tags: finalTags } : s
        )
      );
      setAvailableTags((prev) => {
        const existing = new Set(prev.map((o) => o.value));
        const merged = [...prev];
        finalTags.forEach((tag) => {
          if (!existing.has(tag)) merged.push({ value: tag, label: tag });
        });
        return merged;
      });
      closeTagModal();
    } catch (err: any) {
      console.error(err?.message || "Failed to save tags");
    } finally {
      setTagSaving(false);
    }
  };

  // ── Derived values ──────────────────────────────────────────────────────────

  const completedCount = sections.filter((s) =>
    ["complete", "completed", "done", "approved"].includes(
      String(s.status).toLowerCase()
    )
  ).length;
  const totalCount = sections.length;

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: myTrialDetails?.trial_display_id || String(trialId),
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: currentDeliverable?.deliverable_name || currentDeliverable?.name || "",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />

      <PageHeader
        label={currentDeliverable?.deliverable_name || currentDeliverable?.name || "KScribe"}
        title={
          !myTrialDetails
            ? "..."
            : myTrialDetails.trial_title
              ? `${myTrialDetails.trial_id || myTrialDetails.trial_display_id || String(trialId)}: ${myTrialDetails.trial_title}`
              : myTrialDetails.trial_id || myTrialDetails.trial_display_id || String(trialId)
        }
        meta={
          myTrialDetails ? (
            <>
              {myTrialDetails.conditions &&
                Array.isArray(myTrialDetails.conditions) &&
                myTrialDetails.conditions.length > 0 && (
                  <>
                    <span className="font-medium text-foreground">Conditions:</span>
                    {myTrialDetails.conditions.slice(0, 5).map((condition: string, index: number) => (
                      <Chip key={index} label={condition} status="tag" className="text-xs" color="primary" />
                    ))}
                    {myTrialDetails.conditions.length > 5 && (
                      <span className="text-muted-foreground">
                        +{myTrialDetails.conditions.length - 5} more
                      </span>
                    )}
                    <span className="text-border/60 select-none">|</span>
                  </>
                )}
              {(myTrialDetails as any).sponsor && (
                <>
                  <span>
                    Sponsor:{" "}
                    <span className="font-medium text-foreground">
                      {(myTrialDetails as any).sponsor}
                    </span>
                  </span>
                  <span className="text-border/60 select-none">|</span>
                </>
              )}
              <span>
                {completedCount}/{totalCount} sections complete
              </span>
            </>
          ) : null
        }
      />

      <MainCard className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible" border={true}>

        {/* Action buttons row */}
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6 pt-1">
          <div className="flex items-center gap-2">
            {(myTrialDetails?.trial_id || myTrialDetails?.trial_display_id) && (
              <Button
                size="small"
                title="Data Hub"
                onClick={() => router.push(`/kscribe/${trialId}/${moduleId}/${deliverableId}/dh`)}
                className="bg-primary text-white rounded-full px-5 text-xs gap-1.5 shadow-sm hover:bg-primary/90 transition-colors"
              />
            )}
            <Button
              size="small"
              title="Knowledge Base"
              startIcon={<BookOpen className="h-3.5 w-3.5" />}
              onClick={() => router.push(`/kscribe/${trialId}/${moduleId}/${deliverableId}/kb`)}
              className="bg-primary/10 text-primary rounded-full px-5 text-xs gap-1.5 hover:bg-primary/15 border-0 shadow-none transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            {isKitsaAdmin && (
              <Button
                variant="ghost"
                size="small"
                title="Add Context"
                startIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => router.push(`/kscribe/${trialId}/${moduleId}/${deliverableId}/dc`)}
                className="text-muted-foreground hover:text-foreground hover:bg-[#f8fafc] gap-1.5 text-xs rounded-full px-4"
              />
            )}
            {genSections.generateDocument && (
              <Button
                size="small"
                title="Generate"
                startIcon={<FileText className="h-3.5 w-3.5" />}
                onClick={() => router.push(`/kscribe/${trialId}/${moduleId}/${deliverableId}/${gdSectionId}/gd`)}
                className="gap-1.5 text-xs rounded-full px-4 bg-primary/10 text-primary hover:bg-primary/20 border-0 shadow-none"
              />
            )}
            {genSections.validator && (
              <Button
                size="small"
                title="Validate"
                startIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                onClick={() => router.push(`/kscribe/${trialId}/${moduleId}/${deliverableId}/${validatorSectionId}/va`)}
                className="gap-1.5 text-xs rounded-full px-4 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-0 shadow-none font-medium"
              />
            )}
          </div>
        </div>

        {/* Sections heading */}
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-foreground">
            Sections{totalCount > 0 ? ` (${totalCount})` : ""}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Select a section row to open its workspace.
          </p>
        </div>

        {/* Section rows */}
        {loading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground text-sm">
            Loading…
          </div>
        ) : (
          <div className="space-y-2.5">
            {sections.map((section, index) => (
              <div
                key={section.id}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-xl border border-border/60 bg-card px-4 py-3 shadow-sm transition-all cursor-pointer hover:border-primary/30 hover:bg-primary/[0.025] hover:shadow-md"
                onClick={() =>
                  router.push(`/kscribe/${trialId}/${moduleId}/${deliverableId}/${section.id}/rw`)
                }
              >
                {/* Number badge */}
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted/70 text-xs font-semibold text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                  {index + 1}
                </div>

                {/* Section title */}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                      {section.title}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                </div>

                {/* Right-side actions — stop row navigation */}
                <div
                  className="flex flex-shrink-0 items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Tags icon */}
                  <button
                    type="button"
                    onClick={() => openTagModal(section)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground/60 transition-colors hover:bg-muted hover:text-foreground group-hover:text-primary"
                    title="Edit tags"
                  >
                    <NotebookPen className="h-4 w-4" />
                  </button>

                  {/* Status chip */}
                  <StatusCell
                    key={`${section.id}-${section.status}`}
                    row={section}
                    api={async (payload: any) => {
                      await KscribeSectionUpdate(
                        Number(trialId),
                        Number(moduleId),
                        section.deliverable_id,
                        section.id,
                        payload
                      );
                    }}
                    buildPayload={(_row: DeliverableSection, status: string) => ({ status })}
                    availableStatus={statusOptions}
                    className="min-w-[130px]"
                    onSave={(newStatus: string) => {
                      setSections((prev) =>
                        prev.map((s) => (s.id === section.id ? { ...s, status: newStatus } : s))
                      );
                    }}
                  />

                  {/* Admin edit */}
                  {isKitsaAdmin && (
                    <button
                      type="button"
                      className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      onClick={() =>
                        router.push(
                          `/kscribe/${trialId}/${moduleId}/${deliverableId}/${section.id}/sc`
                        )
                      }
                      title="Edit section"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </MainCard>

      {/* Tags Modal */}
      <Modal
        isOpen={!!tagModalSection}
        onClose={closeTagModal}
        title="Section tags"
        subtitle={tagModalSection?.title}
        size="md"
        bodyClassName="p-6"
        disableBackdropClose={tagSaving}
        disableEscapeClose={tagSaving}
        footer={
          <>
            <Button
              title="Cancel"
              variant="tertiary"
              size="small"
              onClick={closeTagModal}
              disabled={tagSaving}
              className="rounded-full px-6"
            />
            <Button
              title="Save"
              variant="secondary"
              size="small"
              onClick={saveTagsForSection}
              disabled={tagSaving}
              className="rounded-full px-6"
            />
          </>
        }
      >
        <div className="space-y-3">
          {/* Tag chip input */}
          <div
            className="flex min-h-[44px] w-full cursor-text flex-wrap gap-2 rounded-xl border border-border bg-card px-3 py-2 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 transition-all"
            onClick={() => tagInputRef.current?.focus()}
          >
            {draftTags.map((tag, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
              >
                {tag}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTag(tag);
                  }}
                  className="ml-0.5 rounded-full text-primary/60 hover:text-primary transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <input
              ref={tagInputRef}
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder={draftTags.length === 0 ? "Type a tag and press Enter…" : ""}
              className="min-w-[140px] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Press <kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">Enter</kbd> or{" "}
            <kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">,</kbd> to add a tag. Backspace removes the last tag.
          </p>
        </div>
      </Modal>
    </div>
  );
}
