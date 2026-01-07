"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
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
  CheckCircleOutlined,
  CheckSquareOutlined,
  ClockCircleOutlined,
  CloudUploadOutlined,
  DeleteOutlined,
  DownSquareOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  FormOutlined,
  UnorderedListOutlined,
  UploadOutlined,
  SwapOutlined,
} from "@ant-design/icons";

import { uid, type BuiltItem, type PaletteElement, type PaletteElementType } from "../../../../../../../types/form-builder";
import {
  BuiltFormDropzone,
  FieldsetInput,
  FieldsetTextarea,
  PaletteDraggable,
  SectionTitle,
  SortableBuiltItem,
} from "./FormBuilderParts";
import { FormPreviewModal } from "./FormPreviewModal";

export default function SiteFeasibilityFormsBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const siteSelectionId = params.uqId as string;

  const buildDefaultValues = (items: BuiltItem[]) => {
    const values: Record<string, string | boolean | string[] | null> = {};
    for (const item of items) {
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

  // Form title and description state
  const [formTitle, setFormTitle] = useState("Untitled Form");
  const [formDescription, setFormDescription] = useState("");
  const [isEditingFormMeta, setIsEditingFormMeta] = useState(false);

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
      ],
    }),
    []
  );

  const [builtItems, setBuiltItems] = useState<BuiltItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const selectedItem = useMemo(
    () => builtItems.find((x) => x.id === selectedId) || null,
    [builtItems, selectedId]
  );

  const [draftLabel, setDraftLabel] = useState("");
  const [draftPlaceholder, setDraftPlaceholder] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftRequired, setDraftRequired] = useState(false);
  const [draftItems, setDraftItems] = useState<string[]>([]);
  const [draftNewItemName, setDraftNewItemName] = useState("");
  const [draftEditingItemIndex, setDraftEditingItemIndex] = useState<number | null>(
    null
  );

  useEffect(() => {
    if (!selectedItem) {
      setDraftLabel("");
      setDraftPlaceholder("");
      setDraftDescription("");
      setDraftRequired(false);
      setDraftItems([]);
      setDraftNewItemName("");
      setDraftEditingItemIndex(null);
      return;
    }

    setDraftLabel(selectedItem.label);
    setDraftPlaceholder(selectedItem.placeholder);
    setDraftDescription(selectedItem.description);
    setDraftRequired(selectedItem.required);
    setDraftItems(selectedItem.items || []);
    setDraftNewItemName("");
    setDraftEditingItemIndex(null);
  }, [selectedItem]);

  const previewItems = useMemo(() => {
    if (!selectedItem) return builtItems;

    return builtItems.map((x) => {
      if (x.id !== selectedItem.id) return x;

      return {
        ...x,
        label: draftLabel,
        placeholder:
          selectedItem.type === "text_field" ||
            selectedItem.type === "notes" ||
            selectedItem.type === "checkbox"
            ? draftPlaceholder
            : x.placeholder,
        description: draftDescription,
        required: draftRequired,
        items:
          selectedItem.type === "radio" ||
            selectedItem.type === "checklist" ||
            selectedItem.type === "dropdown"
            ? draftItems
            : x.items,
      };
    });
  }, [
    builtItems,
    selectedItem,
    draftLabel,
    draftPlaceholder,
    draftDescription,
    draftRequired,
    draftItems,
  ]);
  const [activeDrag, setActiveDrag] = useState<
    | { from: "palette"; itemType: PaletteElementType; title: string }
    | { from: "built"; id: string; title: string }
    | null
  >(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  const insertFromPalette = (opts: {
    itemType: PaletteElementType;
    title: string;
    overId: string;
  }) => {
    const defaults = (() => {
      switch (opts.itemType) {
        case "text_field":
          return {
            label: opts.title,
            placeholder: `Placeholder for ${opts.title}`,
            description: "Some Description about the field",
          };
        case "notes":
          return {
            label: "Notes",
            placeholder: "Please write your notes here.",
            description: "Some Description about the field",
          };
        case "date_picker":
          return {
            label: "Label for Date",
            placeholder: "MM/DD/YYYY",
            description: "Some Description about the field",
          };
        case "time":
          return {
            label: "Label for Time",
            placeholder: "hh:mm aa",
            description: "Some Description about the field",
          };
        case "radio":
          return {
            label: "Label for Radio",
            placeholder: "",
            description: "Some Description about the field",
            items: ["Button 1", "Button 2"],
          };
        case "toggle":
          return {
            label: "Label for Toggle",
            placeholder: "",
            description: "Some Description about the field",
          };
        case "checklist":
          return {
            label: "Label for Checklist",
            placeholder: "",
            description: "Some Description about the field",
            items: ["Check 1", "Check 2"],
          };
        case "dropdown":
          return {
            label: "Label for Dropdown",
            placeholder: "",
            description: "Some Description about the field",
            items: ["Option 1", "Option 2"],
          };
        case "checkbox":
          return {
            label: "Label for Checkbox",
            placeholder: "Place Holder Text",
            description: "Some Description about the field",
          };
        case "upload":
          return {
            label: "Label for File Upload",
            placeholder: "",
            description: "Some Description about the field",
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

      items: (defaults as any).items,
    };

    setBuiltItems((prev) => {
      if (opts.overId === "built-form-dropzone" || prev.length === 0) {
        return [...prev, next];
      }

      const overIndex = prev.findIndex((x) => x.id === opts.overId);
      if (overIndex < 0) return [...prev, next];

      const copy = [...prev];
      copy.splice(overIndex, 0, next);
      return copy;
    });

    setSelectedId(next.id);
  };

  const deleteBuiltItem = (id: string) => {
    setBuiltItems((prev) => prev.filter((x) => x.id !== id));
    setSelectedId((prev) => (prev === id ? null : prev));
  };

  const onUpdateSelected = () => {
    if (!selectedItem) return;
    setBuiltItems((prev) =>
      prev.map((x) =>
        x.id === selectedItem.id
          ? {
            ...x,
            label: draftLabel,
            placeholder:
              selectedItem.type === "text_field" ||
                selectedItem.type === "notes" ||
                selectedItem.type === "checkbox"
                ? draftPlaceholder
                : x.placeholder,
            description: draftDescription,
            required: draftRequired,
            items:
              selectedItem.type === "radio" ||
                selectedItem.type === "checklist" ||
                selectedItem.type === "dropdown"
                ? draftItems
                : x.items,
          }
          : x
      )
    );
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

    setDraftItems((prev) => {
      if (draftEditingItemIndex === null) return [...prev, name];
      return prev.map((x, idx) => (idx === draftEditingItemIndex ? name : x));
    });
    setDraftNewItemName("");
    setDraftEditingItemIndex(null);
  };

  const onEditListItem = (index: number) => {
    if (
      !selectedItem ||
      (selectedItem.type !== "radio" &&
        selectedItem.type !== "checklist" &&
        selectedItem.type !== "dropdown")
    )
      return;
    setDraftNewItemName(draftItems[index] || "");
    setDraftEditingItemIndex(index);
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
    setDraftEditingItemIndex(null);
  };

  const onCancelEdit = () => {
    setSelectedId(null);
  };

  const onDragStart = (event: DragStartEvent) => {
    const meta = event.active.data.current as any;
    if (meta?.from === "palette") {
      setActiveDrag({
        from: "palette",
        itemType: meta.itemType as PaletteElementType,
        title: meta.title as string,
      });
      return;
    }

    const built = builtItems.find((x) => x.id === String(event.active.id));
    if (built) {
      setActiveDrag({ from: "built", id: built.id, title: built.title });
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over) return;

    const meta = active.data.current as any;

    // Palette -> Built insertion
    if (meta?.from === "palette") {
      insertFromPalette({
        itemType: meta.itemType as PaletteElementType,
        title: meta.title as string,
        // Always append to the end of the Built Form list.
        overId: "built-form-dropzone",
      });
      return;
    }

    // Built reorder
    if (active.id === over.id) return;
    const oldIndex = builtItems.findIndex((x) => x.id === String(active.id));
    if (oldIndex < 0) return;

    if (String(over.id) === "built-form-dropzone") {
      const toIndex = builtItems.length - 1;
      if (toIndex < 0 || oldIndex === toIndex) return;
      setBuiltItems((prev) => arrayMove(prev, oldIndex, toIndex));
      return;
    }

    const newIndex = builtItems.findIndex((x) => x.id === String(over.id));
    if (newIndex < 0) return;
    setBuiltItems((prev) => arrayMove(prev, oldIndex, newIndex));
  };

  return (
    <div className="flex-1 min-h-0">
      <FormPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        items={previewItems}
        formTitle={formTitle}
        formDescription={formDescription}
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
            <h2 className="text-lg font-medium text-gray-800">Create Feasibility Form</h2>
            <p className="text-sm text-gray-600 mt-1">
              Design questions to assess site eligibility for your trial
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <Button
              title="Cancel"
              variant="tertiary"
              size="default"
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
              onClick={() => setIsPreviewOpen(true)}
            />
            <Button
              title="Publish"
              variant="secondary"
              size="default"
              startIcon={<UploadOutlined />}
              onClick={() => {
                const payload = {
                  title: (formTitle || "").trim() || "Untitled Form",
                  description: (formDescription || "").trim(),
                  fields: builtItems.map((f) => ({
                    key: f.key,
                    type: f.type,
                    title: f.title,
                    label: f.label,
                    placeholder: f.placeholder,
                    description: f.description,
                    required: f.required,
                    items: f.items,
                  })),
                  values: buildDefaultValues(builtItems),
                };

                console.log("Publishing form (key/value-ready):", payload);
              }}
            />
          </div>
        </div>

        {/* 3-column layout (left/center/right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[560px]">
          {/* Left: Elements */}
          <aside className="lg:col-span-3 xl:col-span-3 border border-gray-200 rounded-lg bg-white p-4">
            <SectionTitle>Elements</SectionTitle>

            <div className="mt-3 space-y-5">
              <div>
                <SectionTitle>Text Elements</SectionTitle>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {palette.text.map((item) => (
                    <PaletteDraggable key={item.type} item={item} />
                  ))}
                </div>
              </div>

              <div>
                <SectionTitle>Date Elements</SectionTitle>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {palette.date.map((item) => (
                    <PaletteDraggable key={item.type} item={item} />
                  ))}
                </div>
              </div>

              <div>
                <SectionTitle>Other Elements</SectionTitle>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {palette.other.map((item) => (
                    <PaletteDraggable key={item.type} item={item} />
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Center: Builder (match create page "Built Form" section pattern) */}
          <section className="lg:col-span-6 xl:col-span-6">
            <div className="border border-dashed border-gray-300 rounded-lg bg-white p-4 min-h-[760px] lg:min-h-[820px] flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-gray-800">Built Form</h3>
                <div className="text-xs text-gray-500">
                  Fields: <span className="font-mono">{builtItems.length}</span>
                </div>
              </div>

              {/* Form Title and Description Section */}
              <div className="mt-4 mb-6 border-b border-gray-200 pb-6">
                {isEditingFormMeta ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Form Title
                      </label>
                      <input
                        type="text"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="Enter form title"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Form Description
                      </label>
                      <textarea
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                        placeholder="Enter form description (optional)"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        title="Save"
                        variant="primary"
                        size="default"
                        onClick={() => setIsEditingFormMeta(false)}
                      />
                      <Button
                        title="Cancel"
                        variant="tertiary"
                        size="default"
                        onClick={() => {
                          setIsEditingFormMeta(false);
                          setFormTitle(formTitle || "Untitled Form");
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div
                    className="cursor-pointer group hover:bg-gray-50 rounded-lg p-4 transition-colors"
                    onClick={() => setIsEditingFormMeta(true)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">
                          {formTitle}
                        </h4>
                        {formDescription ? (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {formDescription}
                          </p>
                        ) : (
                          <p className="text-sm text-gray-400 italic">
                            Click to add description
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="text-gray-400 group-hover:text-primary-600 transition-colors"
                        aria-label="Edit form details"
                      >
                        <EditOutlined className="text-lg" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <BuiltFormDropzone>
                {builtItems.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center min-h-[520px]">
                    <div className="text-center text-gray-500">
                      <FormOutlined className="text-4xl mb-3 mx-auto" />
                      <div className="text-sm">
                        Drag elements here to build the form.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 space-y-3">
                    <SortableContext items={builtItems.map((x) => x.id)}>
                      {builtItems.map((item) => (
                        <SortableBuiltItem
                          key={item.id}
                          item={item}
                          selected={item.id === selectedId}
                          onSelect={() => setSelectedId(item.id)}
                          onDelete={() => deleteBuiltItem(item.id)}
                        />
                      ))}
                    </SortableContext>
                  </div>
                )}
              </BuiltFormDropzone>
            </div>
          </section>

          {/* Right: Properties */}
          <aside className="lg:col-span-3 xl:col-span-3 border border-gray-200 rounded-lg bg-white p-4">
            {selectedItem ? (
              <div data-properties-panel>
                <SectionTitle>Edit Field Properties</SectionTitle>

                <div className="mt-4 space-y-4">
                  <FieldsetInput
                    label="Field Label Name"
                    value={draftLabel}
                    onChange={setDraftLabel}
                  />

                  {(selectedItem.type === "text_field" ||
                    selectedItem.type === "notes" ||
                    selectedItem.type === "checkbox") && (
                      <FieldsetInput
                        label="Field Placeholder"
                        value={draftPlaceholder}
                        onChange={setDraftPlaceholder}
                      />
                    )}

                  <FieldsetTextarea
                    label="Field Description"
                    value={draftDescription}
                    onChange={setDraftDescription}
                  />

                  <label className="flex items-center gap-3 pt-1">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300"
                      checked={draftRequired}
                      onChange={(e) => setDraftRequired(e.target.checked)}
                    />
                    <span className="text-sm text-gray-800">Required</span>
                  </label>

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
                                <div className="text-sm text-gray-900">{name}</div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    className="text-gray-600 hover:text-gray-900"
                                    aria-label="Edit"
                                    title="Edit"
                                    onClick={() => onEditListItem(idx)}
                                  >
                                    <EditOutlined />
                                  </button>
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
                      title="UPDATE DATA"
                      variant="primary"
                      size="default"
                      onClick={onUpdateSelected}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div data-properties-panel className="mt-3 rounded-lg bg-secondary-100 border border-gray-200 p-5">
                <div className="text-gray-800">
                  <div className="text-base font-semibold">Note!</div>
                  <div className="mt-1 text-sm text-gray-600">
                    You need to select a container/control to edit properties.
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
