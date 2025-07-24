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
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ClinicalNotes from "@/components/ui/volunteer/ClinicalNotes";
import Other from "@/components/ui/volunteer/Other";

// API
import { myVolunteersUpdateDetails } from "@/app/api/volunteer";

interface PatientInformationModalProps {
  orgId?: string;
  selectedVid?: string;
  notesData: any;
}

const PatientInformationModal: React.FC<PatientInformationModalProps> = ({
  orgId,
  selectedVid,
  notesData,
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

  const [availableEntities, setAvailableEntities] = useState<string[]>([]);

  // const extraPayload =
  //   user?.active_connection?.active_org_type === "smo" && orgId
  //     ? { org_id: orgId }
  //     : {};
  const extraPayload = {};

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
    if (selectedVid) {
      updateVolunteerDetailsApi();
    }
  }, [selectedVid]);

  const updateVolunteerDetailsApi = () => {
    if (!selectedVid) return;

    let payload = { volunteer_id: selectedVid, list_observation: true };

    myVolunteersUpdateDetails({ ...payload, ...extraPayload })
      .then((responseData) => {
        setHistories(responseData);
      })
      .catch((err) => {
        showErrorToast(err.message || "Failed to fetch volunteer details");
      });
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

  const moveToNextTab = () => {
    if (!entity) return;

    let currentIndex = availableEntities.indexOf(entity);
    let nextIndex = (currentIndex + 1) % availableEntities.length;
    while (nextIndex !== currentIndex) {
      let nextEntity = availableEntities[nextIndex];

      let highlightedText = false;
      let currentTabIndex = 0;

      if (nextEntity === "clinical_notes") {
        for (let index = 0; index < notesData[nextEntity].length; index++) {
          let item = notesData[nextEntity][index];
          highlightedText = item.clinical_notes_text
            .toLowerCase()
            .includes(searchText.toLowerCase());
          if (highlightedText) {
            currentTabIndex = index;
            break;
          }
        }
      } else if (nextEntity === "care_plan_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.created} ${item.text_div}`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else if (nextEntity === "dig_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.code_text} ${item.effective_date_time} ${item.issued} ${item.status}`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else if (nextEntity === "med_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.med_start_date} ${item.med_end_date} ${
              item.med_code
            } ${item.med_name} ${formatDosageInstructions(item.med_dosage)} ${
              item.med_status
            }`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else if (nextEntity === "obs_results" || nextEntity === "lab_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.code_coding} ${item.effective_date_time ?? ""} ${
              item.category
            } ${item.status} ${item.value_quantity_unit ?? ""} ${
              item.value_quantity_code ?? ""
            } ${item.value_quantity_value ?? ""} ${item.doc_reference ?? ""}`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else if (nextEntity === "con_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.verification_status_coding} ${item.code_coding} ${item.clinical_status_coding} ${item.onset_date_time}`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else if (nextEntity === "allergy_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${
              Array.isArray(item.clinical_status_coding)
                ? item.clinical_status_coding
                    .map(({ code }: any) => code)
                    .join(",")
                : ""
            } ${item.criticality} ${item.code_text}`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else if (nextEntity === "procedure_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.status} ${item.code_text} ${item.subject_reference} ${item.subject_display} ${item.performed_date_time}`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else if (nextEntity === "doc_ref_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.date} ${item.type_coding} ${item.data} ${item.context_period_start} ${item.context_period_end} ${item.status}`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else if (nextEntity === "med_admin_results") {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.medication} ${formatDosage(item.dosage)} ${
              item.recorded
            }`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      } else {
        highlightedText = notesData[nextEntity]
          .map((item: any) => {
            return `${item.code ?? ""}`;
          })
          .join("\n")
          .toLowerCase()
          .includes(searchText.toLowerCase());
      }

      if (highlightedText) {
        setEntity(nextEntity);
        setEntityData(notesData[nextEntity]);
        if (nextEntity === "clinical_notes") {
          setCurrentNotesData(notesData[nextEntity][currentTabIndex]);
        }
        setCurrentOccurrenceIndex(0);
        setSearchText((prev) => prev);
        break;
      }
      nextIndex = (nextIndex + 1) % availableEntities.length;
    }
    if (nextIndex === currentIndex) {
      setCurrentOccurrenceIndex(0);
      setCurrentNotesData(notesData[availableEntities[currentIndex]][0]);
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

  const handleObservationSave = () => {
    if (!selectedVid) return;

    setIsSavingObservation(true);
    let payload = { volunteer_id: selectedVid, observation: observation };
    myVolunteersUpdateDetails({ ...payload, ...extraPayload })
      .then((responseData) => {
        setObservation("");
        setHistories(responseData);
        showSuccessToast("Observation saved successfully");
      })
      .catch((err) => {
        showErrorToast(err.message || "Failed to save observation");
      })
      .finally(() => {
        setIsSavingObservation(false);
      });
  };

  const handleObservationArchive = (id: string) => {
    if (!selectedVid) return;

    setLoadingId(id);
    let payload = { volunteer_id: selectedVid, archive_observation: id };
    myVolunteersUpdateDetails({ ...payload, ...extraPayload })
      .then((responseData) => {
        setHistories(responseData);
        showSuccessToast("Observation archived successfully");
      })
      .catch((err) => {
        showErrorToast(err.message || "Failed to archive observation");
      })
      .finally(() => {
        setLoadingId(null);
      });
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
                          variant={isSelected ? "secondary" : "quaternary"}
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
                  histories={histories}
                  setHistories={setHistories}
                  selectedVid={selectedVid || ""}
                  extraPayload={extraPayload}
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
                  histories={histories}
                  setHistories={setHistories}
                  selectedVid={selectedVid || ""}
                  extraPayload={extraPayload}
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
                      className="flex flex-col space-y-1 items-start border-2 border-gray-200 rounded p-2 relative pr-8"
                    >
                      <button
                        className="absolute top-4 right-4 w-4 h-4"
                        onClick={() => handleObservationArchive(item.id)}
                        aria-label="Archive"
                        disabled={loadingId === item.id}
                      >
                        {loadingId === item.id ? (
                          <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <DeleteOutlined className="text-gray-800 text-base" />
                        )}
                      </button>
                      <div className="flex flex-col space-y-1">{item.text}</div>
                      <div className="flex flex-row space-x-1 items-center w-full">
                        <span className="text-xs text-gray-500">
                          {formattedDate}
                        </span>
                        <span className="text-gray-500">&middot;</span>
                        <span className="text-xs text-gray-500">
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
              onClick={handleObservationSave}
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
