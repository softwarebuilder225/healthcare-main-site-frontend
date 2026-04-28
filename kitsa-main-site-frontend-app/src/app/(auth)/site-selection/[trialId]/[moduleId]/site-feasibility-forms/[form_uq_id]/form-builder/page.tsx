"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import SearchableDropdownField, {
  type SearchableDropdownFieldOption,
} from "@/components/ui/SearchableDropdownField";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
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
import TextField from "@/components/ui/TextField";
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

import {
  uid,
  type BuiltItem,
  type PaletteElement,
  type PaletteElementType,
} from "@/types/form-builder";
import {
  addFeasibilityFormQuestion,
  editFeasibilityFormOrg,
  getFeasibilityFormOrg,
  listFeasibilityFormQuestions,
  publishFeasibilityFormOrg,
  type FeasibilityFormQuestionListItem,
} from "@/app/api/site-selection";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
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
import {
  RegisterNewFieldModal,
  type RegisterNewFieldFormData,
} from "./RegisterNewFieldModal";
import QuestionBankModal from "./QuestionBankModal";

export default function SiteFeasibilityFormsBuilderPage({
  params,
}: {
  params: { trialId: string; moduleId: string };
}) {
  const router = useRouter();
  const trialId = Number(params.trialId);
  const moduleId = Number(params.moduleId);
  const formUqIdParam = (params as any).form_uq_id as
    | string
    | string[]
    | undefined;
  const formUqId = Array.isArray(formUqIdParam)
    ? formUqIdParam[0]
    : formUqIdParam;

  const didHydrateRef = useRef(false);
  const skipNextAutosaveRef = useRef(false);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextTitleAutosaveRef = useRef(false);
  const titleAutosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const lastSavedTitleRef = useRef<string>("");

  const [isUpdatingFieldProps, setIsUpdatingFieldProps] = useState(false);
  const [isUpdatingContainerProps, setIsUpdatingContainerProps] =
    useState(false);

  const [isSavingStructure, setIsSavingStructure] = useState(false);
  const savingStructureCountRef = useRef(0);
  const beginStructureSave = () => {
    savingStructureCountRef.current += 1;
    setIsSavingStructure(true);
  };
  const endStructureSave = () => {
    savingStructureCountRef.current = Math.max(
      0,
      savingStructureCountRef.current - 1
    );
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

  const [publishValidationErrors, setPublishValidationErrors] = useState<
    Array<{ stepHeading: string; fieldLabel: string; fieldType: string }>
  >([]);
  const [isPublishValidationModalOpen, setIsPublishValidationModalOpen] =
    useState(false);

  const [isQuestionBankOpen, setIsQuestionBankOpen] = useState(false);
  const [questionBankQuestions, setQuestionBankQuestions] = useState<
    FeasibilityFormQuestionListItem[]
  >([]);
  const [isLoadingQuestionBank, setIsLoadingQuestionBank] = useState(false);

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
          inputType:
            f.type === "text_field" && f.inputType === "number"
              ? "number"
              : undefined,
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
        inputType:
          f.type === "text_field" && f.inputType === "number"
            ? "number"
            : undefined,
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
      await editFeasibilityFormOrg(trialId, moduleId, formUqId, {
        form_structure,
      });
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
        return "textarea";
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

  const toTextFieldInputType = (rawType: any, raw: any): "text" | "number" => {
    const t = String(rawType || "").toLowerCase();
    if (t === "number") return "number";
    const candidate = String(
      raw?.inputType ?? raw?.input_type ?? ""
    ).toLowerCase();
    if (candidate === "number") return "number";
    return "text";
  };

  const parseFormStructureToWorkflowSteps = (structure: any) => {
    if (!structure || typeof structure !== "object")
      return [] as WorkflowStep[];

    // Preferred shape from this builder: { steps: [{ id, heading, subheading, fields: [...] }] }
    const steps = Array.isArray(structure.steps) ? structure.steps : null;
    if (steps) {
      return steps.map((s: any) => {
        const stepId = String(s?.id || s?.step_id || uid());
        const fields = Array.isArray(s?.fields)
          ? s.fields
          : Array.isArray(s?.items)
          ? s.items
          : [];
        const items: BuiltItem[] = fields.map((f: any) => {
          const id = uid();
          const type = toPaletteType(f?.type);
          const key = String(f?.key || f?.id || `${type}_${id}`);
          return {
            id,
            key,
            type,
            inputType:
              type === "text_field"
                ? toTextFieldInputType(f?.type, f)
                : undefined,
            title: String(f?.title || f?.label || "Field"),
            label: String(f?.label || f?.title || ""),
            placeholder: String(f?.placeholder || ""),
            description: String(f?.description || ""),
            required: Boolean(f?.required),
            colSpan: normalizeColSpan(f?.colSpan ?? f?.col_span),
            items: Array.isArray(f?.items)
              ? f.items
              : Array.isArray(f?.options)
              ? f.options
              : undefined,
          } as BuiltItem;
        });

        return {
          id: stepId,
          heading: String(s?.heading || s?.title || ""),
          subheading: String(s?.subheading || ""),
          items,
        } as WorkflowStep;
      });
    }

    // Older example shape: { workflow: [{ step_id, title, questions: [...] }] }
    const workflow = Array.isArray(structure.workflow)
      ? structure.workflow
      : null;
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
            inputType:
              type === "text_field"
                ? toTextFieldInputType(q?.type, q)
                : undefined,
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
          heading: String(s?.title || s?.heading || ""),
          subheading: String(s?.subheading || ""),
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
        { type: "textarea", title: "Textarea", icon: <FileTextOutlined /> },
      ],
      date: [
        {
          type: "date_picker",
          title: "Date Picker",
          icon: <CalendarOutlined />,
        },
        { type: "time", title: "Time", icon: <ClockCircleOutlined /> },
      ],
      other: [
        { type: "radio", title: "Radio", icon: <CheckCircleOutlined /> },
        { type: "toggle", title: "Toggle", icon: <SwapOutlined /> },
        {
          type: "checklist",
          title: "Checklist",
          icon: <UnorderedListOutlined />,
        },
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
  const [draftInputType, setDraftInputType] = useState<"text" | "number">(
    "text"
  );
  const [draftRequired, setDraftRequired] = useState(false);
  const [draftColSpan, setDraftColSpan] = useState<12 | 6 | 4 | 3>(12);
  const [draftItems, setDraftItems] = useState<string[]>([]);
  const [draftNewItemName, setDraftNewItemName] = useState("");
  const [inlineEditingItemIndex, setInlineEditingItemIndex] = useState<
    number | null
  >(null);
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

  const [isRegisterFieldModalOpen, setIsRegisterFieldModalOpen] =
    useState(false);
  const [registerFieldInitial, setRegisterFieldInitial] = useState<{
    fieldType: PaletteElementType;
    label: string;
    key: string;
  }>({ fieldType: "text_field", label: "", key: "" });
  const registerFieldTypeOptions = useMemo(
    () =>
      [
        { value: "text_field", label: "Text Field" },
        { value: "textarea", label: "Textarea" },
        { value: "date_picker", label: "Date Picker" },
        { value: "time", label: "Time" },
        { value: "radio", label: "Radio" },
        { value: "toggle", label: "Toggle" },
        { value: "checklist", label: "Checklist" },
        { value: "dropdown", label: "Dropdown" },
        { value: "checkbox", label: "Checkbox" },
        { value: "upload", label: "Upload" },
      ] as Array<{ value: PaletteElementType; label: string }>,
    []
  );

  const normalizeTagList = (raw: string[]) => {
    const normalized = raw.map((x) => String(x ?? "").trim()).filter(Boolean);
    return Array.from(new Set(normalized));
  };

  const tryParseJsonOrString = (raw: string): any => {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed;
    }
  };

  const [availableFieldsByType, setAvailableFieldsByType] = useState<
    Partial<Record<PaletteElementType, SearchableDropdownFieldOption[]>>
  >(() => ({}));

  const [questionBankTagOptions, setQuestionBankTagOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);

  const extractQuestionOptions = (raw: any): string[] | undefined => {
    if (!raw) return undefined;
    if (Array.isArray(raw)) {
      const arr = raw.map((x) => String(x ?? "").trim()).filter(Boolean);
      return arr.length ? arr : undefined;
    }
    if (typeof raw !== "object") return undefined;

    const candidate =
      (raw as any).options ??
      (raw as any).choices ??
      (raw as any).items ??
      (raw as any).values;

    if (Array.isArray(candidate)) {
      const arr = candidate
        .map((x: any) => String(x ?? "").trim())
        .filter(Boolean);
      return arr.length ? arr : undefined;
    }

    if (typeof candidate === "string") {
      const arr = candidate
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      return arr.length ? arr : undefined;
    }

    return undefined;
  };

  const buildAvailableFieldsFromQuestions = (
    questions: FeasibilityFormQuestionListItem[]
  ): Partial<Record<PaletteElementType, SearchableDropdownFieldOption[]>> => {
    const next: Partial<
      Record<PaletteElementType, SearchableDropdownFieldOption[]>
    > = {};

    for (const q of questions) {
      const paletteType = toPaletteType((q as any).question_type);
      const key = String((q as any).id || (q as any).question_id || "").trim();
      const label = String(
        (q as any).question_text || (q as any).label || ""
      ).trim();
      if (!key || !label) continue;

      const rawQuestionType = String(
        (q as any).question_type ?? ""
      ).toLowerCase();

      const opt: SearchableDropdownFieldOption = {
        key,
        label,
        options: extractQuestionOptions((q as any).options),
        inputType:
          paletteType === "text_field" && rawQuestionType === "number"
            ? "number"
            : undefined,
      };

      const existing = (next[paletteType] ||
        []) as SearchableDropdownFieldOption[];
      if (existing.some((x) => x.key === opt.key)) continue;
      next[paletteType] = [...existing, opt];
    }

    (Object.keys(next) as PaletteElementType[]).forEach((t) => {
      next[t] = (next[t] || [])
        .slice()
        .sort((a, b) => a.label.localeCompare(b.label));
    });

    return next;
  };

  const fetchFeasibilityQuestionBank = async () => {
    try {
      const resp = await listFeasibilityFormQuestions({
        is_active: true,
        limit: 1000,
        page: 0,
        sort_by: "created_at",
        sort_dir: "asc",
      });
      const questions = (resp?.questions ||
        []) as FeasibilityFormQuestionListItem[];
      setQuestionBankQuestions(questions);
      setAvailableFieldsByType(buildAvailableFieldsFromQuestions(questions));

      const tagSet = new Set<string>();
      for (const q of questions) {
        const tags = (q as any)?.tags;
        if (Array.isArray(tags)) {
          tags.forEach((t) => {
            const trimmed = String(t ?? "").trim();
            if (trimmed) tagSet.add(trimmed);
          });
        }
      }
      setQuestionBankTagOptions(
        Array.from(tagSet)
          .sort((a, b) => a.localeCompare(b))
          .map((t) => ({ value: t, label: t }))
      );
    } catch (err: any) {
      console.log("Error fetching feasibility form questions:", err?.message);
      setQuestionBankQuestions([]);
      setAvailableFieldsByType({});
      setQuestionBankTagOptions([]);
    }
  };

  const openQuestionBank = async () => {
    if (isLoadingQuestionBank) {
      setIsQuestionBankOpen(true);
      return;
    }

    setIsQuestionBankOpen(true);
    setIsLoadingQuestionBank(true);
    try {
      await fetchFeasibilityQuestionBank();
    } finally {
      setIsLoadingQuestionBank(false);
    }
  };

  useEffect(() => {
    if (!selectedItem) {
      setDraftLabel("");
      setDraftKey("");
      setDidSelectAvailableField(false);
      setDraftPlaceholder("");
      setDraftInputType("text");
      setDraftRequired(false);
      setDraftColSpan(12);
      setDraftItems([]);
      setDraftNewItemName("");
      setInlineEditingItemIndex(null);
      setInlineEditingItemValue("");
      setIsSavingInlineListItem(false);
      return;
    }

    const normalizePlaceholder = (raw: string) => {
      const value = String(raw || "");
      if (!value) return "";
      if (value.startsWith("Placeholder for ")) return "";
      if (
        selectedItem.type === "textarea" &&
        value === "Please write your notes here."
      )
        return "";
      if (selectedItem.type === "date_picker" && value === "MM/DD/YYYY")
        return "";
      if (selectedItem.type === "time" && value === "hh:mm aa") return "";
      if (selectedItem.type === "checkbox" && value === "Placeholder Text")
        return "";
      return value;
    };

    const normalizeListItems = (raw: string[] | undefined) => {
      if (!raw) return [] as string[];
      const items = raw.map((x) => String(x ?? "").trim()).filter(Boolean);
      const isDefaultRadio =
        selectedItem.type === "radio" &&
        items.length === 2 &&
        items[0] === "Button 1" &&
        items[1] === "Button 2";
      const isDefaultChecklist =
        selectedItem.type === "checklist" &&
        items.length === 2 &&
        items[0] === "Check 1" &&
        items[1] === "Check 2";
      const isDefaultDropdown =
        selectedItem.type === "dropdown" &&
        items.length === 2 &&
        items[0] === "Option 1" &&
        items[1] === "Option 2";
      if (isDefaultRadio || isDefaultChecklist || isDefaultDropdown) return [];
      return items;
    };

    setDraftLabel(selectedItem.label);
    setDraftKey(selectedItem.key);
    setDidSelectAvailableField(false);
    setDraftPlaceholder(normalizePlaceholder(selectedItem.placeholder));
    setDraftInputType(
      selectedItem.type === "text_field"
        ? selectedItem.inputType ?? "text"
        : "text"
    );
    setDraftRequired(selectedItem.required);
    setDraftColSpan(selectedItem.colSpan ?? 12);
    setDraftItems(normalizeListItems(selectedItem.items));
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

    setDraftContainerHeading(selectedStep.heading || "Container Heading");
    setDraftContainerSubheading(
      selectedStep.subheading || "Container Sub-Heading"
    );
  }, [selectedItem, selectedStep]);

  const previewSteps = useMemo(() => {
    return workflowSteps.map((step) => {
      const stepIsSelected =
        selectedStep && !selectedItem && step.id === selectedStep.id;
      const nextHeading = stepIsSelected ? draftContainerHeading : step.heading;
      const nextSubheading = stepIsSelected
        ? draftContainerSubheading
        : step.subheading;

      const nextItems = step.items.map((x) => {
        if (!selectedItem || x.id !== selectedItem.id) return x;
        return {
          ...x,
          label: draftLabel,
          key: draftKey,
          colSpan: draftColSpan,
          inputType:
            selectedItem.type === "text_field" ? draftInputType : x.inputType,
          placeholder:
            selectedItem.type === "text_field" ||
            selectedItem.type === "textarea" ||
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
    draftInputType,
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
    const all = (availableFieldsByType[selectedItem.type] ||
      []) as SearchableDropdownFieldOption[];
    return all.filter(
      (o) => !usedKeys.has(o.key) || o.key === selectedItem.key
    );
  }, [availableFieldsByType, selectedItem, usedKeys]);

  const selectedFieldOption = useMemo(() => {
    if (!selectedItem) return null;
    const key = draftKey || selectedItem.key;
    const found =
      fieldOptionsForSelectedType.find((o) => o.key === key) || null;
    if (!key) return found;

    // If the current key matches an available field, always keep the dropdown showing
    // that option label (even if the user edits the Field Label input).
    if (found) return found;

    // Otherwise, show a custom value (not tied to the option list).
    return {
      key,
      label: draftLabel || "",
    };
  }, [draftKey, draftLabel, fieldOptionsForSelectedType, selectedItem]);

  const onRegisterNewField = async (
    payload: RegisterNewFieldFormData
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!selectedItem)
      return { ok: false, error: "No selected field context." };

    const label = payload.label.trim();
    const key = payload.key.trim();
    if (!label || !key)
      return { ok: false, error: "Field Label and Question ID are required." };

    const questionType =
      payload.inputType === "number" ? "number" : payload.fieldType;
    const paletteType =
      questionType === "number" ? "text_field" : payload.fieldType;
    const shouldSendOptions =
      questionType === "radio" ||
      questionType === "checklist" ||
      questionType === "dropdown";

    let validationRules: any = undefined;
    const validationRaw = String(payload.validationRulesRaw || "").trim();
    if (validationRaw) {
      try {
        validationRules = JSON.parse(validationRaw);
      } catch {
        return { ok: false, error: "Validation Rules must be valid JSON." };
      }
    }

    if (payload.required) {
      if (validationRules === undefined) {
        validationRules = {};
      }
      if (
        typeof validationRules !== "object" ||
        validationRules === null ||
        Array.isArray(validationRules)
      ) {
        return {
          ok: false,
          error: "Validation Rules must be a JSON object when Required is set.",
        };
      }
      validationRules = { ...(validationRules as any), required: true };
    }

    const defaultValue = tryParseJsonOrString(payload.defaultValueRaw);
    const tags = payload.tags.length
      ? normalizeTagList(payload.tags)
      : undefined;
    const category = payload.category.trim() || undefined;
    const helperText = payload.helperText.trim() || undefined;

    const normalizedOptions = (payload.options || [])
      .map((x) => String(x ?? "").trim())
      .filter(Boolean);

    try {
      await addFeasibilityFormQuestion({
        question_id: key,
        question_text: label,
        question_type: questionType,
        helper_text: helperText,
        category,
        tags,
        default_value: defaultValue,
        validation_rules: validationRules,
        options: shouldSendOptions ? { items: normalizedOptions } : undefined,
      });

      await fetchFeasibilityQuestionBank();

      // Only auto-select into the currently-edited field if the types match.
      if (selectedItem.type === paletteType) {
        setDraftLabel(label);
        setDraftKey(key);
        setDidSelectAvailableField(true);

        if (questionType === "number") {
          setDraftInputType("number");
        }

        if (shouldSendOptions) {
          setDraftItems(normalizedOptions);
          setDraftNewItemName("");
          setInlineEditingItemIndex(null);
          setInlineEditingItemValue("");
        }
      }

      return { ok: true };
    } catch (err: any) {
      return {
        ok: false,
        error: err?.message || "Failed to register new field.",
      };
    }
  };

  const openRegisterFieldModal = (query: string) => {
    if (!selectedItem) return;
    setRegisterFieldInitial({
      fieldType: selectedItem.type,
      label: query,
      key: toFieldKey(query),
    });
    setIsRegisterFieldModalOpen(true);
  };

  const closeRegisterFieldModal = () => {
    setIsRegisterFieldModalOpen(false);
  };

  const paletteTypeLabelByValue = useMemo(() => {
    const map: Partial<Record<PaletteElementType, string>> = {};
    registerFieldTypeOptions.forEach((o) => {
      map[o.value] = o.label;
    });
    map.divider = map.divider || "Divider";
    return map;
  }, [registerFieldTypeOptions]);

  const registerFieldExistingKeys = useMemo(() => {
    const existing = new Set<string>();
    (
      Object.values(availableFieldsByType) as SearchableDropdownFieldOption[][]
    ).forEach((arr) => {
      (arr || []).forEach((x) => existing.add(x.key));
    });
    usedKeys.forEach((k) => existing.add(k));
    return existing;
  }, [availableFieldsByType, usedKeys]);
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
            label: "",
            placeholder: "",
            description: "",
          };
        case "textarea":
          return {
            label: "",
            placeholder: "",
            description: "",
          };
        case "date_picker":
          return {
            label: "",
            placeholder: "",
            description: "",
          };
        case "time":
          return {
            label: "",
            placeholder: "",
            description: "",
          };
        case "radio":
          return {
            label: "",
            placeholder: "",
            description: "",
            items: [],
          };
        case "toggle":
          return {
            label: "",
            placeholder: "",
            description: "",
          };
        case "checklist":
          return {
            label: "",
            placeholder: "",
            description: "",
            items: [],
          };
        case "dropdown":
          return {
            label: "",
            placeholder: "",
            description: "",
            items: [],
          };
        case "checkbox":
          return {
            label: "",
            placeholder: "",
            description: "",
          };
        case "upload":
          return {
            label: "",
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
          return { label: "", placeholder: "", description: "" };
      }
    })();

    const id = uid();
    const key = `${opts.itemType}_${id}`;

    const next: BuiltItem = {
      id,
      key,
      type: opts.itemType,
      title: opts.title,

      inputType: opts.itemType === "text_field" ? "text" : undefined,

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
              heading: "",
              subheading: "",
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
    setSelectedFieldId((prev) =>
      prev && removedFieldIds.has(prev) ? null : prev
    );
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
              inputType:
                selectedItem.type === "text_field"
                  ? draftInputType
                  : x.inputType,
              placeholder:
                selectedItem.type === "text_field" ||
                selectedItem.type === "textarea" ||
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
      const nextItems = draftItems.map((x, idx) =>
        idx === editingIndex ? next : x
      );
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
    } else if (
      inlineEditingItemIndex !== null &&
      inlineEditingItemIndex > index
    ) {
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
    const nextSteps: WorkflowStep[] = [
      ...workflowSteps,
      {
        id,
        heading: "Container Heading",
        subheading: "Container Sub-Heading",
        items: [],
      },
    ];

    // Save immediately so the default container texts persist.
    // Avoid the autosave effect immediately re-saving the same change.
    skipNextAutosaveRef.current = true;
    setWorkflowSteps(nextSteps);
    setSelectedStepId(id);
    setSelectedFieldId(null);

    void persistFormStructure(nextSteps);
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
        if (id.startsWith("workflow-step:"))
          return id.replace("workflow-step:", "");
        if (id.startsWith("built-form-dropzone:"))
          return id.replace("built-form-dropzone:", "");
        const found = workflowSteps.find((s) =>
          s.items.some((x) => x.id === id)
        );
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
  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { id?: number }) | null
  >(null);

  const fetchFeasibilityForm = async () => {
    if (!formUqId) return;
    try {
      const form = await getFeasibilityFormOrg(trialId, moduleId, formUqId);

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

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(trialId);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial detail");
    }
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchTrialDetail(),
          fetchFeasibilityForm(),
          fetchFeasibilityQuestionBank(),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setInitialLoadComplete(true);
      }
    };

    initializeData();
  }, [formUqId, trialId]);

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

    if (titleAutosaveTimerRef.current)
      clearTimeout(titleAutosaveTimerRef.current);
    titleAutosaveTimerRef.current = setTimeout(async () => {
      beginTitleSave();
      try {
        await editFeasibilityFormOrg(trialId, moduleId, formUqId, {
          title: nextTitle,
        });
        lastSavedTitleRef.current = nextTitle;
      } catch (err: any) {
        console.log("Error auto-saving feasibility form title:", err?.message);
      } finally {
        endTitleSave();
      }
    }, 500);

    return () => {
      if (titleAutosaveTimerRef.current)
        clearTimeout(titleAutosaveTimerRef.current);
      titleAutosaveTimerRef.current = null;
    };
  }, [formUqId, formTitle]);

  const validateAndPublish = async () => {
    if (!formUqId || isPublishing) return;

    const errors: Array<{
      stepHeading: string;
      fieldLabel: string;
      fieldType: string;
    }> = [];

    for (const step of workflowSteps) {
      for (const item of step.items) {
        if (item.type === "divider") continue;
        const opts = (availableFieldsByType[item.type] ??
          []) as SearchableDropdownFieldOption[];
        const isValid = opts.some((o) => o.key === item.key);
        if (!isValid) {
          errors.push({
            stepHeading: step.heading || "Untitled Step",
            fieldLabel: item.label || item.key || "(unlabelled field)",
            fieldType: paletteTypeLabelByValue[item.type] || item.type,
          });
        }
      }
    }

    if (errors.length > 0) {
      setPublishValidationErrors(errors);
      setIsPublishValidationModalOpen(true);
      return;
    }

    setIsPublishing(true);
    try {
      await publishFeasibilityFormOrg(trialId, moduleId, formUqId);
      router.push(
        `/site-selection/${trialId}/${moduleId}/site-feasibility-forms`
      );
    } catch (err: any) {
      console.error(err?.message || "Failed to publish feasibility form");
    } finally {
      setIsPublishing(false);
    }
  };

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title:
        trialDetails?.trial_id ||
        trialDetails?.trial_display_id ||
        `${trialId}` ||
        "...",
      to: `/site-selection/${trialId}/${moduleId}/dashboard`,
    },
    {
      title: "Site Feasibility Forms",
      to: `/site-selection/${trialId}/${moduleId}/site-feasibility-forms`,
    },
    {
      title: formTitle || "Create Feasibility Form",
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader label="Site Selection" title={formTitle || "Form Builder"} />
      <QuestionBankModal
        isOpen={isQuestionBankOpen}
        onClose={() => setIsQuestionBankOpen(false)}
        questions={questionBankQuestions}
        loading={isLoadingQuestionBank}
      />
      <RegisterNewFieldModal
        isOpen={isRegisterFieldModalOpen}
        onClose={closeRegisterFieldModal}
        initial={registerFieldInitial}
        fieldTypeOptions={registerFieldTypeOptions}
        baseTagOptions={questionBankTagOptions}
        existingKeys={registerFieldExistingKeys}
        normalizeKey={toFieldKey}
        onRegister={onRegisterNewField}
      />

      <FormPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title={formTitle}
        steps={previewSteps}
      />
      <FormPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title={formTitle}
        steps={previewSteps}
      />
      {isPublishValidationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-card shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-border px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Cannot Publish — Unlinked Fields
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  The following fields are not linked to a question bank entry.
                  Please select an{" "}
                  <span className="font-medium text-foreground">
                    Available Field
                  </span>{" "}
                  for each one in the properties panel, then try publishing
                  again.
                </p>
              </div>
              <button
                type="button"
                className="mt-0.5 shrink-0 text-muted-foreground hover:text-muted-foreground"
                onClick={() => setIsPublishValidationModalOpen(false)}
              >
                <CloseCircleOutlined style={{ fontSize: 18 }} />
              </button>
            </div>

            <ul className="max-h-72 overflow-y-auto divide-y divide-border px-6 py-2">
              {publishValidationErrors.map((err, i) => (
                <li key={i} className="py-3">
                  <div className="text-sm font-medium text-foreground">
                    {err.fieldLabel}
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {err.stepHeading}&nbsp;&middot;&nbsp;{err.fieldType}
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex justify-end border-t border-border px-6 py-4">
              <Button
                title="Got it"
                variant="primary"
                size="default"
                onClick={() => setIsPublishValidationModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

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
              <h2 className="text-lg font-medium text-foreground">
                {formTitle || "Create Feasibility Form"}
              </h2>
              {loading ? (
                <LoadingOutlined
                  className="animate-spin text-muted-foreground"
                  title="Loading"
                />
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Design questions to assess site eligibility for your trial
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <Button
              title="Cancel"
              variant="tertiary"
              size="default"
              disabled={
                loading || isSavingStructure || isSavingTitle || isPublishing
              }
              onClick={() =>
                router.push(
                  `/site-selection/${trialId}/${moduleId}/site-feasibility-forms`
                )
              }
            />
            <Button
              title="Question Bank"
              variant="primary"
              size="default"
              disabled={
                loading || isSavingStructure || isSavingTitle || isPublishing
              }
              onClick={openQuestionBank}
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
              startIcon={<UploadOutlined />}
              disabled={
                loading || isSavingStructure || isSavingTitle || isPublishing
              }
              onClick={validateAndPublish}
            />
          </div>
        </div>

        {/* Responsive layout:
            - <lg: stacked
            - lg: 2 columns (elements + builder), properties below
            - 2xl+: 3 columns (elements + builder + properties)
        */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)_minmax(20rem,24rem)] gap-4">
          {/* Left: Elements */}
          <aside className="min-w-0 border border-border rounded-lg bg-card p-4">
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
            <div className="border border-dashed border-border rounded-lg bg-card p-4 flex flex-col">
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
                        className="w-full max-w-2xl rounded-lg bg-muted py-16 text-primary hover:bg-muted transition-colors"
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
                      <SortableContext
                        items={workflowSteps.map(
                          (s) => `workflow-step:${s.id}`
                        )}
                      >
                        {workflowSteps.map((step, index) => {
                          const isSelected =
                            step.id === selectedStepId && !selectedItem;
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
                              <div
                                className="px-4 py-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div
                                  className="text-xl font-semibold text-foreground"
                                  onClick={() => {
                                    setSelectedStepId(step.id);
                                    setSelectedFieldId(null);
                                  }}
                                >
                                  {step.heading}
                                </div>
                                <div className="mt-1 text-sm text-muted-foreground">
                                  {step.subheading}
                                </div>

                                <BuiltFormDropzone id={dropzoneId}>
                                  {step.items.length === 0 ? (
                                    <div className="mt-8 flex items-center justify-center py-12 text-muted-foreground">
                                      <div className="flex items-center gap-2 font-medium">
                                        <PlusOutlined />
                                        <span>Drop Field</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="mt-2 grid grid-cols-12 gap-x-4 md:gap-x-10 gap-y-4">
                                      <SortableContext
                                        items={step.items.map((x) => x.id)}
                                      >
                                        {step.items.map((item) => (
                                          <SortableBuiltItem
                                            key={item.id}
                                            item={item}
                                            className={colSpanClass(
                                              item.type === "divider"
                                                ? 12
                                                : item.colSpan
                                            )}
                                            selected={
                                              item.id === selectedFieldId
                                            }
                                            onSelect={() => {
                                              setSelectedStepId(step.id);
                                              setSelectedFieldId(item.id);
                                            }}
                                            onDelete={() =>
                                              deleteBuiltItem(item.id)
                                            }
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
                          className="w-full rounded-lg bg-muted py-10 text-primary hover:bg-muted transition-colors"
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
          <aside className="min-w-0 lg:col-span-2 2xl:col-span-1 border border-border rounded-lg bg-card p-4">
            {selectedItem ? (
              <div data-properties-panel>
                <SectionTitle>Edit Field Properties</SectionTitle>

                <div className="mt-4 space-y-4">
                  {selectedItem.type === "divider" ? (
                    <div className="text-sm text-muted-foreground">
                      Divider has no editable properties.
                    </div>
                  ) : (
                    <>
                      <div className="-mt-1 text-xs text-muted-foreground">
                        Field Type:{" "}
                        {paletteTypeLabelByValue[selectedItem.type] ||
                          selectedItem.type}
                      </div>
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
                          if (selectedItem.type === "text_field") {
                            setDraftInputType(opt.inputType ?? "text");
                          }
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

                      {didSelectAvailableField &&
                      (selectedFieldOption?.key || draftKey) ? (
                        <div className="-mt-2 text-xs text-muted-foreground">
                          Key:{" "}
                          <span className="font-mono">
                            {selectedFieldOption?.key || draftKey}
                          </span>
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
                    selectedItem.type === "textarea" ||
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
                      onChange={(next) =>
                        setDraftColSpan(Number(next) as 12 | 6 | 4 | 3)
                      }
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
                        className="h-4 w-4 rounded border-border"
                        checked={draftRequired}
                        onChange={(e) => setDraftRequired(e.target.checked)}
                      />
                      <span className="text-sm text-foreground">Required</span>
                    </label>
                  ) : null}

                  {(selectedItem.type === "radio" ||
                    selectedItem.type === "checklist" ||
                    selectedItem.type === "dropdown") && (
                    <div className="pt-1">
                      <div className="text-sm font-semibold text-foreground">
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
                                  <TextField
                                    fullWidth
                                    variant="outlined"
                                    className="px-4"
                                    value={inlineEditingItemValue}
                                    onChange={(e) =>
                                      setInlineEditingItemValue(e.target.value)
                                    }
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
                                <div className="min-w-0 flex-1 text-sm text-foreground">
                                  {name}
                                </div>
                              )}
                              <div className="flex items-center gap-2">
                                {inlineEditingItemIndex === idx ? (
                                  <>
                                    <button
                                      type="button"
                                      className="text-muted-foreground hover:text-foreground"
                                      aria-label="Cancel"
                                      title="Cancel"
                                      onClick={onCancelInlineEditListItem}
                                      disabled={isSavingInlineListItem}
                                    >
                                      <CloseCircleOutlined
                                        style={{
                                          fontSize: 16,
                                          color: "#1890ff",
                                        }}
                                      />
                                    </button>
                                    <button
                                      type="button"
                                      className="text-muted-foreground hover:text-foreground"
                                      aria-label="Save"
                                      title="Save"
                                      onClick={onSaveInlineEditListItem}
                                      disabled={
                                        isSavingInlineListItem ||
                                        !inlineEditingItemValue.trim()
                                      }
                                    >
                                      {isSavingInlineListItem ? (
                                        <LoadingOutlined
                                          className="animate-spin"
                                          style={{
                                            fontSize: 16,
                                            color: "#22c55e",
                                          }}
                                        />
                                      ) : (
                                        <SaveOutlined
                                          style={{
                                            fontSize: 16,
                                            color: "#22c55e",
                                          }}
                                        />
                                      )}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    className="text-muted-foreground hover:text-foreground"
                                    aria-label="Edit"
                                    title="Edit"
                                    onClick={() =>
                                      onStartInlineEditListItem(idx)
                                    }
                                  >
                                    <EditOutlined />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className={`rounded-full px-2 py-1 text-md bg-card text-red-600 hover:bg-red-50`}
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
                      title={
                        isUpdatingFieldProps ? "Updating..." : "UPDATE DATA"
                      }
                      variant="primary"
                      size="default"
                      disabled={
                        loading || isSavingStructure || isUpdatingFieldProps
                      }
                      startIcon={
                        isUpdatingFieldProps ||
                        isSavingStructure ||
                        isSavingTitle ||
                        isPublishing ? (
                          <LoadingOutlined className="animate-spin" />
                        ) : undefined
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
                      title={
                        isUpdatingContainerProps ? "Updating..." : "UPDATE DATA"
                      }
                      variant="primary"
                      size="default"
                      disabled={
                        loading || isSavingStructure || isUpdatingContainerProps
                      }
                      startIcon={
                        isUpdatingContainerProps ||
                        isSavingStructure ||
                        isSavingTitle ||
                        isPublishing ? (
                          <LoadingOutlined className="animate-spin" />
                        ) : undefined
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
              <div
                data-properties-panel
                className="mt-3 rounded-lg bg-muted border border-border p-5"
              >
                <div className="text-foreground">
                  <div className="text-base font-semibold">Note!</div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    You need to select a step or a field to edit properties.
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>

        <DragOverlay>
          {activeDrag ? (
            <div className="rounded-lg border border-border bg-card px-4 py-3 shadow-md">
              <div className="text-sm font-medium text-foreground">
                {activeDrag.title}
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
