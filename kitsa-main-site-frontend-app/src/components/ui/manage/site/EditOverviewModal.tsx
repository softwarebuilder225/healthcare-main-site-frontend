"use client";
import React, { useState, useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";
import Autocomplete from "@/components/ui/Autocomplete";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import TiptapEditor from "@/components/ui/protocols/chat/TiptapEditor";
import Modal from "@/components/ui/Modal";
import ToggleSwitch from "@/components/ui/ToggleSwitch";

interface EditOverviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: Record<string, any>) => void;
  title: string;
  questions: any[];
  formData: Record<string, any>;
  onInputChange: (questionId: string, value: any) => void;
  loading: boolean;
  // Affiliated groups
  affiliatedGroups?: string[];
  availableAffiliatedGroups?: string[];
  onSaveAffiliatedGroups?: (groups: string[]) => Promise<void>;
  // Associated organizations
  associatedOrganizations?: Array<{ org_id: number; profile_id: string; name: string; org_type?: string; is_public?: boolean }>;
  onUpdateOrgVisibility?: (orgId: number, isPublic: boolean) => Promise<void>;
}

export default function EditOverviewModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  questions,
  formData,
  onInputChange,
  loading,
  affiliatedGroups = [],
  availableAffiliatedGroups = [],
  onSaveAffiliatedGroups,
  associatedOrganizations = [],
  onUpdateOrgVisibility,
}: EditOverviewModalProps) {
  const [localFormData, setLocalFormData] = useState<Record<string, any>>({});
  const [localAffiliatedGroups, setLocalAffiliatedGroups] = useState<Array<{ label: string; value: string }>>([]);
  const [localOrgVisibility, setLocalOrgVisibility] = useState<Record<number, boolean>>({});
  const [togglingOrgIds, setTogglingOrgIds] = useState<Set<number>>(new Set());
  const prevIsOpenRef = useRef<boolean>(false);
  const initialAffiliatedGroupsRef = useRef<string[]>([]);
  const initialOrgVisibilityRef = useRef<Record<number, boolean>>();

  // Initialize local form data only when modal first opens (not when formData changes)
  useEffect(() => {
    // Only initialize when modal transitions from closed to open
    if (isOpen && !prevIsOpenRef.current) {
      const sectionData: Record<string, any> = {};
      questions
        .filter(
          (question: any) =>
            question.question_id !== "year_established" &&
            !question.label?.toLowerCase().includes("year established")
        )
        .forEach((question) => {
          sectionData[question.question_id] = formData[question.question_id];
        });
      setLocalFormData(sectionData);

      // Initialize affiliated groups and snapshot initial values
      const initialGroups = affiliatedGroups.map((g) => ({ label: g, value: g }));
      setLocalAffiliatedGroups(initialGroups);
      initialAffiliatedGroupsRef.current = affiliatedGroups.slice();

      // Initialize org visibility map and snapshot initial values
      const visibilityMap: Record<number, boolean> = {};
      associatedOrganizations.forEach((org) => {
        visibilityMap[org.org_id] = org.is_public !== false;
      });
      setLocalOrgVisibility(visibilityMap);
      initialOrgVisibilityRef.current = { ...visibilityMap };
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, questions, formData, affiliatedGroups, associatedOrganizations]);

  // Local input change handler
  const handleLocalInputChange = (questionId: string, value: any) => {
    setLocalFormData((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = () => {
    // Save QA form data
    onConfirm(localFormData);

    // Save affiliated groups only if they changed
    const currentGroupValues = localAffiliatedGroups.map((g) => g.value);
    const groupsChanged =
      currentGroupValues.length !== initialAffiliatedGroupsRef.current.length ||
      currentGroupValues.some((g) => !initialAffiliatedGroupsRef.current.includes(g)) ||
      initialAffiliatedGroupsRef.current.some((g) => !currentGroupValues.includes(g));
    if (onSaveAffiliatedGroups && groupsChanged) {
      onSaveAffiliatedGroups(currentGroupValues);
    }

    // Org visibility is updated immediately on toggle — nothing deferred here
  };

  const handleClose = () => {
    setLocalFormData({});
    setLocalAffiliatedGroups([]);
    setLocalOrgVisibility({});
    setTogglingOrgIds(new Set());
    onClose();
  };

  const renderFormField = (question: any) => {
    const { question_id, label, form_field_type, allowed_values } = question;
    const value = localFormData[question_id];
    const isOverviewField = question_id === "site_overview";
    const maxLength = isOverviewField ? 2600 : undefined;
    const currentLength = value ? (typeof value === 'string' ? value.length : String(value).length) : 0;

    switch (form_field_type) {
      case "number":
        return (
          <div
            key={question_id}
            className="mb-4 w-full md:w-full lg:w-1/3 pr-2"
          >
            <TextField
              label={label}
              type="number"
              value={value || ""}
              onChange={(e) =>
                handleLocalInputChange(
                  question_id,
                  parseInt(e.target.value) || null
                )
              }
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
              showArrow={false}
            />
          </div>
        );

      case "textarea":
        if (isOverviewField) {
          return (
            <div key={question_id} className="mb-4 w-full">
              <label className="block text-sm text-link-100 mb-2">{label}</label>
              <TiptapEditor
                value={value || ""}
                onChange={(htmlContent) =>
                  handleLocalInputChange(question_id, htmlContent)
                }
                readOnly={false}
                setSelectedText={() => {}}
                setSelectedRange={() => {}}
                selectedComment={null}
                removeToolbars={true}
              />
            </div>
          );
        }
        return (
          <div key={question_id} className="mb-4 w-full">
            <TextField
              label={label}
              multiple={true}
              rows={4}
              value={value || ""}
              onChange={(e) => {
                const newValue = e.target.value;
                handleLocalInputChange(question_id, newValue);
              }}
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
              maxLength={maxLength}
            />
          </div>
        );

      case "boolean":
        return (
          <div key={question_id} className="mb-4 w-full">
            <Checkbox
              label={label}
              checked={value || false}
              onChange={(e) =>
                handleLocalInputChange(question_id, e.target.checked)
              }
            />
          </div>
        );

      case "multiselect":
        const multiselectOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-1">{label}</label>
            <Autocomplete
              isMulti={true}
              options={multiselectOptions}
              value={
                value
                  ? value.map((v: string) => ({
                    label:
                      multiselectOptions.find((opt: any) => opt.value === v)
                        ?.label || v,
                    value: v,
                  }))
                  : []
              }
              onChange={(selected) => {
                const values = selected
                  ? selected.map((item: any) => item.value)
                  : [];
                handleLocalInputChange(question_id, values);
              }}
              placeholder={`Select ${label.toLowerCase()}`}
              fullWidth
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              styles={{
                menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
              }}
            />
          </div>
        );

      case "multiselect_with_other":
        const standardOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        let standardValue: Array<{ label: string; value: string }> = [];
        let customValue: Array<{ label: string; value: string }> = [];

        if (
          value &&
          typeof value === "object" &&
          value.standard !== undefined
        ) {
          standardValue = (value.standard || []).map((v: string) => ({
            label:
              standardOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));
          customValue = (value.custom || []).map((v: string) => ({
            label: v,
            value: v,
          }));
        } else if (Array.isArray(value)) {
          const standardSet = new Set(
            standardOptions.map((opt: any) => opt.value)
          );
          const standardValues: string[] = [];
          const customValues: string[] = [];
          value.forEach((v: string) => {
            if (standardSet.has(v)) standardValues.push(v);
            else customValues.push(v);
          });
          standardValue = standardValues.map((v: string) => ({
            label:
              standardOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));
          customValue = customValues.map((v: string) => ({
            label: v,
            value: v,
          }));
        }

        const handleStandardChange = (selected: any) => {
          const standardValues = selected
            ? selected.map((item: any) => item.value)
            : [];
          const currentFormData = localFormData[question_id];
          let currentCustom: string[] = [];
          if (Array.isArray(currentFormData)) {
            const standardSet = new Set(
              standardOptions.map((opt: any) => opt.value)
            );
            currentCustom = currentFormData.filter(
              (v: string) => !standardSet.has(v)
            );
          } else if (
            currentFormData &&
            typeof currentFormData === "object" &&
            currentFormData.custom
          ) {
            currentCustom = currentFormData.custom;
          }
          handleLocalInputChange(question_id, {
            standard: standardValues,
            custom: currentCustom,
          });
        };

        const handleCustomChange = (selected: any) => {
          const customValues = selected
            ? selected.map((item: any) => item.value)
            : [];
          const currentFormData = localFormData[question_id];
          let currentStandard: string[] = [];
          if (Array.isArray(currentFormData)) {
            const standardSet = new Set(
              standardOptions.map((opt: any) => opt.value)
            );
            currentStandard = currentFormData.filter((v: string) =>
              standardSet.has(v)
            );
          } else if (
            currentFormData &&
            typeof currentFormData === "object" &&
            currentFormData.standard
          ) {
            currentStandard = currentFormData.standard;
          }
          handleLocalInputChange(question_id, {
            standard: currentStandard,
            custom: customValues,
          });
        };

        const selectedStandardValues = standardValue.map((item) => item.value);
        const availableOptions = standardOptions.filter(
          (option: any) => !selectedStandardValues.includes(option.value)
        );

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-1">{label}</label>
            <div className="flex gap-3 flex-col xl:flex-row">
              <div className="flex-1">
                <Autocomplete
                  isMulti={true}
                  options={availableOptions}
                  value={standardValue}
                  onChange={handleStandardChange}
                  placeholder={`Select ${label.toLowerCase()}`}
                  fullWidth
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : null
                  }
                  styles={{
                    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
                  }}
                />
              </div>
              <div className="flex-1">
                <CreatableAutocomplete
                  isMulti={true}
                  options={[]}
                  value={customValue}
                  onChange={handleCustomChange}
                  placeholder={`Add custom ${label.toLowerCase()}`}
                  fullWidth
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : null
                  }
                  styles={{
                    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
                  }}
                />
              </div>
            </div>
          </div>
        );

      case "richtext":
        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-2">{label}</label>
            <TiptapEditor
              value={value || ""}
              onChange={(htmlContent) =>
                handleLocalInputChange(question_id, htmlContent)
              }
              readOnly={false}
              setSelectedText={() => { }}
              setSelectedRange={() => { }}
              selectedComment={null}
              removeToolbars={true}
            />
          </div>
        );

      default:
        return (
          <div key={question_id} className="mb-4 w-full">
            <TextField
              label={label}
              type="text"
              value={value || ""}
              onChange={(e) => {
                const newValue = e.target.value;
                if (isOverviewField && newValue.length > 2600) {
                  return; // Prevent input beyond limit
                }
                handleLocalInputChange(question_id, newValue);
              }}
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      size="xl"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      bodyClassName="p-6"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Save"
            variant="secondary"
            size="large"
            onClick={handleSubmit}
            disabled={loading}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      {/* QA Section */}
      <div className="lg:flex lg:flex-wrap mb-6">
        {questions
          .filter(
            (question: any) =>
              question.question_id !== "year_established" &&
              !question.label?.toLowerCase().includes("year established")
          )
          .map((question: any) => renderFormField(question))}
      </div>

      {/* Affiliated Groups */}
      {onSaveAffiliatedGroups && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Affiliated Groups
          </h3>
          <CreatableAutocomplete
            isMulti={true}
            options={availableAffiliatedGroups.map((g) => ({
              label: g,
              value: g,
            }))}
            value={localAffiliatedGroups}
            onChange={(selected) => setLocalAffiliatedGroups(selected || [])}
            placeholder="Add or create affiliated groups..."
            fullWidth
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : null
            }
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
      )}

      {/* Associated Organizations */}
      {associatedOrganizations.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Associated Organizations
          </h3>
          <div className="space-y-2">
            {associatedOrganizations.map((org) => {
              const isVisible = localOrgVisibility[org.org_id] ?? (org.is_public !== false);
              return (
                <div
                  key={org.org_id}
                  className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl border border-gray-100"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{org.name}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                    <span className="text-xs text-gray-500">
                      {isVisible ? "Public" : "Private"}
                    </span>
                    <ToggleSwitch
                      checked={isVisible}
                      onChange={async () => {
                        const newValue = !isVisible;
                        // Optimistic update
                        setLocalOrgVisibility((prev) => ({
                          ...prev,
                          [org.org_id]: newValue,
                        }));
                        if (!onUpdateOrgVisibility) return;
                        setTogglingOrgIds((prev) => new Set(prev).add(org.org_id));
                        try {
                          await onUpdateOrgVisibility(org.org_id, newValue);
                        } catch {
                          // Revert on error
                          setLocalOrgVisibility((prev) => ({
                            ...prev,
                            [org.org_id]: isVisible,
                          }));
                        } finally {
                          setTogglingOrgIds((prev) => {
                            const next = new Set(prev);
                            next.delete(org.org_id);
                            return next;
                          });
                        }
                      }}
                      disabled={!onUpdateOrgVisibility || togglingOrgIds.has(org.org_id)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
}
