/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState, useRef } from "react";
import { InboxOutlined } from "@ant-design/icons";
import HighlightWithinTextarea from "react-highlight-within-textarea";
import MainCard from "@/components/ui/MainCard";
import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import { myVolunteersUpdateDetails } from "@/app/api/volunteer";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

interface ClinicalNotesData {
  clinical_notes_date?: string;
  clinical_notes_text?: string;
  clinical_notes_display_id?: string;
}

interface HistoryItem {
  id: string;
  display: boolean;
  display_date: string;
  text: string;
  user_name: string;
}

interface ClinicalNotesProps {
  entityData?: ClinicalNotesData[];
  searchText?: string;
  currentNotesData?: ClinicalNotesData;
  setCurrentNotesData: (data: ClinicalNotesData) => void;
  currentOccurrenceIndex: number;
  setCurrentOccurrenceIndex: (index: number) => void;
  textRef: React.RefObject<HTMLDivElement>;
  relevantNotes?: string[];
  histories: HistoryItem[];
  setHistories: (histories: HistoryItem[]) => void;
  selectedVid: string;
  extraPayload?: any;
  isVolunteerDetailPage?: boolean;
}

const ClinicalNotes: React.FC<ClinicalNotesProps> = ({
  entityData,
  searchText,
  currentNotesData,
  setCurrentNotesData,
  currentOccurrenceIndex,
  setCurrentOccurrenceIndex,
  textRef,
  relevantNotes,
  histories,
  setHistories,
  selectedVid,
  extraPayload,
  isVolunteerDetailPage = true,
}) => {
  const [isSavingObservation, setIsSavingObservation] = useState(false);
  const [observation, setObservation] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    if (searchText && textRef.current) {
      const markElements = textRef.current.querySelectorAll("mark");
      if (markElements.length > 0) {
        setCurrentOccurrenceIndex(0);
        markElements[0].scrollIntoView({ behavior: "smooth", block: "center" });
        (markElements[0] as HTMLElement).style.backgroundColor = "#39e75f";
      }
    }
  }, [searchText, currentNotesData]);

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
  }, [currentOccurrenceIndex, currentNotesData]);

  const formatText = (noteData?: ClinicalNotesData) => {
    if (!noteData) return "";
    const {
      clinical_notes_date: noteDate,
      clinical_notes_text: noteText = "",
    } = noteData;
    const text = noteDate
      ? `Date: ${noteDate.substr(0, 10)}\n${noteText}`
      : noteText;
    return text?.replace(/\n{3,}/g, "\n\n") || "";
  };

  const handleObservationSave = async () => {
    setIsSavingObservation(true);
    try {
      const payload = { volunteer_id: selectedVid, observation: observation };
      const responseData = await myVolunteersUpdateDetails({
        ...payload,
        ...extraPayload,
      });
      setObservation("");
      setHistories(responseData);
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
      const responseData = await myVolunteersUpdateDetails({
        ...payload,
        ...extraPayload,
      });
      setHistories(responseData);
      showSuccessToast("Observation archived successfully");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to archive observation");
    } finally {
      setLoadingId(null);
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
          {isVolunteerDetailPage ? (
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-4 md:col-span-2 pl-0">
                {entityData && (
                  <div className="max-h-[500px] overflow-y-auto overflow-x-hidden">
                    <div className="grid grid-cols-6 gap-1">
                      {entityData.map((item, index) => (
                        <div key={index} className="col-span-1">
                          <button
                            className={`w-full px-2 py-1 text-xs rounded-full transition-colors ${
                              relevantNotes &&
                              relevantNotes.includes(
                                item.clinical_notes_display_id || ""
                              )
                                ? "bg-[#39e75f] text-white"
                                : "bg-[#e6fffb] text-[#13c2c2]"
                            } ${
                              currentNotesData?.clinical_notes_display_id ===
                              item.clinical_notes_display_id
                                ? "border border-gray-500"
                                : ""
                            }`}
                            onClick={() => setCurrentNotesData(item)}
                          >
                            {item.clinical_notes_display_id}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="col-span-12 sm:col-span-8 md:col-span-10 mt-1 sm:mt-0">
                <div className="space-y-3">
                  <div
                    className="max-h-[500px] overflow-y-auto bg-gray-100"
                    ref={textRef}
                  >
                    <MainCard>
                      <HighlightWithinTextarea
                        highlight={searchText || null}
                        value={formatText(currentNotesData)}
                        readOnly={true}
                      />
                    </MainCard>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12">
                {entityData && (
                  <div className="max-h-[200px] overflow-y-auto overflow-x-hidden mb-1">
                    <div className="grid grid-cols-6 gap-1">
                      {entityData
                        .slice()
                        .sort(
                          (a, b) =>
                            parseInt(a.clinical_notes_display_id || "0") -
                            parseInt(b.clinical_notes_display_id || "0")
                        )
                        .map((item, index) => (
                          <div key={index} className="col-span-1">
                            <button
                              className={`w-full px-2 py-1 text-xs rounded-full transition-colors ${
                                relevantNotes &&
                                relevantNotes.includes(
                                  item.clinical_notes_display_id || ""
                                )
                                  ? "bg-[#39e75f] text-white"
                                  : "bg-[#e6fffb] text-[#13c2c2]"
                              } ${
                                currentNotesData?.clinical_notes_display_id ===
                                item.clinical_notes_display_id
                                  ? "border border-gray-500"
                                  : ""
                              }`}
                              onClick={() => setCurrentNotesData(item)}
                            >
                              {item.clinical_notes_display_id}
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="col-span-12">
                <div className="space-y-3">
                  <div
                    className="max-h-[500px] overflow-y-auto bg-gray-100"
                    ref={textRef}
                  >
                    <MainCard>
                      <HighlightWithinTextarea
                        highlight={searchText || null}
                        value={formatText(currentNotesData)}
                        readOnly={true}
                      />
                    </MainCard>
                  </div>
                </div>
              </div>
            </div>
          )}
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
            <div className="flex-1 mt-2 pr-3 space-y-1">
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

export default ClinicalNotes;
