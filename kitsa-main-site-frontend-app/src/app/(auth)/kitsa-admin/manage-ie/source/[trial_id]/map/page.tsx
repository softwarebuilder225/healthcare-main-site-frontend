"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  CheckOutlined,
  EditOutlined,
  LoadingOutlined,
  PlusOutlined,
  SaveOutlined,
} from "@ant-design/icons";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import {
  adminGetIECQMDetails,
  adminUpdateIECQM,
  // adminGenerateIECQM,
} from "@/app/api/kitsa-admin/ie/map";
import {
  Criteria,
  CriteriaQueryOperation,
  CriteriaQuery as Query,
} from "@/types/ie";
import { useIESourceChat } from "@/hooks/ieSocketProvider";
import { useAuth } from "@/components/contexts/AuthContext";
import CriteriaHeaderWithStages, {
  TrialInfoSimple,
} from "@/components/ui/ie/CriteriaHeaderWithStages";

interface SelectedCriteria {
  inclusion: number[];
  exclusion: number[];
}

interface SavingState {
  [key: string]: boolean;
}

interface EditingRelationState {
  [key: string]: boolean;
}

export default function IECQMDashboard({
  params,
}: {
  params: { trial_id: number };
}) {
  const { trial_id } = params;
  const { logout } = useAuth();

  // State management
  const [loading, setLoading] = useState(false);
  const [savingCriteria, setSavingCriteria] = useState<SavingState>({});
  const [generatingQueries, setGeneratingQueries] = useState(false);

  const [inclusionCriteria, setInclusionCriteria] = useState<Criteria[]>([]);
  const [exclusionCriteria, setExclusionCriteria] = useState<Criteria[]>([]);
  const [originalData, setOriginalData] = useState<{
    inclusion: Criteria[];
    exclusion: Criteria[];
  }>({ inclusion: [], exclusion: [] });
  const [operationsLog, setOperationsLog] = useState<CriteriaQueryOperation[]>(
    []
  );
  const [savedOperations, setSavedOperations] = useState<
    CriteriaQueryOperation[]
  >([]);

  const [activeTab, setActiveTab] = useState<"inclusion" | "exclusion">(
    "inclusion"
  );
  const [selectedCriteria, setSelectedCriteria] = useState<SelectedCriteria>({
    inclusion: [],
    exclusion: [],
  });

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmValue, setConfirmValue] = useState("");
  const [trialIdentifier, setTrialIdentifier] = useState(null);
  const [trialInfoSimple, setTrialInfoSimple] =
    useState<TrialInfoSimple | null>(null);

  const [editingRelation, setEditingRelation] = useState<EditingRelationState>(
    {}
  );
  const relationTextFieldRefs = useRef<{ [key: string]: HTMLInputElement }>({});

  const [showActionMenu, setShowActionMenu] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  // Close action menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target as Node)
      ) {
        setShowActionMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch initial data
  useEffect(() => {
    fetchIECQMDetails();
  }, [trial_id]);

  const fetchIECQMDetails = async () => {
    try {
      setLoading(true);
      const {
        inclusion = [],
        exclusion = [],
        ie_source = {},
      } = await adminGetIECQMDetails({
        trial_id,
      });

      setInclusionCriteria(inclusion);
      setExclusionCriteria(exclusion);
      setTrialIdentifier(ie_source?.trial_id);
      setTrialInfoSimple({
        trial_identifier: ie_source?.trial_id,
        split_yn: ie_source?.split_yn,
        query_mapped_yn: ie_source?.query_mapped_yn,
        tags: ie_source?.tags || [],
        notes: ie_source?.tags || null,
      });
      setOriginalData({
        inclusion: JSON.parse(JSON.stringify(inclusion)),
        exclusion: JSON.parse(JSON.stringify(exclusion)),
      });
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch IE CQM details");
    } finally {
      setLoading(false);
    }
  };

  const getCriteria = (criteriaType: "inclusion" | "exclusion") => {
    return criteriaType === "inclusion" ? inclusionCriteria : exclusionCriteria;
  };

  const updateCriteria = (
    criteriaType: "inclusion" | "exclusion",
    criteria: Criteria[]
  ) => {
    if (criteriaType === "inclusion") {
      setInclusionCriteria(criteria);
    } else {
      setExclusionCriteria(criteria);
    }
  };

  const handleCriteriaSelection = (
    criteriaType: "inclusion" | "exclusion",
    criteriaId: number,
    isChecked: boolean
  ) => {
    setSelectedCriteria((prev) => {
      const updatedSelection = { ...prev };

      if (isChecked) {
        if (!updatedSelection[criteriaType].includes(criteriaId)) {
          updatedSelection[criteriaType] = [
            ...updatedSelection[criteriaType],
            criteriaId,
          ];
        }
      } else {
        updatedSelection[criteriaType] = updatedSelection[criteriaType].filter(
          (id) => id !== criteriaId
        );
      }

      return updatedSelection;
    });
  };

  const handleSelectAllCurrentTab = (isChecked: boolean) => {
    const criteriaList = getCriteria(activeTab);

    setSelectedCriteria((prev) => {
      const updatedSelection = { ...prev };

      if (isChecked) {
        const allIds = criteriaList.map((c) => c.criteria_id!);
        updatedSelection[activeTab] = Array.from(
          new Set([...updatedSelection[activeTab], ...allIds])
        );
      } else {
        updatedSelection[activeTab] = updatedSelection[activeTab].filter(
          (id) => !criteriaList.some((c: Criteria) => c.criteria_id === id)
        );
      }

      return updatedSelection;
    });
  };

  const isAllSelectedInCurrentTab = () => {
    const criteriaList = getCriteria(activeTab);
    return (
      criteriaList.length > 0 &&
      criteriaList.every((c) =>
        selectedCriteria[activeTab].includes(c.criteria_id!)
      )
    );
  };

  const isSomeSelectedInCurrentTab = () => {
    const criteriaList = getCriteria(activeTab);
    return (
      criteriaList.some((c) =>
        selectedCriteria[activeTab].includes(c.criteria_id!)
      ) &&
      !criteriaList.every((c) =>
        selectedCriteria[activeTab].includes(c.criteria_id!)
      )
    );
  };

  const handleAddQuery = (
    criteriaType: "inclusion" | "exclusion",
    criteriaId: number
  ) => {
    const criteriaList = getCriteria(criteriaType);
    const updatedList = criteriaList.map((criteria) => {
      if (criteria.criteria_id === criteriaId) {
        const queries = criteria.queries || [];
        const lastQueryId =
          queries.length > 0
            ? Math.max(...queries.map((query) => query.query_id!))
            : 0;

        const newQuery: Query = {
          query_id: lastQueryId + 1,
          query_heading: "",
          query_text: "",
          isNew: true,
        };

        return {
          ...criteria,
          queries: [...queries, newQuery],
        };
      }
      return criteria;
    });

    updateCriteria(criteriaType, updatedList);
  };

  const handleRemoveQuery = (
    criteriaType: "inclusion" | "exclusion",
    criteriaId: number,
    queryId: number
  ) => {
    const criteriaList = getCriteria(criteriaType);
    const updatedList = criteriaList.map((criteria) => {
      if (criteria.criteria_id === criteriaId) {
        const query = criteria.queries?.find((q) => q.query_id === queryId);

        if (!query?.isNew) {
          setOperationsLog((prev) => [
            ...prev,
            {
              criteria_type: criteriaType,
              criteria_id: criteriaId,
              query_id: queryId,
              operation: "delete",
            },
          ]);
        }

        return {
          ...criteria,
          queries: (criteria.queries || []).filter(
            (query) => query.query_id !== queryId
          ),
        };
      }
      return criteria;
    });

    updateCriteria(criteriaType, updatedList);
  };

  const handleQueryChange = (
    criteriaType: "inclusion" | "exclusion",
    criteriaId: number,
    queryId: number,
    field: "query_heading" | "query_text",
    value: string
  ) => {
    const criteriaList = getCriteria(criteriaType);
    const updatedList = criteriaList.map((criteria) => {
      if (criteria.criteria_id === criteriaId) {
        return {
          ...criteria,
          queries: (criteria.queries || []).map((query) => {
            if (query.query_id === queryId) {
              if (query.isNew) {
                return { ...query, [field]: value };
              }

              const originalCriteria = originalData[criteriaType].find(
                (c: Criteria) => c.criteria_id === criteriaId
              );
              const originalQuery = originalCriteria?.queries?.find(
                (q) => q.query_id === queryId
              );

              if (originalQuery && originalQuery[field] !== value) {
                setOperationsLog((prev) => {
                  const filtered = prev.filter(
                    (op) =>
                      !(
                        op.criteria_type === criteriaType &&
                        op.criteria_id === criteriaId &&
                        op.query_id === queryId &&
                        op.operation === "update_text"
                      )
                  );

                  const updatedQuery = {
                    ...query,
                    [field]: value,
                  };

                  return [
                    ...filtered,
                    {
                      criteria_type: criteriaType,
                      criteria_id: criteriaId,
                      query_id: queryId,
                      query_heading:
                        updatedQuery.query_heading ||
                        originalQuery.query_heading ||
                        "",
                      query_text:
                        updatedQuery.query_text ||
                        originalQuery.query_text ||
                        "",
                      operation: "update_text" as const,
                    },
                  ];
                });
              }
              return { ...query, [field]: value };
            }
            return query;
          }),
        };
      }
      return criteria;
    });

    updateCriteria(criteriaType, updatedList);
  };

  const handleMappingChange = (
    criteriaType: "inclusion" | "exclusion",
    criteriaId: number,
    field: "query_mapping_relation" | "query_mapping_description",
    value: string
  ) => {
    const criteriaList = getCriteria(criteriaType);
    const updatedList = criteriaList.map((criteria) => {
      if (criteria.criteria_id === criteriaId) {
        const originalCriteria = originalData[criteriaType].find(
          (c: Criteria) => c.criteria_id === criteriaId
        );

        if (originalCriteria && originalCriteria[field] !== value) {
          setOperationsLog((prev) => {
            const filtered = prev.filter(
              (op) =>
                !(
                  op.criteria_type === criteriaType &&
                  op.criteria_id === criteriaId &&
                  op.operation === "update_query_relation"
                )
            );

            const updatedCriteria = {
              ...criteria,
              [field]: value,
            };

            return [
              ...filtered,
              {
                criteria_type: criteriaType,
                criteria_id: criteriaId,
                query_mapping_relation:
                  updatedCriteria.query_mapping_relation ||
                  originalCriteria.query_mapping_relation ||
                  "",
                query_mapping_description:
                  updatedCriteria.query_mapping_description ||
                  originalCriteria.query_mapping_description ||
                  "",
                operation: "update_query_relation" as const,
              },
            ];
          });
        }

        return { ...criteria, [field]: value };
      }
      return criteria;
    });

    updateCriteria(criteriaType, updatedList);
  };

  const handleSaveQueryRelation = async (
    criteriaType: "inclusion" | "exclusion",
    criteriaId: number
  ) => {
    try {
      setSavingCriteria((prev) => ({
        ...prev,
        [`${criteriaType}-${criteriaId}-relation`]: true,
      }));

      const relationOperations = operationsLog.filter(
        (op) =>
          op.criteria_type === criteriaType &&
          op.criteria_id === criteriaId &&
          op.operation === "update_query_relation" &&
          !savedOperations.some(
            (savedOp) => JSON.stringify(savedOp) === JSON.stringify(op)
          )
      );

      if (relationOperations.length > 0) {
        await adminUpdateIECQM({
          trial_id,
          criteria: relationOperations,
        });

        setOriginalData((prevOriginal) => {
          const updatedType = { ...prevOriginal };
          const currentCriteria = getCriteria(criteriaType).find(
            (c: Criteria) => c.criteria_id === criteriaId
          );

          updatedType[criteriaType] = prevOriginal[criteriaType].map((c) =>
            c.criteria_id === criteriaId
              ? {
                  ...c,
                  query_mapping_relation:
                    currentCriteria?.query_mapping_relation,
                  query_mapping_description:
                    currentCriteria?.query_mapping_description,
                }
              : c
          );

          return updatedType;
        });

        setSavedOperations((prev) => [...prev, ...relationOperations]);

        setOperationsLog((prev) =>
          prev.filter(
            (op) =>
              !(
                op.criteria_type === criteriaType &&
                op.criteria_id === criteriaId &&
                op.operation === "update_query_relation"
              )
          )
        );

        // Refresh the specific criteria
        const { inclusion = [], exclusion = [] } = await adminGetIECQMDetails({
          trial_id,
          [criteriaType]: [criteriaId],
        });

        if (criteriaType === "inclusion" && inclusion.length > 0) {
          setInclusionCriteria((prev) =>
            prev.map((criteria) => {
              const updated = inclusion.find(
                (c: Criteria) => c.criteria_id === criteria.criteria_id
              );
              return updated || criteria;
            })
          );

          setOriginalData((prev) => ({
            ...prev,
            inclusion: prev.inclusion.map((criteria) => {
              const updated = inclusion.find(
                (c: Criteria) => c.criteria_id === criteria.criteria_id
              );
              return updated ? JSON.parse(JSON.stringify(updated)) : criteria;
            }),
          }));
        } else if (criteriaType === "exclusion" && exclusion.length > 0) {
          setExclusionCriteria((prev) =>
            prev.map((criteria) => {
              const updated = exclusion.find(
                (c: Criteria) => c.criteria_id === criteria.criteria_id
              );
              return updated || criteria;
            })
          );

          setOriginalData((prev) => ({
            ...prev,
            exclusion: prev.exclusion.map((criteria) => {
              const updated = exclusion.find(
                (c: Criteria) => c.criteria_id === criteria.criteria_id
              );
              return updated ? JSON.parse(JSON.stringify(updated)) : criteria;
            }),
          }));
        }

        showSuccessToast("Query relation saved successfully");
      }

      setEditingRelation((prev) => ({
        ...prev,
        [`${criteriaType}-${criteriaId}`]: false,
      }));
    } catch (err: any) {
      showErrorToast(
        err?.message ||
          `Error saving relation changes for ${criteriaType} criteria #${criteriaId}`
      );
    } finally {
      setSavingCriteria((prev) => ({
        ...prev,
        [`${criteriaType}-${criteriaId}-relation`]: false,
      }));
    }
  };

  const handleSaveQueries = async (
    criteriaType: "inclusion" | "exclusion",
    criteriaId: number
  ) => {
    try {
      setSavingCriteria((prev) => ({
        ...prev,
        [`${criteriaType}-${criteriaId}-queries`]: true,
      }));

      let operationsToAdd: CriteriaQueryOperation[] = [];

      const criteria = getCriteria(criteriaType).find(
        (c: Criteria) => c.criteria_id === criteriaId
      );

      if (!criteria) {
        return;
      }

      (criteria.queries || []).forEach((query) => {
        if (query.isNew && query.query_heading && query.query_text) {
          operationsToAdd.push({
            criteria_type: criteriaType,
            criteria_id: criteriaId,
            query_heading: query.query_heading,
            query_text: query.query_text,
            operation: "add",
          });
        }
      });

      const unsavedOperations = operationsLog.filter(
        (op) =>
          op.criteria_type === criteriaType &&
          op.criteria_id === criteriaId &&
          op.operation !== "update_query_relation" &&
          !savedOperations.some(
            (savedOp) => JSON.stringify(savedOp) === JSON.stringify(op)
          )
      );

      const finalOutput = [...unsavedOperations, ...operationsToAdd];

      if (finalOutput.length > 0) {
        await adminUpdateIECQM({
          trial_id,
          criteria: finalOutput,
        });

        setOriginalData((prevOriginal) => {
          const updatedType = { ...prevOriginal };

          updatedType[criteriaType] = prevOriginal[criteriaType].map((c) =>
            c.criteria_id === criteriaId
              ? JSON.parse(
                  JSON.stringify(
                    getCriteria(criteriaType).find(
                      (curr) => curr.criteria_id === criteriaId
                    ) || c
                  )
                )
              : c
          );

          return updatedType;
        });

        setSavedOperations((prev) => [...prev, ...finalOutput]);

        setOperationsLog((prev) =>
          prev.filter(
            (op) =>
              !(
                op.criteria_type === criteriaType &&
                op.criteria_id === criteriaId &&
                op.operation !== "update_query_relation"
              )
          )
        );

        if (criteriaType === "inclusion") {
          setInclusionCriteria((prev) =>
            prev.map((c) =>
              c.criteria_id === criteriaId
                ? {
                    ...c,
                    queries: (c.queries || []).map((q) => ({
                      ...q,
                      isNew: false,
                    })),
                  }
                : c
            )
          );
        } else {
          setExclusionCriteria((prev) =>
            prev.map((c) =>
              c.criteria_id === criteriaId
                ? {
                    ...c,
                    queries: (c.queries || []).map((q) => ({
                      ...q,
                      isNew: false,
                    })),
                  }
                : c
            )
          );
        }

        // Refresh the specific criteria
        const { inclusion = [], exclusion = [] } = await adminGetIECQMDetails({
          trial_id,
          [criteriaType]: [criteriaId],
        });

        if (criteriaType === "inclusion" && inclusion.length > 0) {
          setInclusionCriteria((prev) =>
            prev.map((criteria) => {
              const updated = inclusion.find(
                (c: Criteria) => c.criteria_id === criteria.criteria_id
              );
              return updated || criteria;
            })
          );

          setOriginalData((prev) => ({
            ...prev,
            inclusion: prev.inclusion.map((criteria) => {
              const updated = inclusion.find(
                (c: Criteria) => c.criteria_id === criteria.criteria_id
              );
              return updated ? JSON.parse(JSON.stringify(updated)) : criteria;
            }),
          }));
        } else if (criteriaType === "exclusion" && exclusion.length > 0) {
          setExclusionCriteria((prev) =>
            prev.map((criteria) => {
              const updated = exclusion.find(
                (c: Criteria) => c.criteria_id === criteria.criteria_id
              );
              return updated || criteria;
            })
          );

          setOriginalData((prev) => ({
            ...prev,
            exclusion: prev.exclusion.map((criteria) => {
              const updated = exclusion.find(
                (c: Criteria) => c.criteria_id === criteria.criteria_id
              );
              return updated ? JSON.parse(JSON.stringify(updated)) : criteria;
            }),
          }));
        }

        showSuccessToast("Queries saved successfully");
      } else {
        showErrorToast(
          `No query changes to save for ${criteriaType} criteria #${criteriaId}`
        );
      }
    } catch (err: any) {
      showErrorToast(
        err?.message ||
          `Error saving query changes for ${criteriaType} criteria #${criteriaId}`
      );
    } finally {
      setSavingCriteria((prev) => ({
        ...prev,
        [`${criteriaType}-${criteriaId}-queries`]: false,
      }));
    }
  };

  // Unified WebSocket connection for IE processing
  const webSocket = useIESourceChat(trial_id, {
    onError: (message: string) => {
      console.error(message);
      setGeneratingQueries(false);
    },
    onExpiredToken: () => {
      logout();
    },
    onProcessingStart: () => {
      setGeneratingQueries(true);
    },
    onProcessingComplete: () => {
      setGeneratingQueries(false);
    },
    onDataReceived: (msg: string) => {
      try {
        const parsed = typeof msg === "string" ? JSON.parse(msg) : msg;
        const { inclusion = [], exclusion = [] } = parsed;
        setInclusionCriteria(inclusion);
        setExclusionCriteria(exclusion);
        setOriginalData({
          inclusion: JSON.parse(JSON.stringify(inclusion)),
          exclusion: JSON.parse(JSON.stringify(exclusion)),
        });
        setGeneratingQueries(false);
        setIsConfirming(false);
        setShowConfirmModal(false);
        setConfirmValue("");
      } catch (error) {
        console.error("Failed to parse IE map data:", error);
        setGeneratingQueries(false);
      }
    },
    onProgress: (payload) => {
      console.log("IE Map Progress:", payload);
    },
  });

  const handleMakeQueries = (action: string) => {
    if (action === "make_queries") {
      executeQueryGeneration(action);
    } else if (action === "generate_query_selected") {
      if (
        selectedCriteria.inclusion.length === 0 &&
        selectedCriteria.exclusion.length === 0
      ) {
        showErrorToast(
          "Please select at least one criteria to generate queries"
        );
        return;
      }
      setConfirmAction(action);
      setShowConfirmModal(true);
    } else if (action === "generate_query_all") {
      setConfirmAction(action);
      setShowConfirmModal(true);
    }
    setShowActionMenu(false);
  };

  const executeQueryGeneration = async (action: string) => {
    try {
      setGeneratingQueries(true);

      let payload: any = {
        trial_id,
      };

      if (action === "generate_query_selected") {
        const inclusionIds = selectedCriteria.inclusion;
        const exclusionIds = selectedCriteria.exclusion;

        if (inclusionIds.length > 0 || exclusionIds.length > 0) {
          payload.criteria_id_list = {};

          if (inclusionIds.length > 0) {
            payload.criteria_id_list.inclusion = inclusionIds;
          }

          if (exclusionIds.length > 0) {
            payload.criteria_id_list.exclusion = exclusionIds;
          }
        }
      } else if (action === "generate_query_all" || action === "make_queries") {
        payload.generate_all = true;
      }

      // Use unified WebSocket service
      const success = webSocket.sendIEMap(
        payload.criteria_id_list,
        payload.generate_all ?? false,
        payload.batch_size ?? 10,
        payload.max_workers ?? 5
      );

      if (!success) {
        showErrorToast("Failed to send request. Please try again.");
        setGeneratingQueries(false);
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to generate queries");
    } finally {
      // setGeneratingQueries(false);
      // setIsConfirming(false);
      // setShowConfirmModal(false);
      // setConfirmValue("");
    }
  };

  const handleConfirmGeneration = async () => {
    if (confirmValue !== trial_id.toString()) {
      showErrorToast("Trial ID does not match");
      return;
    }
    setIsConfirming(true);
    await executeQueryGeneration(confirmAction);
  };

  const renderCriteriaSection = (
    criteriaType: "inclusion" | "exclusion",
    criteriaList: Criteria[]
  ) => {
    return (
      <div className="space-y-6">
        {criteriaList.map((criteria, criteriaIndex) => (
          <div
            key={`${criteriaType}-${criteria.criteria_id}`}
            className="space-y-3"
          >
            {/* Criteria Header */}
            <div className="grid grid-cols-12 gap-3 items-start">
              <div className="col-span-1 flex items-start pt-1">
                <input
                  type="checkbox"
                  checked={selectedCriteria[criteriaType].includes(
                    criteria.criteria_id!
                  )}
                  onChange={(e) =>
                    handleCriteriaSelection(
                      criteriaType,
                      criteria.criteria_id!,
                      e.target.checked
                    )
                  }
                  className="w-4 h-4 rounded focus:ring-ring accent-blue-500"
                />
                <span className="ml-2 text-sm font-semibold">
                  {criteria.criteria_id}
                </span>
              </div>
              <div className="col-span-9">
                <p className="text-sm text-foreground">
                  {criteria.criteria_text}
                </p>
              </div>
              <div className="col-span-2 flex gap-2 justify-end">
                <Button
                  title="Add"
                  variant="secondary"
                  size="small"
                  onClick={() =>
                    handleAddQuery(criteriaType, criteria.criteria_id!)
                  }
                  startIcon={<PlusOutlined />}
                />
                <Button
                  title="Save"
                  variant="secondary"
                  size="small"
                  onClick={() =>
                    handleSaveQueries(criteriaType, criteria.criteria_id!)
                  }
                  disabled={
                    savingCriteria[
                      `${criteriaType}-${criteria.criteria_id}-queries`
                    ]
                  }
                  startIcon={
                    savingCriteria[
                      `${criteriaType}-${criteria.criteria_id}-queries`
                    ] ? (
                      <LoadingOutlined />
                    ) : (
                      <SaveOutlined />
                    )
                  }
                />
              </div>
            </div>

            {(criteria.queries || []).length > 0 && (
              <div className="ml-14 space-y-2">
                {/* Query Headers */}
                <div
                  className="grid gap-3 text-xs font-semibold text-muted-foreground pb-2"
                  style={{ gridTemplateColumns: "60px 300px 1fr 40px" }}
                >
                  <div>Query ID</div>
                  <div>Heading</div>
                  <div>Query Text</div>
                  <div></div>
                </div>

                {/* Query Rows */}
                {(criteria.queries || []).map((query) => (
                  <div
                    key={`${criteriaType}-${criteria.criteria_id}-query-${query.query_id}`}
                    className="grid gap-3 items-start"
                    style={{ gridTemplateColumns: "60px 300px 1fr 40px" }}
                  >
                    <div className="pt-2">
                      {!query.isNew && (
                        <span className="text-sm font-medium">
                          {query.query_id}
                        </span>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        value={query.query_heading || ""}
                        onChange={(e) =>
                          handleQueryChange(
                            criteriaType,
                            criteria.criteria_id!,
                            query.query_id!,
                            "query_heading",
                            e.target.value
                          )
                        }
                        placeholder="Heading"
                        className="w-full px-2 py-1 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent truncate"
                      />
                    </div>

                    <div>
                      <TextField
                        value={query.query_text || ""}
                        onChange={(e) =>
                          handleQueryChange(
                            criteriaType,
                            criteria.criteria_id!,
                            query.query_id!,
                            "query_text",
                            e.target.value
                          )
                        }
                        // rows={2}
                        multiple
                        className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
                      />
                    </div>

                    <div className="flex justify-center pt-2">
                      <button
                        onClick={() =>
                          handleRemoveQuery(
                            criteriaType,
                            criteria.criteria_id!,
                            query.query_id!
                          )
                        }
                        className="text-red-500 hover:text-red-700 transition-colors p-1 hover:bg-red-50 rounded"
                        aria-label="Remove query"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Query Mapping Relation */}
            <div className="ml-14 bg-primary/5 border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="relative" style={{ width: "360px" }}>
                  {editingRelation[
                    `${criteriaType}-${criteria.criteria_id}`
                  ] ? (
                    <input
                      type="text"
                      ref={(el) => {
                        if (el)
                          relationTextFieldRefs.current[
                            `${criteriaType}-${criteria.criteria_id}`
                          ] = el;
                      }}
                      value={criteria.query_mapping_relation || ""}
                      onChange={(e) =>
                        handleMappingChange(
                          criteriaType,
                          criteria.criteria_id!,
                          "query_mapping_relation",
                          e.target.value
                        )
                      }
                      className="w-full px-4 py-2 pr-10 text-sm font-bold text-primary bg-primary/10 rounded-full border-none focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  ) : (
                    <div className="px-4 py-2 pr-10 text-sm font-bold text-primary bg-primary/10 rounded-full truncate">
                      {criteria.query_mapping_relation || ""}
                    </div>
                  )}

                  <button
                    onClick={async () => {
                      if (
                        editingRelation[
                          `${criteriaType}-${criteria.criteria_id}`
                        ]
                      ) {
                        await handleSaveQueryRelation(
                          criteriaType,
                          criteria.criteria_id!
                        );
                      } else {
                        setEditingRelation((prev) => ({
                          ...prev,
                          [`${criteriaType}-${criteria.criteria_id}`]: true,
                        }));
                        setTimeout(() => {
                          relationTextFieldRefs.current[
                            `${criteriaType}-${criteria.criteria_id}`
                          ]?.focus();
                        }, 50);
                      }
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground hover:text-foreground"
                    disabled={
                      savingCriteria[
                        `${criteriaType}-${criteria.criteria_id}-relation`
                      ]
                    }
                  >
                    {savingCriteria[
                      `${criteriaType}-${criteria.criteria_id}-relation`
                    ] ? (
                      <LoadingOutlined className="text-sm" />
                    ) : editingRelation[
                        `${criteriaType}-${criteria.criteria_id}`
                      ] ? (
                      <CheckOutlined className="text-sm" />
                    ) : (
                      <EditOutlined className="text-sm" />
                    )}
                  </button>
                </div>

                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">
                    {criteria.query_mapping_description}
                  </p>
                </div>
              </div>
            </div>

            {/* Divider between criteria */}
            {criteriaIndex < criteriaList.length - 1 && (
              <div className="border-t border-border mt-6" />
            )}
          </div>
        ))}
      </div>
    );
  };

  const tabs = [
    {
      label: "Inclusion",
      value: "inclusion",
      count: inclusionCriteria.length,
    },
    {
      label: "Exclusion",
      value: "exclusion",
      count: exclusionCriteria.length,
    },
  ];

  const actionMenuItems = [
    {
      id: "make_queries",
      label: "Make Queries",
      action: () => handleMakeQueries("make_queries"),
    },
    {
      id: "generate_query_selected",
      label: "Generate Query Selected",
      action: () => handleMakeQueries("generate_query_selected"),
    },
    {
      id: "generate_query_all",
      label: "Generate Query All",
      action: () => handleMakeQueries("generate_query_all"),
    },
  ];

  const getConfirmModalInfo = () => {
    if (confirmAction === "generate_query_selected") {
      return {
        title: "Generate Queries for Selected Criteria",
        description: `Please type the Trial ID (${trial_id}) to confirm.`,
      };
    } else {
      return {
        title: "Generate Queries for All Criteria",
        description: `Please type the Trial ID (${trial_id}) to confirm.`,
      };
    }
  };

  const modalInfo = getConfirmModalInfo();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 p-6">
      <CriteriaHeaderWithStages
        trialId={trial_id}
        trialIdentifier={
          trialInfoSimple ? trialInfoSimple.trial_identifier : null
        }
        currentStage="map"
        split_yn={trialInfoSimple?.split_yn}
        query_mapped_yn={trialInfoSimple?.query_mapped_yn}
        tags={trialInfoSimple?.tags || []}
        notes={trialInfoSimple?.notes || ""}
        actions={
          <div className="relative" ref={actionMenuRef}>
            <Button
              variant="secondary"
              size="small"
              onClick={() => setShowActionMenu(!showActionMenu)}
              startIcon={
                generatingQueries && !isConfirming ? (
                  <LoadingOutlined />
                ) : undefined
              }
              title="Make Queries"
              disabled={generatingQueries}
            />

            {showActionMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-card rounded-lg shadow-lg border border-border z-10">
                <div className="py-1">
                  {actionMenuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={item.action}
                      className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        }
      />

      <MainCard>
        {/* Tabs */}
        <div className="border-b border-border mb-6">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.value
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() =>
                  setActiveTab(tab.value as "inclusion" | "exclusion")
                }
              >
                {tab.label} ({tab.count})
                {activeTab === tab.value && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {getCriteria(activeTab).length > 0 ? (
            <>
              {/* Select All Header */}
              <div className="grid grid-cols-12 gap-3 items-center mb-4 pb-3 border-b border-border">
                <div className="col-span-1 flex items-center">
                  <input
                    type="checkbox"
                    checked={isAllSelectedInCurrentTab()}
                    ref={(input) => {
                      if (input) {
                        input.indeterminate = isSomeSelectedInCurrentTab();
                      }
                    }}
                    onChange={(e) =>
                      handleSelectAllCurrentTab(e.target.checked)
                    }
                    className="w-4 h-4 rounded focus:ring-ring accent-blue-500"
                  />
                  <span className="ml-2 text-xs font-semibold text-muted-foreground">
                    Criteria ID
                  </span>
                </div>
                <div className="col-span-11">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Criteria Text
                  </span>
                </div>
              </div>

              {/* Criteria List */}
              {renderCriteriaSection(activeTab, getCriteria(activeTab))}
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground text-sm">
              No {activeTab} criteria available.
            </div>
          )}
        </div>
      </MainCard>

      {/* Confirm Modal with Input */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-semibold mb-4">{modalInfo.title}</h2>
            <p className="text-sm text-muted-foreground mb-4">
              {modalInfo.description}
            </p>

            <input
              type="text"
              value={confirmValue}
              onChange={(e) => setConfirmValue(e.target.value)}
              placeholder={`Type ${trial_id} to confirm`}
              className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring mb-4"
            />

            <div className="flex justify-end gap-3">
              <Button
                title="Cancel"
                variant="tertiary"
                size="large"
                onClick={() => {
                  setShowConfirmModal(false);
                  setConfirmValue("");
                }}
                disabled={isConfirming}
              />
              <Button
                title="Confirm"
                variant="secondary"
                size="large"
                onClick={handleConfirmGeneration}
                disabled={isConfirming || confirmValue !== trial_id.toString()}
                startIcon={isConfirming ? <LoadingOutlined /> : undefined}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
