"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  SearchOutlined,
  LoadingOutlined,
  SaveOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

// UI components
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import ClinicalNotes from "@/components/ui/volunteer/ClinicalNotes";
import Other from "@/components/ui/volunteer/Other";
import {
  AllergyIntoleranceItem,
  CarePlanItem,
  ClinicalNoteItem,
  ConditionResultItem,
  DiagnosticReportItem,
  DocumentResultItem,
  LabResultItem,
  MedicationResultItem,
  ProcedureResultItem,
  VitalSignItem,
  VolunteerDetails,
} from "@/types/volunteers";

interface PatientInformationModalProps {
  volunteerDetails: VolunteerDetails;
  onSaveObservation: (observation: string) => Promise<void>;
  onArchiveObservation: (observationId: string) => Promise<void>;
}

const PatientInformationModal: React.FC<PatientInformationModalProps> = ({
  volunteerDetails,
  onSaveObservation,
  onArchiveObservation,
}) => {
  const [histories, setHistories] = useState<any[]>([]);
  const [isSavingObservation, setIsSavingObservation] = useState(false);
  const [observation, setObservation] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const [entity, setEntity] = useState<string | null>(null);
  const [entityData, setEntityData] = useState<any[]>([]);
  const [searchText, setSearchText] = useState("");
  const textRef = useRef<HTMLDivElement>(null);
  const [currentNotesData, setCurrentNotesData] = useState<any>({});
  const [currentOccurrenceIndex, setCurrentOccurrenceIndex] = useState(0);
  const [notesData, setNotesData] = useState<any>({});

  const [availableEntities, setAvailableEntities] = useState<string[]>([]);

  const mappings = {
    care_plan_results: { label: "Care Plans", component: Other },
    lb_results: { label: "Lab Results", component: Other },
    mh_results: { label: "Medical History", component: Other },
    par_results: { label: "Pathology Report", component: Other },
    dig_results: { label: "Diagnostic Reports", component: Other },
    med_results: { label: "Medications", component: Other },
    allergy_results: { label: "Allergy Intolerance", component: Other },
    med_admin_results: {
      label: "Medication Administrations",
      component: Other,
    },
    obs_results: { label: "Vital Signs", component: Other },
    lab_results: { label: "Lab results", component: Other },
    procedure_results: { label: "Procedures", component: Other },
    vs_results: { label: "Vital Signs", component: Other },
    con_results: { label: "Conditions", component: Other },
    proc_results: { label: "Procedures", component: Other },
    prob_results: { label: "Problems", component: Other },
    doc_results: { label: "Documents", component: Other },
    clinical_notes: { label: "Clinical Notes", component: ClinicalNotes },
  };

  useEffect(() => {
    const {
      care_plan_results,
      // mh_results,
      // par_results,
      dig_results,
      med_results,
      allergy_results,
      // med_admin_results,
      obs_results,
      lab_results,
      procedure_results,
      vs_results,
      con_results,
      // proc_results,
      // prob_results,
      doc_results,
      clinical_notes,
    } = volunteerDetails;
    setNotesData({
      care_plan_results,
      // mh_results,
      // par_results,
      dig_results,
      med_results,
      allergy_results,
      // med_admin_results,
      obs_results,
      lab_results,
      procedure_results,
      vs_results,
      con_results,
      // proc_results,
      // prob_results,
      doc_results,
      clinical_notes,
    });

    // Initialize histories from observations
    if (volunteerDetails.observations) {
      setHistories(volunteerDetails.observations);
    }
  }, [volunteerDetails]);

  const formatDosageInstructions = (instructions: any) => {
    if (!instructions) return "";
    if (!Array.isArray(instructions)) return "";
    return instructions
      .map((item: any) => item?.text || "")
      .filter((text: string) => text)
      .join("\n");
  };

  const formatDosage = (record: any) => {
    if (record === undefined || record === null) {
      return "";
    }
    const { dose: { doses = "", meds = "", units = "" } = {}, route = "" } =
      record;
    return `${doses} ${meds} ${units}(${route})`;
  };

  useEffect(() => {
    if (Object.keys(notesData).length > 0 && entity) {
      setEntityData(notesData[entity] || []);
    }
  }, [entity, notesData]);

  useEffect(() => {
    const availEntities: string[] = [];
    if (Object.keys(notesData).length > 0) {
      for (const key in mappings) {
        if (!!notesData && !!notesData[key] && notesData[key].length > 0) {
          availEntities.push(key);
        }
      }
    }
    if (availEntities.length > 0) {
      setAvailableEntities(availEntities);
      setEntity(availEntities[0]);
    }
  }, [notesData]);

  useEffect(() => {
    if (searchText && textRef.current) {
      const markElements = textRef.current.querySelectorAll("mark");
      if (markElements.length > 0) {
        setCurrentOccurrenceIndex(0);
        (markElements[0] as HTMLElement).scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        (markElements[0] as HTMLElement).style.backgroundColor = "#39e75f";
      }
    }
  }, [searchText]);

  const handleChangeEntity = (newAlignment: string) => {
    if (newAlignment) {
      setEntity(newAlignment);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && searchText) {
      const markElements = textRef.current?.querySelectorAll("mark");
      if (markElements && markElements.length > 0) {
        if (currentOccurrenceIndex < markElements.length - 1) {
          setCurrentOccurrenceIndex((prevIndex) => prevIndex + 1);
          (
            markElements[currentOccurrenceIndex + 1] as HTMLElement
          ).scrollIntoView({ behavior: "smooth", block: "center" });
          (
            markElements[currentOccurrenceIndex + 1] as HTMLElement
          ).style.backgroundColor = "#39e75f";
        } else {
          setCurrentOccurrenceIndex(0);
          if (entity === "clinical_notes") {
            moveToNextNote();
          } else {
            moveToNextTab();
          }
          (markElements[currentOccurrenceIndex] as HTMLElement).scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          (
            markElements[currentOccurrenceIndex] as HTMLElement
          ).style.backgroundColor = "#39e75f";
        }
      } else {
        if (entity === "clinical_notes") {
          moveToNextNote();
        } else {
          moveToNextTab();
        }
      }
    }
  };

  const handleSaveObservation = async () => {
    if (!observation.trim()) return;

    setIsSavingObservation(true);
    try {
      await onSaveObservation(observation.trim());
      setObservation("");
    } catch (err: any) {
      console.error(err?.message || "Failed to save observation");
    } finally {
      setIsSavingObservation(false);
    }
  };

  const handleArchiveObservation = async (observationId: string) => {
    setLoadingId(observationId);
    try {
      await onArchiveObservation(observationId);
    } catch (err: any) {
      console.error(err?.message || "Failed to archive observation");
    } finally {
      setLoadingId(null);
    }
  };

  const moveToNextTab = () => {
    let currentIndex = availableEntities.indexOf(entity || "");
    let nextIndex = (currentIndex + 1) % availableEntities.length;
    while (nextIndex !== currentIndex) {
      let nextEntity = availableEntities[nextIndex];

      let highlightedText = false;
      let currentTabIndex = 0;

      if (nextEntity === "clinical_notes") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          for (let index = 0; index < entityData.length; index++) {
            let item: ClinicalNoteItem = entityData[index];
            highlightedText = item.clinical_notes_text
              .toLowerCase()
              .includes(searchText.toLowerCase());
            if (highlightedText) {
              currentTabIndex = index;
              break;
            }
          }
        }
      } else if (nextEntity === "care_plan_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: CarePlanItem) => {
              return `${item.created_date} ${item.care_plan_text}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "dig_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: DiagnosticReportItem) => {
              return `${item.report_start_date} ${item.report_name} ${item.report_status} ${item.report_end_date}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "med_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: MedicationResultItem) => {
              return `${item.med_start_date} ${item.med_end_date} ${item.med_code} ${item.med_name} ${item.med_dosage} ${item.med_status}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "vs_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: VitalSignItem) => {
              return `${item.vs_start_date} ${item.vs_name ?? ""} ${
                item.vs_result_value
              } ${item.vs_result_unit} ${item.vs_category ?? ""} ${
                item.vs_status ?? ""
              }`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "lab_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: LabResultItem) => {
              return `${item.lb_start_date} ${item.lb_name ?? ""} ${
                item.lb_result_value
              } ${item.lb_result_unit} ${item.lb_category ?? ""} ${
                item.lb_status ?? ""
              }`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "con_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: ConditionResultItem) => {
              return `${item.condition_start_date} ${item.condition_name} ${item.condition_category} ${item.condition_severity}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "doc_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: DocumentResultItem) => {
              return `${item.doc_title} ${item.doc_date} ${item.doc_type} ${item.doc_status} ${item.doc_filetype}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "allergy_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: AllergyIntoleranceItem) => {
              return `${item.alrgint_name} ${item.alrgint_status} ${item.alrgint_severity}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "procedure_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: ProcedureResultItem) => {
              return `${item.proc_code} ${item.proc_status} ${item.proc_start_date}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "med_admin_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: any) => {
              return `${item.medication} ${formatDosage(item.dosage)} ${
                item.recorded
              }`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: any) => {
              return `${item.code ?? ""}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      }

      if (highlightedText) {
        setEntity(nextEntity);
        const entityData = notesData[nextEntity];
        if (entityData) {
          setEntityData(entityData);
          if (nextEntity === "clinical_notes") {
            setCurrentNotesData(entityData[currentTabIndex]);
          }
        }
        setCurrentOccurrenceIndex(0);
        setSearchText((prev) => prev);
        break;
      }
      nextIndex = (nextIndex + 1) % availableEntities.length;
    }
    if (nextIndex === currentIndex) {
      setCurrentOccurrenceIndex(0);
      const currentEntityData = notesData[availableEntities[currentIndex]];
      if (currentEntityData && currentEntityData[0]) {
        setCurrentNotesData(currentEntityData[0]);
      }
    }
  };

  const moveToNextNote = () => {
    let currentIndex = 0;
    if (entity === "clinical_notes") {
      currentIndex = entityData.findIndex(
        (item: any) =>
          item.clinical_notes_display_id ===
          currentNotesData.clinical_notes_display_id
      );
    }

    let nextIndex = currentIndex + 1;

    while (nextIndex < entityData.length) {
      const nextNotesData = entityData[nextIndex];
      let highlightedText = false;
      if (entity === "clinical_notes") {
        highlightedText = nextNotesData.clinical_notes_text
          .toLowerCase()
          .includes(searchText.toLowerCase());
      }
      if (highlightedText) {
        setCurrentNotesData(nextNotesData);
        setCurrentOccurrenceIndex(0);
        setSearchText((prev) => prev);
        break;
      }
      nextIndex = nextIndex + 1;
    }
    if (nextIndex === entityData.length) {
      moveToNextTab();
    }
  };

  return (
    <div className="overflow-hidden">
      <div className="grid grid-cols-12">
        <div className="col-span-12">
          <div className="flex justify-between items-center overflow-hidden">
            <h5 className="text-md font-semibold">Electronic Health Record</h5>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12">
        <div className="col-span-12">
          <div className="flex flex-row space-x-3 overflow-hidden pt-2">
            <div className="relative w-full">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10">
                <SearchOutlined />
              </div>
              <TextField
                fullWidth
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search text..."
                id="search-notes"
                className="pl-10"
                autoFocus={true}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-12">
          <div className="flex flex-col space-y-2 overflow-hidden pt-6">
            {entity !== null && (
              <div className="flex flex-row">
                <div className="flex flex-wrap gap-2">
                  {Object.keys(mappings).map((key) => {
                    if (
                      !!notesData &&
                      !!notesData[key] &&
                      notesData[key].length > 0
                    ) {
                      const isSelected = key === entity;

                      return (
                        <Button
                          key={key}
                          variant={isSelected ? "secondary" : "tertiary"}
                          title={
                            mappings[key as keyof typeof mappings]["label"]
                          }
                          onClick={() => handleChangeEntity(key)}
                          size="small"
                          value={key}
                        />
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            )}
            {entity !== null ? (
              entity === "clinical_notes" ? (
                <ClinicalNotes
                  entityData={entityData}
                  searchText={searchText}
                  currentNotesData={currentNotesData}
                  setCurrentNotesData={setCurrentNotesData}
                  currentOccurrenceIndex={currentOccurrenceIndex}
                  setCurrentOccurrenceIndex={setCurrentOccurrenceIndex}
                  textRef={textRef as React.RefObject<HTMLDivElement>}
                  relevantNotes={notesData["relevant_notes"] || []}
                  histories={[]}
                  onSaveObservation={async (observation: string) => {}}
                  onArchiveObservation={async (observationId: string) => {}}
                  isVolunteerDetailPage={false}
                />
              ) : (
                <Other
                  entityData={entityData}
                  searchText={searchText}
                  entity={entity}
                  currentOccurrenceIndex={currentOccurrenceIndex}
                  setCurrentOccurrenceIndex={setCurrentOccurrenceIndex}
                  textRef={textRef as React.RefObject<HTMLDivElement>}
                  histories={[]}
                  onSaveObservation={async (observation: string) => {}}
                  onArchiveObservation={async (observationId: string) => {}}
                  isVolunteerDetailPage={false}
                />
              )
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 mt-8 max-h-[350px] overflow-y-auto overflow-x-hidden pr-2 -mr-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
        <div className="col-span-12">
          {histories.length > 0 && (
            <div className="flex flex-col space-y-1 overflow-y-auto">
              <h6 className="text-lg font-bold">Researcher Observations</h6>
              {histories
                .filter((item) => item.display)
                .map((item, index) => {
                  const date = new Date(item.display_date);
                  const options: Intl.DateTimeFormatOptions = {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  };
                  const formattedDate = date.toLocaleDateString(
                    "en-GB",
                    options
                  );
                  return (
                    <div
                      key={index}
                      className="flex flex-col space-y-1 items-start border-2 border-border rounded p-2 relative pr-8"
                    >
                      <button
                        className="absolute top-4 right-4 w-4 h-4"
                        onClick={() => {
                          handleArchiveObservation(item.id);
                        }}
                        aria-label="Archive"
                        disabled={loadingId === item.id}
                      >
                        {loadingId === item.id ? (
                          <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <DeleteOutlined className="text-foreground text-base" />
                        )}
                      </button>
                      <div className="flex flex-col space-y-1">{item.text}</div>
                      <div className="flex flex-row space-x-1 items-center w-full">
                        <span className="text-xs text-muted-foreground">
                          {formattedDate}
                        </span>
                        <span className="text-muted-foreground">&middot;</span>
                        <span className="text-xs text-muted-foreground">
                          {item.user_name}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
        <div className="col-span-11">
          <div className="mt-8">
            <TextField
              id="outlined-multiline-static"
              fullWidth
              placeholder="Write observation here..."
              multiple
              rows={3}
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              className="mb-4"
            />
          </div>
        </div>
        <div className="col-span-1">
          <div className="mt-8 flex justify-center">
            <button
              aria-label="save-observation"
              className="text-green-600 hover:text-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleSaveObservation}
              disabled={isSavingObservation || !observation}
            >
              {isSavingObservation ? (
                <LoadingOutlined className="text-[#212121] text-xl animate-spin" />
              ) : (
                <SaveOutlined className="text-[#212121] text-xl" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientInformationModal;
