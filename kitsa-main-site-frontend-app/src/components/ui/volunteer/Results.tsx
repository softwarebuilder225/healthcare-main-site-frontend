/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState, useRef } from "react";
import { SearchOutlined } from "@ant-design/icons";
import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import { myVolunteersUpdateDetails } from "@/app/api/volunteer";
import { showErrorToast } from "@/components/ui/Toast";
import ClinicalNotes from "./ClinicalNotes";
import OtherNotes from "./Other";
import { isSmo } from "@/hooks";

interface NotesData {
  [key: string]: any[] | string[] | undefined;
  relevant_notes?: string[];
}

interface VolunteerDetailResultsProps {
  selectedVid: string;
  volOrgID?: string;
  notesData: NotesData;
}

const VolunteerDetailResults: React.FC<VolunteerDetailResultsProps> = ({
  selectedVid,
  volOrgID,
  notesData,
}) => {
  const [histories, setHistories] = useState<any[]>([]);
  const [entity, setEntity] = useState<string | null>(null);
  const [entityData, setEntityData] = useState<any[]>([]);
  const [searchText, setSearchText] = useState("");
  const textRef = useRef<HTMLDivElement>(null);
  const [currentNotesData, setCurrentNotesData] = useState<any>({});
  const [currentOccurrenceIndex, setCurrentOccurrenceIndex] = useState(0);
  const [availableEntities, setAvailableEntities] = useState<string[]>([]);

  const extraPayload = isSmo() && volOrgID ? { org_id: volOrgID } : {};

  const mappings = {
    care_plan_results: { label: "Care Plans", component: OtherNotes },
    clinical_notes: { label: "Clinical Notes", component: ClinicalNotes },
    lb_results: { label: "Lab Results", component: OtherNotes },
    mh_results: { label: "Medical History", component: OtherNotes },
    par_results: { label: "Pathology Report", component: OtherNotes },
    dig_results: { label: "Diagnostic Reports", component: OtherNotes },
    med_results: { label: "Medications", component: OtherNotes },
    allergy_results: { label: "Allergy Intolerance", component: OtherNotes },
    med_admin_results: {
      label: "Medication Administrations",
      component: OtherNotes,
    },
    obs_results: { label: "Vital Signs", component: OtherNotes },
    lab_results: { label: "Lab results", component: OtherNotes },
    procedure_results: { label: "Procedures", component: OtherNotes },
    vs_results: { label: "Vital Signs", component: OtherNotes },
    con_results: { label: "Conditions", component: OtherNotes },
    proc_results: { label: "Procedures", component: OtherNotes },
    prob_results: { label: "Problems", component: OtherNotes },
    doc_results: { label: "Documents", component: OtherNotes },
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

  const updateVolunteerDetailsApi = async () => {
    try {
      const payload = { volunteer_id: selectedVid, list_observation: true };
      const responseData = await myVolunteersUpdateDetails({
        ...payload,
        ...extraPayload,
      });
      setHistories(responseData);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch volunteer details");
    }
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
        if (
          !!notesData &&
          !!notesData[key] &&
          Array.isArray(notesData[key]) &&
          notesData[key]!.length > 0
        ) {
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
        markElements[0].scrollIntoView({ behavior: "smooth", block: "center" });
        (markElements[0] as HTMLElement).style.backgroundColor = "#39e75f";
      }
    }
  }, [searchText]);

  const handleChangeEntity = (event: any, newAlignment: string) => {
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
          markElements[currentOccurrenceIndex + 1].scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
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
          markElements[currentOccurrenceIndex].scrollIntoView({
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
            let item = entityData[index];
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
            .map((item: any) => {
              return `${item.created} ${item.text_div}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "dig_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: any) => {
              return `${item.code_text} ${item.effective_date_time} ${item.issued} ${item.status}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "med_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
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
        }
      } else if (nextEntity === "obs_results" || nextEntity === "lab_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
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
        }
      } else if (nextEntity === "con_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: any) => {
              return `${item.verification_status_coding} ${item.code_coding} ${item.clinical_status_coding} ${item.onset_date_time}`;
            })
            .join("\n")
            .toLowerCase()
            .includes(searchText.toLowerCase());
        }
      } else if (nextEntity === "allergy_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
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
        }
      } else if (nextEntity === "procedure_results") {
        const entityData = notesData[nextEntity];
        if (entityData) {
          highlightedText = entityData
            .map((item: any) => {
              return `${item.status} ${item.code_text} ${item.subject_reference} ${item.subject_display} ${item.performed_date_time}`;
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
    <>
      <div className="flex flex-row space-x-3 overflow-hidden">
        <div className="relative">
          <SearchOutlined className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 z-10" />
          <TextField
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
      <div className="flex flex-col space-y-1 overflow-hidden mt-4">
        {entity !== null && (
          <div>
            <div className="flex flex-row gap-2 flex-wrap mb-2">
              {Object.keys(mappings).map((key) => {
                if (
                  !!notesData &&
                  !!notesData[key] &&
                  Array.isArray(notesData[key]) &&
                  notesData[key]!.length > 0
                ) {
                  const isSelected = key === entity;

                  return (
                    <Button
                      key={key}
                      variant={isSelected ? "secondary" : "tertiary"}
                      title={mappings[key as keyof typeof mappings]["label"]}
                      onClick={() => handleChangeEntity(null, key)}
                      size="small"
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
              selectedVid={selectedVid}
              extraPayload={extraPayload}
              isVolunteerDetailPage={true}
            />
          ) : (
            <OtherNotes
              entityData={entityData}
              searchText={searchText}
              entity={entity}
              currentOccurrenceIndex={currentOccurrenceIndex}
              setCurrentOccurrenceIndex={setCurrentOccurrenceIndex}
              textRef={textRef as React.RefObject<HTMLDivElement>}
              histories={histories}
              setHistories={setHistories}
              selectedVid={selectedVid}
              extraPayload={extraPayload}
              isVolunteerDetailPage={true}
            />
          )
        ) : null}
      </div>
    </>
  );
};

export default VolunteerDetailResults;
