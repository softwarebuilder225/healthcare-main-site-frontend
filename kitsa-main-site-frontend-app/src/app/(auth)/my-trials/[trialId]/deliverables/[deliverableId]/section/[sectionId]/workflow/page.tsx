"use client";

import React, { useEffect, useState } from "react";

import {
  myTrialsDetail,
  retrieveMyTrialsSection,
  updateProtocolSectionMembers,
  updateWorkflowStageEditability,
  retrieveWorkflowDetails,
} from "@/app/api/my-protocols";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import WorkflowStageItem from "@/components/ui/protocols/workflow/WorkflowStageItem";
import {
  ProtocolSection,
  ProtocolTeamMember,
  WorkflowStage,
  Protocol,
} from "@/types/protocol-agent";
import { getCustomerOrgUsers } from "@/app/api/settings/users";
import Spin from "@/components/ui/Spin";
import { UserOrg } from "@/types/auth";
import { ActiveOrgUser } from "@/types/user";
import { AutocompleteOption } from "@/types/pipelines";

export default function SectionWorkflowPage({
  params,
}: {
  params: { trialId: string; deliverableId: number; sectionId: number };
}) {
  const { trialId, deliverableId, sectionId } = params;

  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [changed, setChanged] = useState<boolean>(false);
  const [protocol, setProtocol] = useState<Protocol | null>(null);
  const [protocolSection, setProtocolSection] =
    useState<ProtocolSection | null>(null);
  const [workflowStages, setWorkflowStages] = useState<WorkflowStage[]>([]);
  const [originalWorkflowStages, setOriginalWorkflowStages] = useState<
    WorkflowStage[]
  >([]);
  const [protocolMembers, setProtocolMembers] = useState<ProtocolTeamMember[]>(
    []
  );
  const [orgUsers, setOrgUsers] = useState<ActiveOrgUser[]>([]);
  const [protocolMemberOptions, setProtocolMemberOptions] = useState<
    AutocompleteOption[]
  >([]);

  const activeOrganization: UserOrg | null = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  useEffect(() => {
    if (!originalWorkflowStages.length || !workflowStages.length) return;

    const hasChanges = workflowStages.some((stage, index) => {
      const originalStage = originalWorkflowStages.find(
        (s) => s.stage_instance_id === stage.stage_instance_id
      );
      if (!originalStage) return true;

      return (
        JSON.stringify(stage.member_ids.sort()) !==
        JSON.stringify(originalStage.member_ids.sort())
      );
    });

    setChanged(hasChanges);
  }, [workflowStages, originalWorkflowStages]);

  useEffect(() => {
    setProtocolMemberOptions(
      protocolMembers.map((member) => {
        const user = orgUsers.find((user) => user.user_id === member.user_id);
        return {
          label: user
            ? `${user.name} (${member.role})`
            : `${member.role} (${member.user_id})`,
          value: member.user_id.toString(),
        };
      })
    );
  }, [orgUsers, protocolMembers]);

  useEffect(() => {
    (async () => {
      setLoading(true);

      try {
        const [
          sectionData,
          protocolData,
          {
            data: { users = [] },
          },
          { workflow_stages = [] },
        ] = await Promise.all([
          retrieveMyTrialsSection(deliverableId, sectionId),
          myTrialsDetail({ trial_id: trialId }),
          getCustomerOrgUsers({
            page: 0,
            limit: 100,
          }),
          retrieveWorkflowDetails(deliverableId, sectionId),
        ]);

        setProtocolSection(sectionData);
        setOrgUsers(users);
        setProtocol(protocolData);
        setProtocolMembers(protocolData.team_members);
        setWorkflowStages(workflow_stages);
        setOriginalWorkflowStages(workflow_stages);
      } catch (error: any) {
        console.error("Initialization error:", error);
        console.error(error?.message || "Failed to load protocol data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleStageMemberChange = (
    stageId: number,
    selectedOptions: AutocompleteOption[]
  ) => {
    const memberIds = selectedOptions.map((option) => parseInt(option.value));

    setWorkflowStages((prev) =>
      prev.map((stage) =>
        stage.workflow_stage_id === stageId
          ? { ...stage, member_ids: memberIds }
          : stage
      )
    );
  };

  const handleChangeStageEditable = async (
    stageId: number,
    isEditable: boolean
  ) => {
    setSaving(true);

    try {
      await updateWorkflowStageEditability(
        deliverableId,
        sectionId,
        stageId,
        isEditable
      );
      showSuccessToast("Successfully updated.");
      setWorkflowStages((prev) =>
        prev.map((stage) =>
          stage.workflow_stage_id === stageId
            ? { ...stage, is_editable: isEditable }
            : stage
        )
      );
    } catch (error: any) {
      console.error("Save workflow error:", error);
      console.error(error?.message || "Failed to update workflow editable.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveWorkflow = async () => {
    if (!changed) return;

    setSaving(true);

    try {
      const stageUpdates = workflowStages.map((stage) => ({
        stage_id: stage.stage_instance_id,
        member_ids: stage.member_ids,
      }));

      const updateForm = {
        deliverable_id: deliverableId,
        section_id: sectionId,
        stage_updates: stageUpdates,
      };

      await updateProtocolSectionMembers(updateForm);

      setOriginalWorkflowStages([...workflowStages]);
      setChanged(false);
      showSuccessToast("Workflow members updated successfully!");
    } catch (error: any) {
      console.error("Save workflow error:", error);
      console.error(error?.message || "Failed to update workflow members.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetWorkflow = () => {
    setWorkflowStages([...originalWorkflowStages]);
    setChanged(false);
  };

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: protocol?.trial_id ?? String(trialId),
      to: `/my-trials/${trialId}`,
    },
    {
      title: "Deliverables",
      to: `/my-trials/${trialId}/deliverables`,
    },
    {
      title: `Section (${sectionId})`,
      to: `/my-trials/${trialId}/deliverables/${deliverableId}/section/${sectionId}`,
    },
    { title: "Edit Workflow" },
  ];

  if (loading) {
    return (
      <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
        <MainCard
          className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
          border={true}
        >
          <Spin size={"large"} />
        </MainCard>
      </div>
    );
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={protocolSection ? protocolSection.title : "Edit Workflow"}
        />

        <div className="mt-6">
          {/* Action Buttons */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Workflow Stages
            </h2>
            <div className="flex gap-3">
              <Button
                type="button"
                onClick={handleResetWorkflow}
                variant="primary"
                disabled={!changed || saving}
                title={"Reset"}
              />
              <Button
                type="button"
                onClick={handleSaveWorkflow}
                variant="secondary"
                disabled={!changed || saving}
                title={saving ? "Saving..." : "Save Changes"}
              />
            </div>
          </div>

          {/* Workflow Stages Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
            {workflowStages
              .sort((a, b) => a.stage_order - b.stage_order)
              .map((stage, index) => (
                <div key={stage.stage_instance_id || index} className="h-full">
                  <WorkflowStageItem
                    stage={stage}
                    saving={saving}
                    protocolMemberOptions={protocolMemberOptions}
                    onChangeMembers={handleStageMemberChange}
                    onChangeIsEditable={handleChangeStageEditable}
                  />
                </div>
              ))}
          </div>

          {/* Summary */}
          {workflowStages.length > 0 && (
            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">
                Workflow Summary
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Total Stages:</span>
                  <span className="ml-2 font-medium">
                    {workflowStages.length}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Completed:</span>
                  <span className="ml-2 font-medium text-green-600">
                    {
                      workflowStages.filter((s) => s.status === "completed")
                        .length
                    }
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Pending:</span>
                  <span className="ml-2 font-medium text-yellow-600">
                    {
                      workflowStages.filter((s) => s.status.includes("pending"))
                        .length
                    }
                  </span>
                </div>
              </div>
              {changed && (
                <div className="mt-3 text-sm text-amber-600">
                  ⚠️ You have unsaved changes
                </div>
              )}
            </div>
          )}
        </div>
      </MainCard>
    </div>
  );
}
