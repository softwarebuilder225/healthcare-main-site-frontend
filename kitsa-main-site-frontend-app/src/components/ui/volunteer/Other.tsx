/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { InboxOutlined } from "@ant-design/icons";
import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import {
  myVolunteersUpdateDetails,
  myVolunteersDownloadReport,
} from "@/app/api/volunteer";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import MedResultsTable from "./tables/MedResultsTable";
import ConditionsTable from "./tables/ConditionsTable";
import LabResultsTable from "./tables/LabResultsTable";
import CarePlansTable from "./tables/CarePlansTable";
import DigResultsTable from "./tables/DigResultsTable";
import DocumentsTable from "./tables/DocumentsTable";
import ProcedureResults from "./tables/ProcedureResults";
import MedAdminResultTable from "./tables/MedAdminResultTable";
import AllergyIntoleranceTable from "./tables/AllergyIntoleranceTable";
import VitalSignsTable from "./tables/VitalSignsTable";
import { DocumentResultItem } from "@/types/volunteers";

interface HistoryItem {
  id: string;
  display: boolean;
  display_date: string;
  text: string;
  user_name: string;
}

interface OtherNotesProps {
  entityData?: any[];
  searchText?: string;
  entity: string;
  currentOccurrenceIndex: number;
  setCurrentOccurrenceIndex: (index: number) => void;
  textRef: React.RefObject<HTMLDivElement>;
  histories: HistoryItem[];
  setHistories: (histories: HistoryItem[]) => void;
  selectedVid: number;
  isVolunteerDetailPage?: boolean;
}

