"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import DocumentViewer from "@/components/ui/DocumentViewer";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import ChatHeader from "@/components/ui/protocols/chat/ChatHeader";
import StreamChatPanel from "@/components/ui/protocols/chat/StreamChatPanel";
import { useAuth } from "@/components/contexts/AuthContext";
import { MenuOutlined } from "@ant-design/icons";

import { myTrialsDetail } from "@/app/api/my-protocols";
import { listDataHubItems, getKnowledgeBaseList } from "@/app/api/my-trials/apb";

import type { ResourceItem } from "@/types/chat-resources";
import type { MyTrial } from "@/types/my-trials";
import type { InitialMessage } from "@/components/ui/protocols/chat/StreamTypes";

const KB_SOURCE_TYPE_LABELS: Record<string, string> = {
  research_agent: "Research",
  ctgov: "Clinical Trial",
  data_hub: "Data Hub",
};

const LEFT_SIDEBAR_COLLAPSED_KEY = "va-left-sidebar-collapsed";

export default function KScribeValidatePage({
  params,
}: {
  params: {
    trialId: string;
    moduleId: string;
    deliverableId: string;
  };
}) {
  const { user } = useAuth();

  const trialId = parseInt(params.trialId);
  const moduleId = parseInt(params.moduleId);
  const deliverableId = parseInt(params.deliverableId);

  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(LEFT_SIDEBAR_COLLAPSED_KEY);
      return stored === "true";
    }
    return false;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSidebarTarget, setMobileSidebarTarget] = useState<"left" | "right" | null>(null);

  // Modal states
  const [showDocViewerModal, setShowDocViewerModal] = useState(false);
  const [selectedDocForViewer, setSelectedDocForViewer] = useState<{ src: string; file_name?: string } | null>(null);

  // Data states
  const [trialDetails, setTrialDetails] = useState<MyTrial | null>(null);

  // Resources
  const [datahubResources, setDatahubResources] = useState<ResourceItem[]>([]);
  const [kbResources, setKbResources] = useState<ResourceItem[]>([]);
  const [datahubPage, setDatahubPage] = useState(0);
  const [kbPage, setKbPage] = useState(0);
  const [hasMoreDatahub, setHasMoreDatahub] = useState(false);
  const [hasMoreKb, setHasMoreKb] = useState(false);
  const [resourcesLoading, setResourcesLoading] = useState(false);
  const datahubLoadingMoreRef = useRef(false);
  const kbLoadingMoreRef = useRef(false);

  const [attachedResources, setAttachedResources] = useState<ResourceItem[]>([]);

  // Persist sidebar collapsed state
  useEffect(() => {
    localStorage.setItem(LEFT_SIDEBAR_COLLAPSED_KEY, String(leftSidebarCollapsed));
  }, [leftSidebarCollapsed]);

  // ---------------------------------------------------------------------------
  // Resource fetching (identical to rw/page)
  // ---------------------------------------------------------------------------

  const fetchDatahubResources = async (page: number, append: boolean) => {
    try {
      const resp = await listDataHubItems({ my_trials_id: trialId, page, limit: 20 });
      const items: any[] = Array.isArray(resp?.items) ? resp.items : [];
      const total: number = resp?.total_items ?? resp?.total ?? items.length;
      const mapped: ResourceItem[] = items.map((item: any) => ({
        id: Number(item.id),
        resourceType: "datahub",
        title: item.title || item.file_name || `Item #${item.id}`,
        subtype: item.source || item.category || "Document",
        date: undefined,
        s3_url: item.s3_url || undefined,
      }));
      setDatahubResources((prev) => (append ? [...prev, ...mapped] : mapped));
      setHasMoreDatahub(total > page * 20);
      setDatahubPage(page);
    } catch (err: any) {
      console.error("Failed to fetch data hub resources:", err?.message);
    }
  };

  const fetchKbResources = async (page: number, append: boolean) => {
    try {
      const resp = await getKnowledgeBaseList({
        trial_id: trialId,
        module_id: moduleId,
        deliverable_id: deliverableId,
        page,
        limit: 20,
      });
      const items: any[] = Array.isArray(resp?.knowledge_base_items) ? resp.knowledge_base_items : [];
      const total: number = resp?.pagination?.total_items ?? items.length;
      const mapped: ResourceItem[] = items.map((item: any) => ({
        id: item.kb_id || Number(item.id),
        resourceType: "kb",
        title: item.title || item.nct_id || `KB #${item.id}`,
        subtype: KB_SOURCE_TYPE_LABELS[item.source_type] || item.source_type || "Knowledge Base",
        date: undefined,
        url: item.url || undefined,
        nct_id: item.nct_id || undefined,
      }));
      setKbResources((prev) => (append ? [...prev, ...mapped] : mapped));
      setHasMoreKb(total > (page + 1) * 20);
    } catch (err: any) {
      console.error("Failed to fetch knowledge base resources:", err?.message);
    }
  };

  const handleLoadMoreDatahub = useCallback(async () => {
    if (datahubLoadingMoreRef.current || !hasMoreDatahub) return;
    datahubLoadingMoreRef.current = true;
    const nextPage = datahubPage + 1;
    await fetchDatahubResources(nextPage, true);
    datahubLoadingMoreRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMoreDatahub, datahubPage]);

  const handleLoadMoreKb = useCallback(async () => {
    if (kbLoadingMoreRef.current || !hasMoreKb) return;
    kbLoadingMoreRef.current = true;
    const nextPage = kbPage + 1;
    setKbPage(nextPage);
    await fetchKbResources(nextPage, true);
    kbLoadingMoreRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMoreKb, kbPage]);

  const handleOpenDatahubItem = useCallback((item: ResourceItem) => {
    if (!item.s3_url) return;
    setSelectedDocForViewer({ src: item.s3_url, file_name: item.title });
    setShowDocViewerModal(true);
  }, []);

  const handleDropResource = useCallback((item: ResourceItem) => {
    setAttachedResources((prev) => {
      const already = prev.some((r) => r.resourceType === item.resourceType && r.id === item.id);
      if (already) return prev;
      return [...prev, item];
    });
  }, []);

  const handleRemoveResource = useCallback((id: number, resourceType: "datahub" | "kb") => {
    setAttachedResources((prev) => prev.filter((r) => !(r.id === id && r.resourceType === resourceType)));
  }, []);

  useEffect(() => {
    setResourcesLoading(true);
    Promise.all([
      fetchDatahubResources(1, false),
      fetchKbResources(0, false),
    ]).finally(() => setResourcesLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    myTrialsDetail({ trial_id: String(trialId) })
      .then((data: MyTrial) => setTrialDetails(data))
      .catch((err: any) => console.error(err?.message));
  }, [trialId]);

  // ---------------------------------------------------------------------------
  // Mobile menu handlers
  // ---------------------------------------------------------------------------

  const handleOpenMobileMenu = () => {
    setLeftSidebarCollapsed(false);
    setMobileSidebarTarget("left");
    setMobileMenuOpen(true);
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileSidebarTarget(null);
    setLeftSidebarCollapsed(true);
  };

  // ---------------------------------------------------------------------------
  // Breadcrumbs
  // ---------------------------------------------------------------------------

  const trialLabel =
    trialDetails?.trial_display_id || trialDetails?.trial_id || String(trialId);

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    { title: `${trialLabel} (Deliverables)`, to: `/kscribe/${trialId}/${moduleId}` },
    { title: "Sections", to: `/kscribe/${trialId}/${moduleId}/${deliverableId}` },
    { title: "Validate" },
  ];

  const initialMessages: InitialMessage[] = [
    {
      id: "va-welcome-agent-final",
      role: "assistant",
      message_type: "agent_final",
      created_at: new Date().toISOString(),
      content: [
        "## Welcome to Protocol Validation",
        "",
        "I can help you validate your protocol documents against regulatory standards, check consistency across documents, and generate detailed compliance reports.",
        "",
        "What would you like to do?",
      ].join("\n"),
      metadata: {
        follow_up_questions: [
          "Validate Protocol",
          "Check Protocol vs SAP Consistency",
          "Regulatory Compliance Check",
          "Endpoint Validation",
        ],
      },
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <ChatHeader
          links={breadcrumbLinks}
          title="Protocol Validation"
        />

        <MainCard className="flex relative p-0 border border-gray-300 rounded-lg h-[calc(100vh-213px)] min-h-[400px] overflow-hidden">
          {/* Mobile Overlay */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={handleCloseMobileMenu}
            />
          )}

          {/* Left Sidebar — resources only, no conversations */}
          <ChatLeftSideBar
            leftSidebarCollapsed={leftSidebarCollapsed}
            mobileMenuOpen={mobileMenuOpen}
            mobileSidebarTarget={mobileSidebarTarget}
            setLeftSidebarCollapsed={setLeftSidebarCollapsed}
            setMobileMenuOpen={handleCloseMobileMenu}
            conversations={[]}
            onSelectConversation={() => {}}
            onDeleteConversation={() => {}}
            showApprovalContent={() => {}}
            layoutMode="chatOnly"
            datahubItems={datahubResources}
            kbItems={kbResources}
            resourcesLoading={resourcesLoading}
            hasMoreDatahub={hasMoreDatahub}
            hasMoreKb={hasMoreKb}
            onLoadMoreDatahub={handleLoadMoreDatahub}
            onLoadMoreKb={handleLoadMoreKb}
            onOpenDatahubItem={handleOpenDatahubItem}
            hideConversations
          />

          {/* Main Content */}
          <div className="flex-1 flex flex-col min-w-0">
            <StreamChatPanel
              deliverableId={deliverableId}
              user={user}
              title="KScribe Validator"
              inputPlaceholder="Ask the validator anything..."
              className="h-full"
              initialMessages={initialMessages}
              attachedResources={attachedResources}
              onDropResource={handleDropResource}
              onRemoveResource={handleRemoveResource}
              onClearAttachments={() => setAttachedResources([])}
              mobileMenuButton={
                <button
                  type="button"
                  onClick={handleOpenMobileMenu}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                  aria-label="Open menu"
                >
                  <MenuOutlined className="text-xl" />
                </button>
              }
            />
          </div>
        </MainCard>
      </MainCard>

      {/* Document Viewer modal (Data Hub items) */}
      <Modal
        isOpen={showDocViewerModal}
        onClose={() => { setShowDocViewerModal(false); setSelectedDocForViewer(null); }}
        title="Document Viewer"
        size="xl"
        footer={
          <div className="flex justify-end">
            <Button
              variant="primary"
              title="Close"
              onClick={() => { setShowDocViewerModal(false); setSelectedDocForViewer(null); }}
              className="px-6 py-2"
            />
          </div>
        }
      >
        <div className="px-6 py-6">
          {selectedDocForViewer && (
            <DocumentViewer
              src={selectedDocForViewer.src}
              fileName={selectedDocForViewer.file_name}
              className="w-full"
              showPreview={true}
              compact={true}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
