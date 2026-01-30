"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import SearchableDropdownField, {
  type SearchableDropdownFieldOption,
} from "@/components/ui/SearchableDropdownField";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Spin from "@/components/ui/Spin";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove, SortableContext } from "@dnd-kit/sortable";
import {
  CalendarOutlined,
  SaveOutlined,
  CheckCircleOutlined,
  CheckSquareOutlined,
  ClockCircleOutlined,
  CloudUploadOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  DownSquareOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  FormOutlined,
  MinusOutlined,
  PlusOutlined,
  UnorderedListOutlined,
  UploadOutlined,
  SwapOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

import { uid, type BuiltItem, type PaletteElement, type PaletteElementType } from "@/types/form-builder";
import { editFeasibilityFormOrg, getFeasibilityFormOrg, getSiteSelectionDetail, publishFeasibilityFormOrg } from "@/app/api/site-selection";
import {
  BuiltFormDropzone,
  FieldsetInput,
  FieldsetSelect,
  FieldsetTextarea,
  PaletteDraggable,
  SectionTitle,
  SortableBuiltItem,
  SortableWorkflowStepContainer,
} from "./FormBuilderParts";
import { FormPreviewModal } from "./FormPreviewModal";

export default function SiteFeasibilityFormsBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const siteSelectionId = params.uqId as string;
  const formUqIdParam = (params as any).form_uq_id as string | string[] | undefined;
  const formUqId = Array.isArray(formUqIdParam) ? formUqIdParam[0] : formUqIdParam;

  const didHydrateRef = useRef(false);
  const skipNextAutosaveRef = useRef(false);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextTitleAutosaveRef = useRef(false);
  const titleAutosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedTitleRef = useRef<string>("");

  const [isUpdatingFieldProps, setIsUpdatingFieldProps] = useState(false);
  const [isUpdatingContainerProps, setIsUpdatingContainerProps] = useState(false);

  const [isSavingStructure, setIsSavingStructure] = useState(false);
  const savingStructureCountRef = useRef(0);
  const beginStructureSave = () => {
    savingStructureCountRef.current += 1;
    setIsSavingStructure(true);
  };
  const endStructureSave = () => {
    savingStructureCountRef.current = Math.max(0, savingStructureCountRef.current - 1);
    if (savingStructureCountRef.current === 0) setIsSavingStructure(false);
  };

  const [isSavingTitle, setIsSavingTitle] = useState(false);
  const savingTitleCountRef = useRef(0);
  const beginTitleSave = () => {
    savingTitleCountRef.current += 1;
    setIsSavingTitle(true);
  };
  const endTitleSave = () => {
    savingTitleCountRef.current = Math.max(0, savingTitleCountRef.current - 1);
    if (savingTitleCountRef.current === 0) setIsSavingTitle(false);
  };

  const [isPublishing, setIsPublishing] = useState(false);

  type WorkflowStep = {
    id: string;
    heading: string;
    subheading: string;
    items: BuiltItem[];
  };

  const toFieldKey = (label: string) =>
    label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");

  const buildDefaultValues = (items: BuiltItem[]) => {
    const values: Record<string, string | boolean | string[] | null> = {};
    for (const item of items) {
      if (item.type === "divider") continue;
      switch (item.type) {
        case "toggle":
        case "checkbox":
          values[item.key] = false;
          break;
        case "checklist":
          values[item.key] = [];
          break;
        case "upload":
          values[item.key] = null;
          break;
        case "dropdown":
          values[item.key] = (item.items && item.items[0]) || "";
          break;
        default:
          values[item.key] = "";
          break;
      }
    }
    return values;
  };

  const buildFormStructureFromState = (steps: WorkflowStep[]) => {
    const flatItems = steps.flatMap((s) => s.items);
    return {
      steps: steps.map((s) => ({
        id: s.id,
        heading: s.heading,
        subheading: s.subheading,
        fields: s.items.map((f) => ({
          key: f.key,
          type: f.type,
          title: f.title,
          label: f.label,
          placeholder: f.placeholder,
          description: f.description,
          required: f.required,
          colSpan: f.colSpan ?? 12,
          items: f.items,
        })),
      })),
      fields: flatItems.map((f) => ({
        key: f.key,
        type: f.type,
        title: f.title,
        label: f.label,
        placeholder: f.placeholder,
        description: f.description,
        required: f.required,
        colSpan: f.colSpan ?? 12,
        items: f.items,
      })),
      values: buildDefaultValues(flatItems),
    };
  };

  const persistFormStructure = async (steps: WorkflowStep[]) => {
    if (!formUqId) return;
    beginStructureSave();
    try {
      const form_structure = buildFormStructureFromState(steps);
      await editFeasibilityFormOrg(formUqId, { form_structure });
    } catch (err: any) {
      console.log("Error saving feasibility form structure:", err?.message);
    } finally {
      endStructureSave();
    }
  };

  const normalizeColSpan = (value: any): 12 | 6 | 4 | 3 => {
    const n = typeof value === "number" ? value : parseInt(String(value), 10);
    if (n === 12 || n === 6 || n === 4 || n === 3) return n;
    return 12;
  };

  const toPaletteType = (type: any): PaletteElementType => {
    const t = String(type || "").toLowerCase();
    // Support both the builder types and older backend example question types.
    switch (t) {
      case "text_field":
      case "text":
      case "number":
        return "text_field";
      case "notes":
      case "textarea":
        return "notes";
      case "date_picker":
      case "date":
        return "date_picker";
      case "time":
        return "time";
      case "radio":
        return "radio";
      case "toggle":
        return "toggle";
      case "checklist":
        return "checklist";
      case "dropdown":
        return "dropdown";
      case "checkbox":
        return "checkbox";
      case "upload":
        return "upload";
      case "divider":
        return "divider";
      default:
        return "text_field";
    }
  };

  const parseFormStructureToWorkflowSteps = (structure: any) => {
    if (!structure || typeof structure !== "object") return [] as WorkflowStep[];

    // Preferred shape from this builder: { steps: [{ id, heading, subheading, fields: [...] }] }
    const steps = Array.isArray(structure.steps) ? structure.steps : null;
    if (steps) {
      return steps.map((s: any) => {
        const stepId = String(s?.id || s?.step_id || uid());
        const fields = Array.isArray(s?.fields) ? s.fields : Array.isArray(s?.items) ? s.items : [];
        const items: BuiltItem[] = fields.map((f: any) => {
          const id = uid();
          const type = toPaletteType(f?.type);
          const key = String(f?.key || f?.id || `${type}_${id}`);
          return {
            id,
            key,
            type,
            title: String(f?.title || f?.label || "Field"),
            label: String(f?.label || f?.title || ""),
            placeholder: String(f?.placeholder || ""),
            description: String(f?.description || ""),
            required: Boolean(f?.required),
            colSpan: normalizeColSpan(f?.colSpan ?? f?.col_span),
            items: Array.isArray(f?.items) ? f.items : Array.isArray(f?.options) ? f.options : undefined,
          } as BuiltItem;
        });

        return {
          id: stepId,
          heading: String(s?.heading || s?.title || "Container Heading"),
          subheading: String(s?.subheading || "Container SubHeading"),
          items,
        } as WorkflowStep;
      });
    }

    // Older example shape: { workflow: [{ step_id, title, questions: [...] }] }
    const workflow = Array.isArray(structure.workflow) ? structure.workflow : null;
    if (workflow) {
      return workflow.map((s: any) => {
        const stepId = String(s?.step_id || s?.id || uid());
        const questions = Array.isArray(s?.questions) ? s.questions : [];
        const items: BuiltItem[] = questions.map((q: any) => {
          const id = uid();
          const type = toPaletteType(q?.type);
          const key = String(q?.id || `${type}_${id}`);
          return {
            id,
            key,
            type,
            title: String(q?.title || q?.label || q?.id || "Field"),
            label: String(q?.label || q?.title || q?.id || ""),
            placeholder: String(q?.placeholder || ""),
            description: String(q?.description || ""),
            required: Boolean(q?.required),
            colSpan: normalizeColSpan(q?.col_span ?? q?.colSpan),
            items: Array.isArray(q?.options) ? q.options : undefined,
          } as BuiltItem;
        });

        return {
          id: stepId,
          heading: String(s?.title || s?.heading || "Container Heading"),
          subheading: String(s?.subheading || "Container SubHeading"),
          items,
        } as WorkflowStep;
      });
    }

    return [] as WorkflowStep[];
  };

  // Form title (shown above all workflow steps)
  const [formTitle, setFormTitle] = useState("Create Feasibility Form");

  const palette = useMemo<{
    text: PaletteElement[];
    date: PaletteElement[];
    other: PaletteElement[];
  }>(
    () => ({
      text: [
        { type: "text_field", title: "Text Field", icon: <EditOutlined /> },
        { type: "notes", title: "Notes", icon: <FileTextOutlined /> },
      ],
      date: [
        { type: "date_picker", title: "Date Picker", icon: <CalendarOutlined /> },
        { type: "time", title: "Time", icon: <ClockCircleOutlined /> },
      ],
      other: [
        { type: "radio", title: "Radio", icon: <CheckCircleOutlined /> },
        { type: "toggle", title: "Toggle", icon: <SwapOutlined /> },
        { type: "checklist", title: "Checklist", icon: <UnorderedListOutlined /> },
        { type: "dropdown", title: "Dropdown", icon: <DownSquareOutlined /> },
        { type: "checkbox", title: "Checkbox", icon: <CheckSquareOutlined /> },
        { type: "upload", title: "Upload", icon: <CloudUploadOutlined /> },
        { type: "divider", title: "Divider", icon: <MinusOutlined /> },
      ],
    }),
    []
  );

  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const allBuiltItems = useMemo(
    () => workflowSteps.flatMap((s) => s.items),
    [workflowSteps]
  );

  const selectedStep = useMemo(
    () => workflowSteps.find((s) => s.id === selectedStepId) || null,
    [workflowSteps, selectedStepId]
  );

  const selectedItem = useMemo(() => {
    if (!selectedFieldId) return null;
    for (const step of workflowSteps) {
      const found = step.items.find((x) => x.id === selectedFieldId);
      if (found) return found;
    }
    return null;
  }, [selectedFieldId, workflowSteps]);

  const [draftLabel, setDraftLabel] = useState("");
  const [draftKey, setDraftKey] = useState("");
  const [didSelectAvailableField, setDidSelectAvailableField] = useState(false);
  const [draftPlaceholder, setDraftPlaceholder] = useState("");
  const [draftRequired, setDraftRequired] = useState(false);
  const [draftColSpan, setDraftColSpan] = useState<12 | 6 | 4 | 3>(12);
  const [draftItems, setDraftItems] = useState<string[]>([]);
  const [draftNewItemName, setDraftNewItemName] = useState("");
  const [inlineEditingItemIndex, setInlineEditingItemIndex] = useState<number | null>(null);
  const [inlineEditingItemValue, setInlineEditingItemValue] = useState("");
  const [isSavingInlineListItem, setIsSavingInlineListItem] = useState(false);

  const [draftContainerHeading, setDraftContainerHeading] = useState("");
  const [draftContainerSubheading, setDraftContainerSubheading] = useState("");

  const colSpanClass = (span?: 12 | 6 | 4 | 3) => {
    switch (span ?? 12) {
      case 3:
        return "col-span-12 sm:col-span-3";
      case 4:
        return "col-span-12 sm:col-span-4";
      case 6:
        return "col-span-12 sm:col-span-6";
      case 12:
      default:
        return "col-span-12";
    }
  };

  const [isRegisterFieldModalOpen, setIsRegisterFieldModalOpen] = useState(false);
  const [registerFieldLabel, setRegisterFieldLabel] = useState("");
  const [registerFieldKey, setRegisterFieldKey] = useState("");
  const [registerFieldError, setRegisterFieldError] = useState<string | null>(null);

  const [availableFieldsByType, setAvailableFieldsByType] = useState<
    Partial<Record<PaletteElementType, SearchableDropdownFieldOption[]>>
  >(() => ({
    text_field: [
      { label: "Site Name", key: "site_name" },
      { label: "Principal Investigator", key: "principal_investigator_name" },
    ],
    notes: [
      { label: "Description", key: "description" },
      { label: "Comments", key: "comments" },
    ],
    date_picker: [
      { label: "Start Date", key: "start_date" },
      { label: "End Date", key: "end_date" },
    ],
    time: [
      { label: "Start Time", key: "start_time" },
      { label: "End Time", key: "end_time" },
    ],
    radio: [
      {
        label: "Study Type",
        key: "study_type",
        options: ["Observational", "Experimental", "Survey"],
      },
    ],
    checklist: [
      {
        label: "Data Collection Methods",
        key: "data_collection_methods",
        options: [
          "Interviews",
          "Surveys",
          "Field Observations",
          "Laboratory Analysis",
        ],
      },
    ],
    dropdown: [
      {
        label: "Funding Source",
        key: "funding_source",
        options: ["Government", "Private", "University", "Non-Profit"],
      },
    ],
    upload: [
      { label: "Upload Protocol Document", key: "protocol_document" },
      { label: "Upload Consent Form", key: "consent_form" },
    ],
    checkbox: [{ label: "HIPAA Compliant", key: "hipaa_compliant" }],
    toggle: [{ label: "Requires Follow-up", key: "requires_follow_up" }],
  }));

  useEffect(() => {
    if (!selectedItem) {
      setDraftLabel("");
      setDraftKey("");
      setDidSelectAvailableField(false);
      setDraftPlaceholder("");
      setDraftRequired(false);
      setDraftColSpan(12);
      setDraftItems([]);
      setDraftNewItemName("");
      setInlineEditingItemIndex(null);
      setInlineEditingItemValue("");
      setIsSavingInlineListItem(false);
      return;
    }

    setDraftLabel(selectedItem.label);
    setDraftKey(selectedItem.key);
    setDidSelectAvailableField(false);
    setDraftPlaceholder(selectedItem.placeholder);
    setDraftRequired(selectedItem.required);
    setDraftColSpan(selectedItem.colSpan ?? 12);
    setDraftItems(selectedItem.items || []);
    setDraftNewItemName("");
    setInlineEditingItemIndex(null);
    setInlineEditingItemValue("");
    setIsSavingInlineListItem(false);
  }, [selectedItem]);

  useEffect(() => {
    if (!selectedStep || selectedItem) {
      setDraftContainerHeading("");
      setDraftContainerSubheading("");
      return;
    }

    setDraftContainerHeading(selectedStep.heading);
    setDraftContainerSubheading(selectedStep.subheading);
  }, [selectedItem, selectedStep]);

  const previewSteps = useMemo(() => {
    return workflowSteps.map((step) => {
      const stepIsSelected = selectedStep && !selectedItem && step.id === selectedStep.id;
      const nextHeading = stepIsSelected ? draftContainerHeading : step.heading;
      const nextSubheading = stepIsSelected ? draftContainerSubheading : step.subheading;

      const nextItems = step.items.map((x) => {
        if (!selectedItem || x.id !== selectedItem.id) return x;
        return {
          ...x,
          label: draftLabel,
          key: draftKey,
          colSpan: draftColSpan,
          placeholder:
            selectedItem.type === "text_field" ||
              selectedItem.type === "notes" ||
              selectedItem.type === "checkbox"
              ? draftPlaceholder
              : x.placeholder,
          required: draftRequired,
          items:
            selectedItem.type === "radio" ||
              selectedItem.type === "checklist" ||
              selectedItem.type === "dropdown"
              ? draftItems
              : x.items,
        };
      });

      return {
        ...step,
        heading: nextHeading,
        subheading: nextSubheading,
        items: nextItems,
      };
    });
  }, [
    workflowSteps,
    selectedItem,
    selectedStep,
    draftContainerHeading,
    draftContainerSubheading,
    draftLabel,
    draftKey,
    draftPlaceholder,
    draftRequired,
    draftColSpan,
    draftItems,
  ]);

  const usedKeys = useMemo(() => {
    const used = new Set<string>();
    for (const item of allBuiltItems) {
      if (selectedItem && item.id === selectedItem.id) continue;
      used.add(item.key);
    }
    return used;
  }, [allBuiltItems, selectedItem]);

  const fieldOptionsForSelectedType = useMemo(() => {
    if (!selectedItem) return [] as SearchableDropdownFieldOption[];
    const all = (availableFieldsByType[selectedItem.type] || []) as SearchableDropdownFieldOption[];
    return all.filter((o) => !usedKeys.has(o.key) || o.key === selectedItem.key);
  }, [availableFieldsByType, selectedItem, usedKeys]);

  const selectedFieldOption = useMemo(() => {
    if (!selectedItem) return null;
    const key = draftKey || selectedItem.key;
    const found = fieldOptionsForSelectedType.find((o) => o.key === key) || null;
    if (!key) return found;

    // If the user selected an option from the Available Fields dropdown,
    // keep that option as the dropdown value even if they later edit Field Label.
    // (Editing the label should update the built field, not mutate the available-field option.)
    if (didSelectAvailableField && found) return found;

    return {
      ...(found || { label: draftLabel || "", key }),
      key,
      label: draftLabel || found?.label || "",
    };
  }, [didSelectAvailableField, draftKey, draftLabel, fieldOptionsForSelectedType, selectedItem]);

  const onRegisterNewField = (payload: { label: string; key: string }) => {
    if (!selectedItem) return;
    const label = payload.label;
    const baseKey =
      toFieldKey(payload.key) || toFieldKey(label) || `${selectedItem.type}_field`;

    const existing = new Set(
      ((availableFieldsByType[selectedItem.type] || []) as SearchableDropdownFieldOption[]).map(
        (x) => x.key
      )
    );
    usedKeys.forEach((k) => existing.add(k));

    let nextKey = baseKey;
    let i = 2;
    while (existing.has(nextKey)) {
      nextKey = `${baseKey}_${i}`;
      i += 1;
    }

    const next: SearchableDropdownFieldOption = { label, key: nextKey };
    setAvailableFieldsByType((prev) => {
      const current = (prev[selectedItem.type] || []) as SearchableDropdownFieldOption[];
      return {
        ...prev,
        [selectedItem.type]: [...current, next],
      };
    });

    setDraftLabel(label);
    setDraftKey(nextKey);
    setDidSelectAvailableField(true);
    if (
      selectedItem.type === "radio" ||
      selectedItem.type === "checklist" ||
      selectedItem.type === "dropdown"
    ) {
      setDraftItems([]);
      setDraftNewItemName("");
      setInlineEditingItemIndex(null);
      setInlineEditingItemValue("");
    }
  };

  const openRegisterFieldModal = (query: string) => {
    if (!selectedItem) return;
    setRegisterFieldLabel(query);
    setRegisterFieldKey(toFieldKey(query));
    setRegisterFieldError(null);
    setIsRegisterFieldModalOpen(true);
  };

  const closeRegisterFieldModal = () => {
    setIsRegisterFieldModalOpen(false);
    setRegisterFieldError(null);
  };

  const registerFieldExistingKeys = useMemo(() => {
    if (!selectedItem) return new Set<string>();
    const existing = new Set(
      ((availableFieldsByType[selectedItem.type] || []) as SearchableDropdownFieldOption[]).map(
        (x) => x.key
      )
    );
    usedKeys.forEach((k) => existing.add(k));
    // allow the currently-selected field key
    existing.delete(selectedItem.key);
    return existing;
  }, [availableFieldsByType, selectedItem, usedKeys]);

  const canRegisterField = useMemo(() => {
    if (!selectedItem) return false;
    const label = registerFieldLabel.trim();
    const key = toFieldKey(registerFieldKey);
    if (!label || !key) return false;
    if (registerFieldExistingKeys.has(key)) return false;
    return true;
  }, [registerFieldExistingKeys, registerFieldKey, registerFieldLabel, selectedItem]);
  const [activeDrag, setActiveDrag] = useState<
    | { from: "palette"; itemType: PaletteElementType; title: string }
    | { from: "built"; id: string; title: string }
    | { from: "step"; id: string; title: string }
    | null
  >(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  const insertFromPalette = (opts: {
    itemType: PaletteElementType;
    title: string;
    overId: string;
    stepId: string;
  }) => {
    const defaults = (() => {
      switch (opts.itemType) {
        case "text_field":
          return {
            label: opts.title,
            placeholder: `Placeholder for ${opts.title}`,
            description: "",
          };
        case "notes":
          return {
            label: "Notes",
            placeholder: "Please write your notes here.",
            description: "",
          };
        case "date_picker":
          return {
            label: "Date",
            placeholder: "MM/DD/YYYY",
            description: "",
          };
        case "time":
          return {
            label: "Time",
            placeholder: "hh:mm aa",
            description: "",
          };
        case "radio":
          return {
            label: "Radio",
            placeholder: "",
            description: "",
            items: ["Button 1", "Button 2"],
          };
        case "toggle":
          return {
            label: "Toggle",
            placeholder: "",
            description: "",
          };
        case "checklist":
          return {
            label: "Checklist",
            placeholder: "",
            description: "",
            items: ["Check 1", "Check 2"],
          };
        case "dropdown":
          return {
            label: "Dropdown",
            placeholder: "",
            description: "",
            items: ["Option 1", "Option 2"],
          };
        case "checkbox":
          return {
            label: "Checkbox",
            placeholder: "Placeholder Text",
            description: "",
          };
        case "upload":
          return {
            label: "File Upload",
            placeholder: "",
            description: "",
          };
        case "divider":
          return {
            label: "Divider",
            placeholder: "",
            description: "",
          };
        default:
          return { label: opts.title, placeholder: "", description: "" };
      }
    })();

    const id = uid();
    const key = `${opts.itemType}_${id}`;

    const next: BuiltItem = {
      id,
      key,
      type: opts.itemType,
      title: opts.title,

      label: defaults.label,
      placeholder: defaults.placeholder,
      description: defaults.description,
      required: false,
      colSpan: 12,

      items: (defaults as any).items,
    };

    setWorkflowSteps((prev) => {
      const hasStep = prev.some((s) => s.id === opts.stepId);
      const seeded = hasStep
        ? prev
        : [
          ...prev,
          {
            id: opts.stepId,
            heading: "Container Heading",
            subheading: "Container SubHeading",
            items: [],
          },
        ];

      return seeded.map((step) => {
        if (step.id !== opts.stepId) return step;

        if (
          opts.overId === `built-form-dropzone:${opts.stepId}` ||
          step.items.length === 0
        ) {
          return { ...step, items: [...step.items, next] };
        }

        const overIndex = step.items.findIndex((x) => x.id === opts.overId);
        if (overIndex < 0) return { ...step, items: [...step.items, next] };

        const copy = [...step.items];
        copy.splice(overIndex, 0, next);
        return { ...step, items: copy };
      });
    });

    setSelectedStepId(opts.stepId);
    setSelectedFieldId(next.id);
  };

  const deleteBuiltItem = (id: string) => {
    setWorkflowSteps((prev) =>
      prev.map((s) => ({ ...s, items: s.items.filter((x) => x.id !== id) }))
    );
    setSelectedFieldId((prev) => (prev === id ? null : prev));
  };

  const deleteWorkflowStep = (stepId: string) => {
    const step = workflowSteps.find((s) => s.id === stepId) || null;
    const removedFieldIds = new Set(step ? step.items.map((x) => x.id) : []);

    setWorkflowSteps((prev) => prev.filter((s) => s.id !== stepId));
    setSelectedStepId((prev) => (prev === stepId ? null : prev));
    setSelectedFieldId((prev) => (prev && removedFieldIds.has(prev) ? null : prev));
  };

  const onUpdateSelected = async () => {
    if (!selectedItem) return;

    const nextSteps = workflowSteps.map((step) => ({
      ...step,
      items: step.items.map((x) =>
        x.id === selectedItem.id
          ? {
            ...x,
            label: draftLabel,
            key: draftKey,
            placeholder:
              selectedItem.type === "text_field" ||
                selectedItem.type === "notes" ||
                selectedItem.type === "checkbox"
                ? draftPlaceholder
                : x.placeholder,
            required: draftRequired,
            colSpan: selectedItem.type === "divider" ? 12 : draftColSpan,
            items:
              selectedItem.type === "radio" ||
                selectedItem.type === "checklist" ||
                selectedItem.type === "dropdown"
                ? draftItems
                : x.items,
          }
          : x
      ),
    }));

    // Save immediately on explicit user action.
    skipNextAutosaveRef.current = true;
    setWorkflowSteps(nextSteps);

    setIsUpdatingFieldProps(true);
    try {
      await persistFormStructure(nextSteps);
    } finally {
      setIsUpdatingFieldProps(false);
    }
  };

  const onUpdateSelectedContainer = async () => {
    if (!selectedStep || selectedItem) return;

    const nextSteps = workflowSteps.map((s) =>
      s.id === selectedStep.id
        ? {
          ...s,
          heading: draftContainerHeading,
          subheading: draftContainerSubheading,
        }
        : s
    );

    // Save immediately on explicit user action.
    skipNextAutosaveRef.current = true;
    setWorkflowSteps(nextSteps);

    setIsUpdatingContainerProps(true);
    try {
      await persistFormStructure(nextSteps);
    } finally {
      setIsUpdatingContainerProps(false);
    }
  };

  const onAddOrUpdateListItem = () => {
    if (
      !selectedItem ||
      (selectedItem.type !== "radio" &&
        selectedItem.type !== "checklist" &&
        selectedItem.type !== "dropdown")
    )
      return;
    const name = draftNewItemName.trim();
    if (!name) return;

    setDraftItems((prev) => [...prev, name]);
    setDraftNewItemName("");
  };

  const onStartInlineEditListItem = (index: number) => {
    if (
      !selectedItem ||
      (selectedItem.type !== "radio" &&
        selectedItem.type !== "checklist" &&
        selectedItem.type !== "dropdown")
    )
      return;
    setInlineEditingItemIndex(index);
    setInlineEditingItemValue(draftItems[index] || "");
  };

  const onCancelInlineEditListItem = () => {
    setInlineEditingItemIndex(null);
    setInlineEditingItemValue("");
    setIsSavingInlineListItem(false);
  };

  const onSaveInlineEditListItem = async () => {
    if (
      !selectedItem ||
      (selectedItem.type !== "radio" &&
        selectedItem.type !== "checklist" &&
        selectedItem.type !== "dropdown")
    )
      return;
    if (inlineEditingItemIndex === null) return;
    if (isSavingInlineListItem) return;

    const next = inlineEditingItemValue.trim();
    if (!next) return;

    const editingIndex = inlineEditingItemIndex;

    setIsSavingInlineListItem(true);
    try {
      // 1) Update the draft list immediately (properties panel)
      const nextItems = draftItems.map((x, idx) => (idx === editingIndex ? next : x));
      setDraftItems(nextItems);

      // 2) Apply to the actual builder state so the field preview updates too
      const nextSteps = workflowSteps.map((step) => ({
        ...step,
        items: step.items.map((x) =>
          x.id === selectedItem.id
            ? {
              ...x,
              items: nextItems,
            }
            : x
        ),
      }));

      // Avoid the autosave effect immediately re-saving the same change.
      skipNextAutosaveRef.current = true;
      setWorkflowSteps(nextSteps);

      // 3) Persist now (so it survives reload)
      await persistFormStructure(nextSteps);

      // 4) Exit edit mode
      setInlineEditingItemIndex(null);
      setInlineEditingItemValue("");
    } finally {
      setIsSavingInlineListItem(false);
    }
  };

  const onDeleteListItem = (index: number) => {
    if (
      !selectedItem ||
      (selectedItem.type !== "radio" &&
        selectedItem.type !== "checklist" &&
        selectedItem.type !== "dropdown")
    )
      return;
    setDraftItems((prev) => prev.filter((_, idx) => idx !== index));
    setDraftNewItemName("");
    if (inlineEditingItemIndex === index) {
      onCancelInlineEditListItem();
    } else if (inlineEditingItemIndex !== null && inlineEditingItemIndex > index) {
      // keep editing the same logical row after a preceding delete
      setInlineEditingItemIndex(inlineEditingItemIndex - 1);
    }
  };

  const onCancelEdit = () => {
    setSelectedFieldId(null);
    setSelectedStepId(null);
  };

  const addWorkflowStep = () => {
    const id = uid();
    setWorkflowSteps((prev) => [
      ...prev,
      {
        id,
        heading: "Container Heading",
        subheading: "Container SubHeading",
        items: [],
      },
    ]);
    setSelectedStepId(id);
    setSelectedFieldId(null);
  };

  const resolveStepIdFromOver = (overId: string) => {
    if (overId.startsWith("built-form-dropzone:")) {
      return overId.replace("built-form-dropzone:", "");
    }
    for (const s of workflowSteps) {
      if (s.items.some((x) => x.id === overId)) return s.id;
    }
    return null;
  };

  const onDragStart = (event: DragStartEvent) => {
    const meta = event.active.data.current as any;
    if (meta?.from === "step") {
      const stepId = String(meta.stepId || "");
      const step = workflowSteps.find((s) => s.id === stepId) || null;
      setActiveDrag({
        from: "step",
        id: stepId,
        title: step?.heading ? `Step: ${step.heading}` : "Workflow Step",
      });
      return;
    }

    if (meta?.from === "palette") {
      setActiveDrag({
        from: "palette",
        itemType: meta.itemType as PaletteElementType,
        title: meta.title as string,
      });
      return;
    }

    const built = allBuiltItems.find((x) => x.id === String(event.active.id));
    if (built) {
      setActiveDrag({ from: "built", id: built.id, title: built.title });
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over) return;

    const meta = active.data.current as any;

    // Step container reorder
    if (meta?.from === "step") {
      const activeStepId = String(meta.stepId || "");
      const overId = String(over.id);

      const resolveOverStepId = (id: string): string | null => {
        if (id.startsWith("workflow-step:")) return id.replace("workflow-step:", "");
        if (id.startsWith("built-form-dropzone:"))
          return id.replace("built-form-dropzone:", "");
        const found = workflowSteps.find((s) => s.items.some((x) => x.id === id));
        return found ? found.id : null;
      };

      const toStepId = resolveOverStepId(overId);
      if (!activeStepId || !toStepId) return;

      const oldIndex = workflowSteps.findIndex((s) => s.id === activeStepId);
      const newIndex = workflowSteps.findIndex((s) => s.id === toStepId);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;

      const nextSteps = arrayMove(workflowSteps, oldIndex, newIndex);
      // Save immediately on explicit user action.
      skipNextAutosaveRef.current = true;
      setWorkflowSteps(nextSteps);
      void persistFormStructure(nextSteps);

      return;
    }

    // Palette -> Built insertion
    if (meta?.from === "palette") {
      const overId = String(over.id);
      const stepId =
        resolveStepIdFromOver(overId) ||
        selectedStepId ||
        workflowSteps[0]?.id ||
        uid();
      if (!stepId) return;

      insertFromPalette({
        itemType: meta.itemType as PaletteElementType,
        title: meta.title as string,
        // Always append to the end of the step list.
        overId: `built-form-dropzone:${stepId}`,
        stepId,
      });
      return;
    }

    // Built reorder
    if (active.id === over.id) return;
    const activeId = String(active.id);
    const overId = String(over.id);

    const fromStepId = resolveStepIdFromOver(activeId);
    const toStepId = resolveStepIdFromOver(overId);
    if (!fromStepId || !toStepId) return;

    setWorkflowSteps((prev) => {
      const next = prev.map((s) => ({ ...s, items: [...s.items] }));
      const fromStep = next.find((s) => s.id === fromStepId);
      const toStep = next.find((s) => s.id === toStepId);
      if (!fromStep || !toStep) return prev;

      if (fromStepId === toStepId) {
        const oldIndex = toStep.items.findIndex((x) => x.id === activeId);
        if (oldIndex < 0) return prev;
        const newIndex = overId.startsWith("built-form-dropzone:")
          ? toStep.items.length - 1
          : toStep.items.findIndex((x) => x.id === overId);
        if (newIndex < 0) return prev;
        toStep.items = arrayMove(toStep.items, oldIndex, newIndex);
        return next;
      }

      const oldIndex = fromStep.items.findIndex((x) => x.id === activeId);
      if (oldIndex < 0) return prev;

      const [moved] = fromStep.items.splice(oldIndex, 1);
      if (!moved) return prev;

      const insertIndex = overId.startsWith("built-form-dropzone:")
        ? toStep.items.length
        : toStep.items.findIndex((x) => x.id === overId);

      if (insertIndex < 0) {
        toStep.items.push(moved);
      } else {
        toStep.items.splice(insertIndex, 0, moved);
      }

      return next;
    });
  };


  const [loading, setLoading] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [siteSelectionDetails, setSiteSelectionDetails] = useState<any>(null);

  const fetchFeasibilityForm = async () => {
    if (!formUqId) return;
    try {
      const form = await getFeasibilityFormOrg(formUqId);
      if (form?.title) {
        // Avoid immediately saving the hydrated title back to the backend.
        skipNextTitleAutosaveRef.current = true;
        lastSavedTitleRef.current = String(form.title);
        setFormTitle(form.title);
      }
      const nextSteps = parseFormStructureToWorkflowSteps(form?.form_structure);

      // Avoid immediately saving the hydrated state back to the backend.
      skipNextAutosaveRef.current = true;
      setWorkflowSteps(nextSteps);
      setSelectedFieldId(null);
      setSelectedStepId(nextSteps[0]?.id ?? null);
      didHydrateRef.current = true;
    } catch (err: any) {
      console.log("Error fetching feasibility form:", err?.message);
    }
  };

  const fetchSiteSelectionDetails = async () => {
    try {
      const details = await getSiteSelectionDetail({
        site_selection_id: parseInt(siteSelectionId),
      });
      setSiteSelectionDetails(details);
    } catch (err: any) {
      console.log("Error fetching site selection details:", err?.message);
    }
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchSiteSelectionDetails(),
          fetchFeasibilityForm(),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setInitialLoadComplete(true);
      }
    };

    initializeData();
  }, [formUqId, siteSelectionId]);

  // Auto-save: persist form_structure when the builder changes.
  useEffect(() => {
    if (!formUqId) return;
    if (!didHydrateRef.current) return;

    if (skipNextAutosaveRef.current) {
      skipNextAutosaveRef.current = false;
      return;
    }

    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(async () => {
      try {
        await persistFormStructure(workflowSteps);
      } catch (err: any) {
        console.log("Error auto-saving feasibility form:", err?.message);
      }
    }, 500);

    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    };
  }, [formUqId, workflowSteps]);

  // Auto-save: persist title changes.
  useEffect(() => {
    if (!formUqId) return;
    if (!didHydrateRef.current) return;

    if (skipNextTitleAutosaveRef.current) {
      skipNextTitleAutosaveRef.current = false;
      return;
    }

    const nextTitle = formTitle.trim();
    if (!nextTitle) return;
    if (nextTitle === lastSavedTitleRef.current) return;

    if (titleAutosaveTimerRef.current) clearTimeout(titleAutosaveTimerRef.current);
    titleAutosaveTimerRef.current = setTimeout(async () => {
      beginTitleSave();
      try {
        await editFeasibilityFormOrg(formUqId, { title: nextTitle });
        lastSavedTitleRef.current = nextTitle;
      } catch (err: any) {
        console.log("Error auto-saving feasibility form title:", err?.message);
      } finally {
        endTitleSave();
      }
    }, 500);

    return () => {
      if (titleAutosaveTimerRef.current) clearTimeout(titleAutosaveTimerRef.current);
      titleAutosaveTimerRef.current = null;
    };
  }, [formUqId, formTitle]);

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: `${siteSelectionDetails?.trial_id || ""}`,
      to: `/site-selection/${siteSelectionId}/dashboard`,
    },
    {
      title: "Site Feasibility Forms",
      to: `/site-selection/${siteSelectionId}/dashboard/site-feasibility-forms`,
    },
    {
      title: formTitle || "Create Feasibility Form",
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <Breadcrumbs
        links={breadcrumbLinks}
      />
      <Modal
        isOpen={isRegisterFieldModalOpen}
        onClose={closeRegisterFieldModal}
        title="Register New Field"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              title="Cancel"
              variant="tertiary"
              size="default"
              onClick={closeRegisterFieldModal}
            />
            <Button
              title="Register"
              variant="secondary"
              size="default"
              disabled={!canRegisterField}
              onClick={() => {
                const label = registerFieldLabel.trim();
                const key = toFieldKey(registerFieldKey);

                if (!label) {
                  setRegisterFieldError("Field Label is required.");
                  return;
                }
                if (!key) {
                  setRegisterFieldError("Field Key is required.");
                  return;
                }
                if (registerFieldExistingKeys.has(key)) {
                  setRegisterFieldError("Field Key already exists.");
                  return;
                }

                setRegisterFieldError(null);
                onRegisterNewField({ label, key });
                closeRegisterFieldModal();
              }}
            />
          </div>
        }
      >
        <div className="p-6">
          <div className="mt-0">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Field Label
            </label>
            <input
              type="text"
              value={registerFieldLabel}
              onChange={(e) => setRegisterFieldLabel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter field label"
              autoFocus
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Field Key
            </label>
            <input
              type="text"
              value={registerFieldKey}
              onChange={(e) => {
                setRegisterFieldKey(e.target.value);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g. site_name"
            />
            <div className="mt-1 text-xs text-gray-500">
              Uses lowercase letters, numbers, and underscores.
            </div>
          </div>

          {registerFieldError ? (
            <div className="mt-3 text-sm text-red-600">{registerFieldError}</div>
          ) : null}
        </div>
      </Modal>

      <FormPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title={formTitle}
        steps={previewSteps}
      />
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        {/* Header (match create page style) */}
        <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-medium text-gray-800">{formTitle || "Create Feasibility Form"}</h2>
              {loading ? (
                <LoadingOutlined className="animate-spin text-gray-500" title="Loading" />
              ) : null}
            </div>
            <p className="text-sm text-gray-600 mt-1">
              Design questions to assess site eligibility for your trial
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <Button
              title="Cancel"
              variant="tertiary"
              size="default"
              disabled={loading || isSavingStructure || isSavingTitle || isPublishing}
              onClick={() =>
                router.push(
                  `/site-selection/${siteSelectionId}/dashboard/site-feasibility-forms`
                )
              }
            />
            <Button
              title="Preview"
              variant="primary"
              size="default"
              startIcon={<EyeOutlined />}
              disabled={loading || isPublishing}
              onClick={() => setIsPreviewOpen(true)}
            />
            <Button
              title="Publish"
              variant="secondary"
              size="default"
              startIcon={
                isPublishing ? (
                  <LoadingOutlined className="animate-spin" />
                ) : (
                  <UploadOutlined />
                )
              }
              disabled={loading || isSavingStructure || isSavingTitle || isPublishing}
              onClick={async () => {
                if (!formUqId) return;
                if (isPublishing) return;

                setIsPublishing(true);
                try {
                  await publishFeasibilityFormOrg(formUqId);
                  router.push(
                    `/site-selection/${siteSelectionId}/dashboard/site-feasibility-forms`
                  );
                } catch (err: any) {
                  console.error(err?.message || "Failed to publish feasibility form");
                } finally {
                  setIsPublishing(false);
                }
              }}
            />

            {isSavingStructure || isSavingTitle ? (
              <div className="flex items-center" title="Saving">
                <LoadingOutlined className="animate-spin text-gray-500" />
              </div>
            ) : null}
          </div>
        </div>

        {/* Responsive layout:
            - <lg: stacked
            - lg: 2 columns (elements + builder), properties below
            - 2xl+: 3 columns (elements + builder + properties)
        */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)_minmax(20rem,24rem)] gap-4">
          {/* Left: Elements */}
          <aside className="min-w-0 border border-gray-200 rounded-lg bg-white p-4">
            <SectionTitle>Elements</SectionTitle>

            <div className="mt-3 space-y-5">
              <div>
                <SectionTitle>Text Elements</SectionTitle>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {palette.text.map((item) => (
                    <PaletteDraggable key={item.type} item={item} />
                  ))}
                </div>
              </div>

              <div>
                <SectionTitle>Date Elements</SectionTitle>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {palette.date.map((item) => (
                    <PaletteDraggable key={item.type} item={item} />
                  ))}
                </div>
              </div>

              <div>
                <SectionTitle>Other Elements</SectionTitle>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {palette.other.map((item) => (
                    <PaletteDraggable key={item.type} item={item} />
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Center: Builder (match create page "Built Form" section pattern) */}
          <section className="min-w-0">
            <div className="border border-dashed border-gray-300 rounded-lg bg-white p-4 flex flex-col">
              {!initialLoadComplete ? (
                <div className="flex-1 flex items-center justify-center min-h-[520px]">
                  <Spin size="large" />
                </div>
              ) : (
                <>
                  <div>
                    <SectionTitle>Form Title</SectionTitle>
                    <div className="mt-3">
                      <FieldsetInput
                        label="Title"
                        value={formTitle}
                        onChange={setFormTitle}
                      />
                    </div>
                  </div>

                  {workflowSteps.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center min-h-[420px]">
                      <button
                        type="button"
                        className="w-full max-w-2xl rounded-lg bg-gray-100 py-16 text-primary-600 hover:bg-gray-200 transition-colors"
                        onClick={addWorkflowStep}
                      >
                        <div className="flex items-center justify-center gap-2 font-medium">
                          <PlusOutlined />
                          <span>ADD A WORKFLOW STEP</span>
                        </div>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 space-y-2">
                      <SortableContext items={workflowSteps.map((s) => `workflow-step:${s.id}`)}>
                        {workflowSteps.map((step, index) => {
                          const isSelected = step.id === selectedStepId && !selectedItem;
                          const dropzoneId = `built-form-dropzone:${step.id}`;
                          const sortableId = `workflow-step:${step.id}`;
                          return (
                            <SortableWorkflowStepContainer
                              key={step.id}
                              sortableId={sortableId}
                              stepNumber={index + 1}
                              selected={isSelected}
                              onSelect={() => {
                                setSelectedStepId(step.id);
                                setSelectedFieldId(null);
                              }}
                              onDelete={() => deleteWorkflowStep(step.id)}
                            >
                              <div className="px-4 py-1" onClick={(e) => e.stopPropagation()}>
                                <div
                                  className="text-xl font-semibold text-gray-900"
                                  onClick={() => {
                                    setSelectedStepId(step.id);
                                    setSelectedFieldId(null);
                                  }}
                                >
                                  {step.heading}
                                </div>
                                <div className="mt-1 text-sm text-gray-600">{step.subheading}</div>

                                <BuiltFormDropzone id={dropzoneId}>
                                  {step.items.length === 0 ? (
                                    <div className="mt-8 flex items-center justify-center py-12 text-gray-600">
                                      <div className="flex items-center gap-2 font-medium">
                                        <PlusOutlined />
                                        <span>Drop Field</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="mt-2 grid grid-cols-12 gap-x-4 md:gap-x-10 gap-y-4">
                                      <SortableContext items={step.items.map((x) => x.id)}>
                                        {step.items.map((item) => (
                                          <SortableBuiltItem
                                            key={item.id}
                                            item={item}
                                            className={colSpanClass(
                                              item.type === "divider" ? 12 : item.colSpan
                                            )}
                                            selected={item.id === selectedFieldId}
                                            onSelect={() => {
                                              setSelectedStepId(step.id);
                                              setSelectedFieldId(item.id);
                                            }}
                                            onDelete={() => deleteBuiltItem(item.id)}
                                          />
                                        ))}
                                      </SortableContext>
                                    </div>
                                  )}
                                </BuiltFormDropzone>
                              </div>
                            </SortableWorkflowStepContainer>
                          );
                        })}
                      </SortableContext>

                      <div className="">
                        <button
                          type="button"
                          className="w-full rounded-lg bg-gray-100 py-10 text-primary-600 hover:bg-gray-200 transition-colors"
                          onClick={addWorkflowStep}
                        >
                          <div className="flex items-center justify-center gap-2 font-medium">
                            <PlusOutlined />
                            <span>ADD A WORKFLOW STEP</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Right: Properties */}
          <aside className="min-w-0 lg:col-span-2 2xl:col-span-1 border border-gray-200 rounded-lg bg-white p-4">
            {selectedItem ? (
              <div data-properties-panel>
                <SectionTitle>Edit Field Properties</SectionTitle>

                <div className="mt-4 space-y-4">
                  {selectedItem.type === "divider" ? (
                    <div className="text-sm text-gray-600">Divider has no editable properties.</div>
                  ) : (
                    <>
                      <SearchableDropdownField
                        label="Available Fields"
                        value={selectedFieldOption}
                        options={fieldOptionsForSelectedType}
                        placeholder="Search field"
                        onChange={(opt) => {
                          if (!opt) return;
                          setDraftLabel(opt.label);
                          setDraftKey(opt.key);
                          setDidSelectAvailableField(true);
                          if (
                            selectedItem.type === "radio" ||
                            selectedItem.type === "checklist" ||
                            selectedItem.type === "dropdown"
                          ) {
                            if (opt.options) {
                              setDraftItems(opt.options);
                            }
                            setDraftNewItemName("");
                            setInlineEditingItemIndex(null);
                            setInlineEditingItemValue("");
                          }
                        }}
                        onRegisterNew={openRegisterFieldModal}
                      />

                      {didSelectAvailableField && (selectedFieldOption?.key || draftKey) ? (
                        <div className="-mt-2 text-xs text-gray-500">
                          Key: <span className="font-mono">{selectedFieldOption?.key || draftKey}</span>
                        </div>
                      ) : null}

                      <FieldsetInput
                        label="Field Label"
                        value={draftLabel}
                        onChange={setDraftLabel}
                      />
                    </>
                  )}

                  {(selectedItem.type === "text_field" ||
                    selectedItem.type === "notes" ||
                    selectedItem.type === "checkbox") && (
                      <FieldsetInput
                        label="Field Placeholder"
                        value={draftPlaceholder}
                        onChange={setDraftPlaceholder}
                      />
                    )}

                  {selectedItem.type !== "divider" ? (
                    <FieldsetSelect
                      label="Field Width"
                      value={String(draftColSpan) as "12" | "6" | "4" | "3"}
                      onChange={(next) => setDraftColSpan(Number(next) as 12 | 6 | 4 | 3)}
                      options={[
                        { label: "Full (100%)", value: "12" },
                        { label: "Half (50%)", value: "6" },
                        { label: "Third (33%)", value: "4" },
                        { label: "Quarter (25%)", value: "3" },
                      ]}
                    />
                  ) : null}

                  {selectedItem.type !== "divider" ? (
                    <label className="flex items-center gap-3 pt-1">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300"
                        checked={draftRequired}
                        onChange={(e) => setDraftRequired(e.target.checked)}
                      />
                      <span className="text-sm text-gray-800">Required</span>
                    </label>
                  ) : null}

                  {(selectedItem.type === "radio" ||
                    selectedItem.type === "checklist" ||
                    selectedItem.type === "dropdown") && (
                      <div className="pt-1">
                        <div className="text-sm font-semibold text-gray-800">
                          List Items
                        </div>

                        <div className="mt-3 space-y-3">
                          <FieldsetInput
                            label="Item Name"
                            value={draftNewItemName}
                            onChange={setDraftNewItemName}
                          />

                          <div>
                            <Button
                              title="ADD ITEM"
                              variant="tertiary"
                              size="default"
                              onClick={onAddOrUpdateListItem}
                            />
                          </div>

                          <div className="pt-2 space-y-4">
                            {draftItems.map((name, idx) => (
                              <div
                                key={`${name}-${idx}`}
                                className="flex items-center justify-between gap-3"
                              >
                                {inlineEditingItemIndex === idx ? (
                                  <div className="min-w-0 flex-1">
                                    <input
                                      className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-900 outline-none"
                                      value={inlineEditingItemValue}
                                      onChange={(e) => setInlineEditingItemValue(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          onSaveInlineEditListItem();
                                        }
                                        if (e.key === "Escape") {
                                          e.preventDefault();
                                          onCancelInlineEditListItem();
                                        }
                                      }}
                                      aria-label={`Edit item ${idx + 1}`}
                                      autoFocus
                                    />
                                  </div>
                                ) : (
                                  <div className="min-w-0 flex-1 text-sm text-gray-900">{name}</div>
                                )}
                                <div className="flex items-center gap-2">
                                  {inlineEditingItemIndex === idx ? (
                                    <>
                                      <button
                                        type="button"
                                        className="text-gray-600 hover:text-gray-900"
                                        aria-label="Cancel"
                                        title="Cancel"
                                        onClick={onCancelInlineEditListItem}
                                        disabled={isSavingInlineListItem}
                                      >
                                        <CloseCircleOutlined style={{ fontSize: 16, color: "#1890ff" }} />
                                      </button>
                                      <button
                                        type="button"
                                        className="text-gray-600 hover:text-gray-900"
                                        aria-label="Save"
                                        title="Save"
                                        onClick={onSaveInlineEditListItem}
                                        disabled={isSavingInlineListItem || !inlineEditingItemValue.trim()}
                                      >
                                        {isSavingInlineListItem ? (
                                          <Spin size="small" />
                                        ) : (
                                          <SaveOutlined style={{ fontSize: 16, color: "#22c55e" }} />
                                        )}
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      className="text-gray-600 hover:text-gray-900"
                                      aria-label="Edit"
                                      title="Edit"
                                      onClick={() => onStartInlineEditListItem(idx)}
                                    >
                                      <EditOutlined />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className={`rounded-full px-2 py-1 text-md bg-white text-red-600 hover:bg-red-50`}
                                    aria-label="Delete"
                                    title="Delete"
                                    onClick={() => onDeleteListItem(idx)}
                                  >
                                    <DeleteOutlined />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                  <div className="pt-2 flex items-center gap-3">
                    <Button
                      title="CANCEL"
                      variant="tertiary"
                      size="default"
                      onClick={onCancelEdit}
                    />
                    <Button
                      title={isUpdatingFieldProps ? "Updating..." : "UPDATE DATA"}
                      variant="primary"
                      size="default"
                      disabled={loading || isSavingStructure || isUpdatingFieldProps}
                      startIcon={
                        isUpdatingFieldProps ? <LoadingOutlined className="animate-spin" /> : undefined
                      }
                      onClick={onUpdateSelected}
                    />
                  </div>
                </div>
              </div>
            ) : selectedStep ? (
              <div data-properties-panel>
                <SectionTitle>Edit Container Properties</SectionTitle>

                <div className="mt-4 space-y-4">
                  <FieldsetInput
                    label="Container Heading"
                    value={draftContainerHeading}
                    onChange={setDraftContainerHeading}
                  />
                  <FieldsetInput
                    label="Container Sub-Heading"
                    value={draftContainerSubheading}
                    onChange={setDraftContainerSubheading}
                  />

                  <div className="pt-2 flex items-center gap-3">
                    <Button
                      title={isUpdatingContainerProps ? "Updating..." : "UPDATE DATA"}
                      variant="primary"
                      size="default"
                      disabled={loading || isSavingStructure || isUpdatingContainerProps}
                      startIcon={
                        isUpdatingContainerProps
                          ? <LoadingOutlined className="animate-spin" />
                          : undefined
                      }
                      onClick={onUpdateSelectedContainer}
                    />
                    <Button
                      title="CANCEL"
                      variant="tertiary"
                      size="default"
                      onClick={onCancelEdit}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div data-properties-panel className="mt-3 rounded-lg bg-secondary-100 border border-gray-200 p-5">
                <div className="text-gray-800">
                  <div className="text-base font-semibold">Note!</div>
                  <div className="mt-1 text-sm text-gray-600">
                    You need to select a step or a field to edit properties.
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>

        <DragOverlay>
          {activeDrag ? (
            <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-md">
              <div className="text-sm font-medium text-gray-800">
                {activeDrag.title}
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