const OtherNotes: React.FC<OtherNotesProps> = ({
  entityData,
  searchText,
  entity,
  currentOccurrenceIndex,
  setCurrentOccurrenceIndex,
  textRef,
  histories,
  setHistories,
  selectedVid,
  isVolunteerDetailPage = true,
}) => {
  const [isSavingObservation, setIsSavingObservation] = useState(false);
  const [observation, setObservation] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [downloadingDocs, setDownloadingDocs] = useState<string[]>([]);

  useEffect(() => {
    if (searchText && textRef.current) {
      const markElements = textRef.current.querySelectorAll("mark");
      if (markElements.length > 0) {
        setCurrentOccurrenceIndex(0);
        markElements[0].scrollIntoView({ behavior: "smooth", block: "center" });
        (markElements[0] as HTMLElement).style.backgroundColor = "#39e75f";
      }
    }
  }, [searchText, entityData]);

  useEffect(() => {
    if (textRef.current) {
      const markElements = textRef.current.querySelectorAll("mark");
      markElements.forEach((mark, index) => {
        (mark as HTMLElement).style.backgroundColor =
          index === currentOccurrenceIndex ? "#39e75f" : "yellow";
      });

      if (markElements[currentOccurrenceIndex]) {
        markElements[currentOccurrenceIndex].scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }, [currentOccurrenceIndex, entityData]);

  const handleObservationSave = async () => {
    setIsSavingObservation(true);
    try {
      const payload = { volunteer_id: selectedVid, observation: observation };
      const { data = {} } = await myVolunteersUpdateDetails({
        ...payload,
      });
      setObservation("");
      setHistories(data?.observations || []);
      showSuccessToast("Observation saved successfully");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save observation");
    } finally {
      setIsSavingObservation(false);
    }
  };

  const handleObservationArchive = async (id: string) => {
    setLoadingId(id);
    try {
      const payload = { volunteer_id: selectedVid, archive_observation: id };
      const { data = {} } = await myVolunteersUpdateDetails({
        ...payload,
      });
      setHistories(data?.observations || []);
      showSuccessToast("Observation archived successfully");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to archive observation");
    } finally {
      setLoadingId(null);
    }
  };

  const onOpenDocument = async (record: DocumentResultItem) => {
    if (!record.s3_key) {
      showErrorToast("Document key not found");
      return;
    }

    setDownloadingDocs([...downloadingDocs, record.s3_key]);

    try {
      const { data } = await myVolunteersDownloadReport({
        s3_key: record.s3_key,
      });
      const { presigned_url } = data;

      // Create a temporary anchor element and trigger click
      const link = document.createElement("a");
      link.href = presigned_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      console.error(err);
      showErrorToast("Failed to open document");
    }

    setDownloadingDocs(
      downloadingDocs.filter((item) => item === record.s3_key)
    );
  };

  const renderEntityData = (entity: string, entityData: any[]) => {
    switch (entity) {
      case "med_results":
        return <MedResultsTable data={entityData} searchText={searchText} />;

      case "con_results":
        return <ConditionsTable data={entityData} searchText={searchText} />;

      case "vs_results":
        return (
          <VitalSignsTable
            data={entityData}
            searchText={searchText}
            code={"Vital Sign Name"}
          />
        );

      case "lab_results":
        return (
          <LabResultsTable
            data={entityData}
            searchText={searchText}
            code={"Lab Result Name"}
          />
        );

      case "procedure_results":
        return <ProcedureResults data={entityData} searchText={searchText} />;

      case "med_admin_results":
        return (
          <MedAdminResultTable data={entityData} searchText={searchText} />
        );

      case "allergy_results":
        return (
          <AllergyIntoleranceTable data={entityData} searchText={searchText} />
        );

      case "care_plan_results":
        return <CarePlansTable data={entityData} searchText={searchText} />;

      case "dig_results":
        return <DigResultsTable data={entityData} searchText={searchText} />;

      case "doc_results":
        return (
          <DocumentsTable
            data={entityData}
            downloading={downloadingDocs}
            searchText={searchText}
            onClick={onOpenDocument}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full">
      <div
        className={`grid ${
          isVolunteerDetailPage ? "grid-cols-12 gap-6" : "grid-cols-12 gap-4"
        } pt-1 pl-0`}
      >
        <div
          className={`${isVolunteerDetailPage ? "col-span-9" : "col-span-12"}`}
        >
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 mt-1 sm:mt-0">
              <div className="space-y-3" ref={textRef}>
                {renderEntityData(entity, entityData || [])}
              </div>
            </div>
          </div>
        </div>
        {isVolunteerDetailPage && (
          <div className="col-span-3 pt-0 pl-4 mt-1 sm:mt-0">
            <div className="h-[300px] overflow-y-auto space-y-1">
              <h6 className="text-lg font-semibold">History</h6>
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
                    "en-US",
                    options
                  );
                  return (
                    <div
                      key={index}
                      className="flex flex-col space-y-1 items-start border-2 border-[#39e75f] rounded-lg p-2 relative mr-6"
                    >
                      <button
                        className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center disabled:opacity-50"
                        onClick={() => handleObservationArchive(item.id)}
                        disabled={loadingId === item.id}
                        aria-label="Archive"
                      >
                        {loadingId === item.id ? (
                          <div className="w-4 h-4 border-2 border-[#39e75f] border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <InboxOutlined className="text-[#39e75f] text-sm" />
                        )}
                      </button>
                      <div className="space-y-1">{item.text}</div>
                      <div className="flex justify-between w-full">
                        <span className="text-xs italic">{formattedDate}</span>
                        <span className="text-xs italic">
                          {item.user_name[0]}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
            <div className="mt-2 pr-3 space-y-1">
              <TextField
                id="outlined-multiline-static"
                fullWidth
                multiple={true}
                placeholder="Write observation here..."
                value={observation}
                rows={3}
                onChange={(e) => setObservation(e.target.value)}
                className="mb-1"
              />
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  title="Save"
                  onClick={handleObservationSave}
                  disabled={isSavingObservation || !observation}
                  className="flex items-center space-x-2"
                >
                  {isSavingObservation && (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  )}
                  <span>Save</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OtherNotes;
