"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { getSiteDetailInfo } from "@/app/api/site/detail";
import { getQADefinitions, updateSiteQA } from "@/app/api/manage-sites";
import Autocomplete from "@/components/ui/Autocomplete";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";

export default function QAPage() {
  const { profileId } = useParams();

  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [qaDefinitions, setQADefinitions] = useState<any[]>([]);
  const [qaLoading, setQALoading] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const initializeData = async () => {
      setQALoading(true);
      try {
        await Promise.all([fetchSiteDetails(), fetchQADefinitions(false)]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setQALoading(false);
      }
    };
    initializeData();
  }, [profileId]);

  const fetchSiteDetails = async () => {
    try {
      const responseData = await getSiteDetailInfo({
        profile_id: String(profileId),
      });
      setSiteDetails(responseData.data);

      // Initialize form data with existing QA data
      if (responseData.data?.qa) {
        const initialData: Record<string, any> = {};
        Object.entries(responseData.data.qa).forEach(
          ([key, value]: [string, any]) => {
            if (
              value &&
              typeof value === "object" &&
              value.value !== undefined
            ) {
              initialData[key] = value.value;
            } else if (value !== undefined) {
              initialData[key] = value;
            }
          }
        );
        setFormData(initialData);
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch site details.");
    }
  };

  const fetchQADefinitions = async (isReset: boolean) => {
    try {
      const responseData = await getQADefinitions({
        include_inactive: false,
      });

      setQADefinitions(responseData.data?.groups || []);
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to fetch manage sites clinical trials."
      );
    }
  };

  const handleInputChange = (questionId: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  // Build a definition map for easy lookup by question_id
  const buildDefinitionMap = (groups: any[]) => {
    const defMap: Record<string, any> = {};
    groups.forEach((group) => {
      (group.questions || []).forEach((q: any) => {
        defMap[q.question_id] = q;
      });
    });
    return defMap;
  };

  // Transform UI formData into API payload shape. For multiselect_with_other,
  // split values into { standard, custom } based on allowed options.
  const buildPayloadFromFormData = () => {
    const defMap = buildDefinitionMap(qaDefinitions);
    const payload: Record<string, any> = {};

    Object.entries(formData).forEach(([questionId, value]) => {
      const def = defMap[questionId];
      if (!def) return;

      if (def.form_field_type === "multiselect_with_other") {
        const options = def?.allowed_values?.options || [];
        const standardSet = new Set(
          options.map((opt: any) =>
            opt?.value !== undefined ? opt.value : opt
          )
        );

        const selectedValues: string[] = Array.isArray(value)
          ? (value as string[])
          : [];
        const standard: string[] = [];
        const custom: string[] = [];
        selectedValues.forEach((v) => {
          if (standardSet.has(v)) {
            standard.push(v);
          } else if (typeof v === "string" && v.trim().length > 0) {
            custom.push(v);
          }
        });

        payload[questionId] = { standard, custom };
      } else {
        // For number, boolean, textarea (string), and multiselect (array) pass through
        payload[questionId] = value;
      }
    });

    return payload;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const answersPayload = buildPayloadFromFormData();
      console.log("answersPayload........", answersPayload);
      const response = await updateSiteQA(Number(siteDetails?.site_id), {
        answers: answersPayload,
      });

      if (response.status === "success") {
        showSuccessToast("Site Q&A information updated successfully");
      } else {
        showErrorToast(response.message || "Failed to update site Q&A");
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update site Q&A");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderFormField = (question: any) => {
    const {
      question_id,
      label,
      form_field_type,
      answer_data_type,
      allowed_values,
    } = question;
    const value = formData[question_id];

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
                handleInputChange(question_id, parseInt(e.target.value) || null)
              }
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
              showArrow={false}
            />
          </div>
        );

      case "textarea":
        return (
          <div key={question_id} className="mb-4 w-full">
            <TextField
              label={label}
              multiple={true}
              rows={4}
              value={value || ""}
              onChange={(e) => handleInputChange(question_id, e.target.value)}
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );

      case "boolean":
        return (
          <div key={question_id} className="mb-4 w-full">
            <Checkbox
              label={label}
              checked={value || false}
              onChange={(e) => handleInputChange(question_id, e.target.checked)}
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
                handleInputChange(question_id, values);
              }}
              placeholder={`Select ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );

      case "multiselect_with_other":
        const creatableOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        // Handle both standard/custom format and simple array format
        let currentValue: Array<{ label: string; value: string }> = [];
        if (value && typeof value === "object" && value.standard) {
          // Handle standard/custom format
          currentValue = [
            ...(value.standard || []).map((v: string) => ({
              label:
                creatableOptions.find((opt: any) => opt.value === v)?.label ||
                v,
              value: v,
            })),
            ...(value.custom || []).map((v: string) => ({
              label: v,
              value: v,
            })),
          ];
        } else if (Array.isArray(value)) {
          // Handle simple array format
          currentValue = value.map((v: string) => ({
            label:
              creatableOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));
        }

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-1">{label}</label>
            <CreatableAutocomplete
              isMulti={true}
              options={creatableOptions}
              value={currentValue}
              onChange={(selected) => {
                const values = selected
                  ? selected.map((item: any) => item.value)
                  : [];
                handleInputChange(question_id, values);
              }}
              placeholder={`Select or create ${label.toLowerCase()}`}
              fullWidth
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
              onChange={(e) => handleInputChange(question_id, e.target.value)}
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );
    }
  };

  const renderGroup = (group: any) => {
    const { group_name, questions } = group;

    // Exclude "therapeautic_experience" group
    if (group_name === "therapeautic_experience") {
      return null;
    }

    const category = questions[0]?.category || group.group_label;

    // Group questions by category and combine groups
    const groupedQuestions = questions.reduce((acc: any, question: any) => {
      const cat = question.category;
      if (!acc[cat]) {
        acc[cat] = [];
      }
      acc[cat].push(question);
      return acc;
    }, {});

    return Object.entries(groupedQuestions).map(
      ([categoryName, categoryQuestions]: [string, any]) => (
        <div
          key={`${group_name}-${categoryName}`}
          className="rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD]"
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {categoryName}
          </h3>
          <div className="lg:flex lg:flex-wrap">
            {categoryQuestions.map((question: any) =>
              renderFormField(question)
            )}
          </div>
        </div>
      )
    );
  };

  // Combine capability groups into a single group
  const processGroups = (groups: any[]) => {
    const capabilityGroups = [
      "phase_capabilities",
      "additional_capabilities",
      "essential_capabilities",
    ];
    const infrastructureGroups = [
      "infra_statistics",
      "imaging_equipment",
      "laboratory_capabilities",
    ];
    const excludedGroups = [...capabilityGroups, ...infrastructureGroups];
    const otherGroups = groups.filter(
      (group) => !excludedGroups.includes(group.group_name)
    );

    // Find capability groups
    const phaseGroup = groups.find(
      (g) => g.group_name === "phase_capabilities"
    );
    const additionalGroup = groups.find(
      (g) => g.group_name === "additional_capabilities"
    );
    const essentialGroup = groups.find(
      (g) => g.group_name === "essential_capabilities"
    );

    // Combine capability questions
    const combinedCapabilityGroup = {
      group_name: "capabilities_experience",
      group_label: "Capabilities & Experience",
      questions: [
        ...(phaseGroup?.questions || []),
        ...(additionalGroup?.questions || []),
        ...(essentialGroup?.questions || []),
      ],
    };

    // Find infrastructure groups
    const infraStatsGroup = groups.find(
      (g) => g.group_name === "infra_statistics"
    );
    const imagingGroup = groups.find(
      (g) => g.group_name === "imaging_equipment"
    );
    const labGroup = groups.find(
      (g) => g.group_name === "laboratory_capabilities"
    );

    // Combine infrastructure questions
    const combinedInfrastructureGroup = {
      group_name: "infrastructure",
      group_label: "Infrastructure",
      questions: [
        ...(infraStatsGroup?.questions || []),
        ...(imagingGroup?.questions || []),
        ...(labGroup?.questions || []),
      ],
    };

    return [
      ...otherGroups,
      combinedCapabilityGroup,
      combinedInfrastructureGroup,
    ];
  };

  if (qaLoading) {
    return (
      <div className="w-full flex justify-center items-center h-64">
        <div className="text-lg">
          <Spin size="large" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {processGroups(qaDefinitions).map((group) => renderGroup(group))}
      </div>
      <div className="flex justify-end items-center mt-6">
        <Button
          title="Save Changes"
          variant="secondary"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="px-6"
          endIcon={
            isSubmitting ? <Spin size="small" color="white" /> : undefined
          }
        />
      </div>
    </div>
  );
}
