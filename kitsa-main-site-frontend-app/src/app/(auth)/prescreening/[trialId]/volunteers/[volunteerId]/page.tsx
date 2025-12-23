"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  RightOutlined,
  DownOutlined,
  EditOutlined,
  LoadingOutlined,
  InfoCircleOutlined,
  CaretDownOutlined,
} from "@ant-design/icons";

// UI components
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Chip from "@/components/ui/Chip";
import { showSuccessToast } from "@/components/ui/Toast";

// Modals
import ProfileModal from "@/components/ui/prescreening/details/modal/Profile";
import FeedbackModal from "@/components/ui/prescreening/details/modal/Feedback";
import QueryInfoModal from "@/components/ui/prescreening/details/modal/QueryInfo";
import WeightInfoModal from "@/components/ui/prescreening/details/modal/WeightInfo";
import VerifiedDropdown from "@/components/ui/prescreening/details/modal/VerifiedDropdown";

// EHR Component
import Ehr from "@/components/ui/prescreening/details/Ehr";

// API
import { getPrescreeningDetails } from "@/app/api/pre-screening";
import {
  getSmartMatchDetail,
  updateSmartMatchStageStatus,
  updateSmartMatchDetails,
} from "@/app/api/pre-screening/smartmatch";
import { filterPrescreeningTrials } from "@/app/api/pre-screening";
import { SmartMatchDetails, Stage, StageStatus } from "@/types/smartmatch";
import { weightOptions } from "@/constants/prescreening";
import Spin from "@/components/ui/Spin";
import { PreScreeningDetails } from "@/types/prescreenings";
import SmartMatchSimpleCriteriaCard from "@/components/ui/prescreening/smartmatch/SmartMatchSimpleCriteriaCard";
import { getVolunteersDetails } from "@/app/api/volunteer";
import { VolunteerDetails } from "@/types/volunteers";

const SmartMatchDetailPage = ({
  params,
}: {
  params: {
    trialId: number;
    volunteerId: number;
  };
}) => {
  const router = useRouter();

  const { trialId, volunteerId } = params;

  const [loaded, setLoaded] = useState(true);
  const [smartmatchDetailData, setSmartmatchDetailData] =
    useState<SmartMatchDetails | null>(null);
  const [windowHeight, setWindowHeight] = useState(800);
  const [preScreening, setPreScreening] = useState<PreScreeningDetails | null>(
    null
  );

  // Modal states
  const [profileOpen, setProfileOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [queryInfoOpen, setQueryInfoOpen] = useState(false);
  const [weightInfoOpen, setWeightInfoOpen] = useState(false);

  // Status dropdown state
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  const [queryInfo, setQueryInfo] = useState({});
  const [volunteerDetails, setVolunteerDetails] =
    useState<VolunteerDetails | null>(null);

  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [editableNotes, setEditableNotes] = useState<Record<string, boolean>>(
    {}
  );

  const [smartMatchScore, setSmartMatchScore] = useState(0);
  const [currentStageStatus, setCurrentStageStatus] =
    useState<StageStatus | null>(null);
  const [stageStatuses, setStageStatuses] = useState<StageStatus[]>([]);

  const [verifiedStatus, setVerifiedStatus] = useState<Record<string, string>>(
    {}
  );
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});
  const [feedbackKey, setFeedbackKey] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [isSavingAndNexting, setIsSavingAndNexting] = useState(false);

  const evaluationOptions = [
    { label: "Met", value: "met" },
    { label: "Unmet", value: "unmet" },
    { label: "Unprocessed", value: "unprocessed" },
    { label: "Undetermined", value: "undetermined" },
  ];

  interface Criteria {
    criteria_id: number;
    verified: string;
    notes: string;
    rating: number;
    feedback: string;
  }

  // API functions
  const smartmatchDetailApi = async () => {
    if (!volunteerId) {
      console.error("Missing required parameters");
      return;
    }

    try {
      const responseData = await getSmartMatchDetail(trialId, volunteerId);
      setSmartmatchDetailData(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch SmartMatch details");
    }
  };

  useEffect(() => {
    const fetchTrialDetails = async () => {
      try {
        const { data } = await getPrescreeningDetails(trialId);
        setPreScreening(data);
      } catch (err: any) {
        console.error(err?.message || "Failed to fetch trial details");
      }
    };

    if (trialId) {
      fetchTrialDetails();
    }
  }, [trialId]);

  const volunteerInfoApi = async () => {
    try {
      const { data } = await getVolunteersDetails(volunteerId);
      setVolunteerDetails(data);
    } catch (err: any) {
      console.error(err.message || "Failed to fetch volunteer info");
    }
  };

  const smartmatchStageStatusUpdateApi = async (
    stageId: string,
    stageStatusId: string
  ) => {
    if (!volunteerId) {
      console.error("Missing required parameters");
      return;
    }

    setLoaded(false);
    let payload: any = {
      trial_id: trialId,
      volunteer_id: volunteerId,
      stage_id: stageId,
      stage_status_id: stageStatusId,
    };

    if (!stageStatusId) {
      payload = { ...payload, reset_stage_status: true };
    }

    try {
      const { data, message, status } = await updateSmartMatchStageStatus(
        payload
      );
      if (status === "success") {
        const { current_stage_status_id } = data;

        const found = stageStatuses.find(
          (item) => item.stage_status_id === current_stage_status_id
        );
        if (found) {
          setCurrentStageStatus(found);
        }
        showSuccessToast(message);
      } else {
        console.error(
          "Something went wrong. Check the output: ",
          data,
          status,
          message
        );
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to udpate stage status");
    } finally {
      setLoaded(true);
    }
  };

  // Event handlers
  const handleExpandRow = (criteriaId: string) => {
    setExpandedRows((prev) => ({
      ...prev,
      [criteriaId]: !prev[criteriaId],
    }));
  };

  const handleProfileModalOpen = async () => {
    setProfileOpen(true);
  };

  const handleChangeVerifiedCheckbox = (key: string, value: string) => {
    setVerifiedStatus({ ...verifiedStatus, [key]: value });
  };

  const handleChangeNotes = (key: string, value: string) => {
    setNotes({ ...notes, [key]: value });
  };

  const handleChangeRating = (key: string, newRating: number) => {
    const ratingValue = newRating ? parseInt(newRating.toString(), 10) : 0;
    setRatings({ ...ratings, [key]: ratingValue });
  };

  const handleOpenFeedbackModal = (key: string) => {
    setFeedbackKey(key);
    setFeedbackOpen(true);
  };

  const handleOpenQueryInfoModal = (item: any) => {
    setQueryInfo(item);
    setQueryInfoOpen(true);
  };

  const handleOpenWeightInfoModal = () => {
    setWeightInfoOpen(true);
  };

  const getWeight = (criteriaWeight: number) => {
    return weightOptions.find(
      (option) => option.id === criteriaWeight.toString()
    );
  };

  const handleChangeSave = async () => {
    setIsSaving(true);

    const gender = {
      verified: verifiedStatus["gender"],
      notes: notes["gender"] || "",
    };
    const maxAge = {
      verified: verifiedStatus["maximum_age"],
      notes: notes["maximum_age"] || "",
    };
    const minAge = {
      verified: verifiedStatus["minimum_age"],
      notes: notes["minimum_age"] || "",
    };

    const inclusionCriteria: Criteria[] = [];
    const exclusionCriteria: Criteria[] = [];

    Object.entries(notes).forEach(([key, value]) => {
      if (key.includes("inclusion")) {
        const criteria_id = key.split("-")[1];
        inclusionCriteria.push({
          criteria_id: parseInt(criteria_id),
          verified: verifiedStatus[key],
          notes: value || "",
          rating: ratings[key] || 0,
          feedback: feedbacks[key] || "",
        });
      } else if (key.includes("exclusion")) {
        const criteria_id = key.split("-")[1];
        exclusionCriteria.push({
          criteria_id: parseInt(criteria_id),
          verified: verifiedStatus[key],
          notes: value || "",
          rating: ratings[key] || 0,
          feedback: feedbacks[key] || "",
        });
      }
    });

    const updatedData = {
      trial_id: trialId,
      volunteer_id: volunteerId,
      smart_match_details: {
        gender,
        maximum_age: maxAge,
        minimum_age: minAge,
        exclusion: exclusionCriteria,
        inclusion: inclusionCriteria,
      },
    };

    try {
      const { data } = await updateSmartMatchDetails(updatedData);
      setSmartmatchDetailData(data);
      if ("smart_match_score" in data) {
        setSmartMatchScore(data?.smart_match_score);
      }
      showSuccessToast("Data saved successfully");
    } catch (err: any) {
      console.error(err.message || "Failed to save data");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangeSaveAndNext = async () => {
    if (!volunteerId) {
      console.error("Missing required parameters");
      return;
    }

    try {
      setIsSavingAndNexting(true);
      await handleChangeSave();

      const payload = {
        trial_id: trialId,
        get_next_volunteer_id: volunteerId,
      };

      const { data = {} } = await filterPrescreeningTrials(payload);
      const { volunteer_id } = data as { volunteer_id?: string };

      if (!volunteer_id) {
        console.error("No next volunteer found");
      } else {
        router.push(`/prescreening/${trialId}/volunteers/${volunteer_id}`);
      }
    } catch (error: any) {
      console.error(error.message || "Failed to save and navigate");
    } finally {
      setIsSavingAndNexting(false);
    }
  };

  // Effects
  useEffect(() => {
    const handleResize = () => {
      setWindowHeight(window.innerHeight);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let isMounted = true; // Prevent state updates after unmount

    const fetchData = async () => {
      try {
        setLoaded(false);

        // Run both requests in parallel for better performance
        await Promise.all([smartmatchDetailApi(), volunteerInfoApi()]);
      } catch (error) {
        console.error("Error fetching data:", error);
        // Optionally set an error state here
      } finally {
        if (isMounted) setLoaded(true);
      }
    };

    fetchData();

    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, [trialId, volunteerId]);

  useEffect(() => {
    if (!smartmatchDetailData) {
      return;
    }
    setSmartMatchScore(smartmatchDetailData.smart_match_score || 0);

    if (smartmatchDetailData.smart_match_workflow?.smart_match) {
      setStageStatuses(
        smartmatchDetailData.smart_match_workflow.smart_match.stage_status || []
      );

      const found =
        smartmatchDetailData.smart_match_workflow.smart_match.stage_status.find(
          (item) =>
            item.stage_status_id === smartmatchDetailData.stage_status_id
        );

      if (found) {
        setCurrentStageStatus(found);
      }
    }

    // Initialize verified data
    const initVerifiedData: Record<string, string> = {
      gender: smartmatchDetailData?.gender?.verified || "not-verified",
      minimum_age:
        smartmatchDetailData?.minimum_age?.verified || "not-verified",
      maximum_age:
        smartmatchDetailData?.maximum_age?.verified || "not-verified",
    };

    const initNotes: Record<string, string> = {
      gender: smartmatchDetailData?.gender?.notes || "",
      minimum_age: smartmatchDetailData?.minimum_age?.notes || "",
      maximum_age: smartmatchDetailData?.maximum_age?.notes || "",
    };

    const initRatings: Record<string, number> = {};
    const initFeedbacks: Record<string, string> = {};

    smartmatchDetailData?.inclusion?.forEach((item: any) => {
      initVerifiedData[`inclusion-${item?.criteria_id}`] =
        item?.verified || "not-verified";
      initNotes[`inclusion-${item?.criteria_id}`] = item?.notes || "";
      initRatings[`inclusion-${item?.criteria_id}`] = item?.rating || 0;
      initFeedbacks[`inclusion-${item?.criteria_id}`] = item?.feedback || "";
    });

    smartmatchDetailData?.exclusion?.forEach((item: any) => {
      initVerifiedData[`exclusion-${item?.criteria_id}`] =
        item?.verified || "not-verified";
      initNotes[`exclusion-${item?.criteria_id}`] = item?.notes || "";
      initRatings[`exclusion-${item?.criteria_id}`] = item?.rating || 0;
      initFeedbacks[`exclusion-${item?.criteria_id}`] = item?.feedback || "";
    });

    setVerifiedStatus(initVerifiedData);
    setNotes(initNotes);
    setRatings(initRatings);
    setFeedbacks(initFeedbacks);
  }, [smartmatchDetailData]);

  // Close status dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(event.target as Node)
      ) {
        setStatusDropdownOpen(false);
      }
    }
    if (statusDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [statusDropdownOpen]);

  const handleStatusSelect = async (newValue: string) => {
    if (currentStageStatus && newValue === currentStageStatus.stage_status_id) {
      setStatusDropdownOpen(false);
      return;
    }

    setStatusSaving(true);
    try {
      await smartmatchStageStatusUpdateApi("smart_match", newValue);
      setStatusDropdownOpen(false);
    } catch (error: any) {
      console.error(error?.message || "Failed to update status");
    } finally {
      setStatusSaving(false);
    }
  };

  if (!loaded) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  const breadcrumbLinks = preScreening
    ? [
        { title: "My PreScreenings", to: "/prescreening" },
        {
          title: preScreening.trial_identifier,
          to: `/prescreening/${trialId}`,
        },
      ]
    : [{ title: "My PreScreenings", to: "/prescreening" }];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs heading="Volunteer Details" links={breadcrumbLinks} />
        <div className="min-w-[800px]">
          <div className="grid grid-cols-12 gap-4">
            {/* Header Section */}
            <div className="col-span-12 lg:col-span-4">
              <div className="flex flex-col">
                {smartmatchDetailData?.display_name && (
                  <div className="flex flex-row">
                    <h3 className="text-base font-medium text-gray-900 flex items-center whitespace-nowrap overflow-hidden text-ellipsis">
                      {smartmatchDetailData?.display_name}
                    </h3>
                  </div>
                )}
                {smartmatchDetailData?.volunteer_age &&
                  smartmatchDetailData?.volunteer_gender && (
                    <div className="flex flex-row items-center">
                      <span className="text-md font-normal">Age: </span>
                      <span className="text-md font-semibold">
                        {smartmatchDetailData?.volunteer_age}
                      </span>
                      <span className="text-md font-normal ml-6">Gender: </span>
                      <span className="text-md font-semibold">
                        {smartmatchDetailData?.volunteer_gender}
                      </span>
                      <Button
                        variant="tertiary"
                        title="Profile"
                        className="ml-6"
                        onClick={handleProfileModalOpen}
                      />
                    </div>
                  )}
              </div>
            </div>

            {/* Score and Status Section */}
            <div className="col-span-12 lg:col-span-4">
              <div className="flex flex-col space-y-3 mt-2">
                <div className="flex flex-col lg:flex-row space-y-1 lg:space-y-0 lg:space-x-1 items-center justify-center">
                  <div className="flex flex-row">
                    <span className="text-sm font-normal">
                      SmartMatch Score: <strong>{smartMatchScore}</strong>
                    </span>
                  </div>
                  <div className="flex flex-row items-center">
                    <span className="text-sm font-normal">Status:</span>
                    <div
                      className="ml-2 min-w-[180px] relative"
                      ref={statusDropdownRef}
                    >
                      <button
                        type="button"
                        className={`w-full flex items-center justify-between px-2 py-1 rounded-lg bg-white focus:ring-2 focus:ring-blue-400 focus:outline-none transition min-h-[38px] ${
                          statusDropdownOpen ? "ring-2 ring-blue-400" : ""
                        }`}
                        onClick={() =>
                          !statusSaving && setStatusDropdownOpen((v) => !v)
                        }
                        disabled={statusSaving}
                        tabIndex={0}
                      >
                        <span>
                          <Chip
                            status={
                              currentStageStatus?.stage_status_type ||
                              "not_started"
                            }
                            label={
                              currentStageStatus?.stage_status_title ||
                              "No Status Assigned"
                            }
                          />
                        </span>
                        <span className="ml-2 flex items-center">
                          {statusSaving ? (
                            <LoadingOutlined className="animate-spin" />
                          ) : (
                            <CaretDownOutlined
                              className={`transition-transform ${
                                statusDropdownOpen ? "rotate-180" : ""
                              }`}
                            />
                          )}
                        </span>
                      </button>
                      {statusDropdownOpen && !statusSaving && (
                        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg py-2 max-h-60 overflow-auto animate-fade-in">
                          <button
                            type="button"
                            className={`w-full flex items-center px-3 py-1.5 hover:bg-gray-50 focus:bg-gray-100 transition text-left ${
                              !currentStageStatus ? "bg-blue-50" : ""
                            }`}
                            onClick={() => handleStatusSelect("")}
                            tabIndex={0}
                          >
                            <Chip status="not_started" label="None" />
                          </button>
                          {stageStatuses.map((statusItem: StageStatus, idx) => (
                            <button
                              key={idx}
                              type="button"
                              className={`w-full flex items-center px-3 py-1.5 hover:bg-gray-50 focus:bg-gray-100 transition text-left ${
                                currentStageStatus?.stage_status_id ===
                                statusItem.stage_status_id
                                  ? "bg-blue-50"
                                  : ""
                              }`}
                              onClick={() =>
                                handleStatusSelect(statusItem.stage_status_id)
                              }
                              tabIndex={0}
                            >
                              <Chip
                                status={
                                  statusItem.stage_status_type || "not_started"
                                }
                                label={
                                  statusItem.stage_status_title ||
                                  "Unknown Status"
                                }
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons Section */}
            <div className="col-span-12 lg:col-span-4 flex flex-col justify-center">
              <div className="flex space-x-2 justify-end w-full">
                <Button
                  variant="tertiary"
                  title="Save"
                  onClick={handleChangeSave}
                  disabled={isSaving || isSavingAndNexting}
                  endIcon={isSaving ? <LoadingOutlined /> : undefined}
                />
                <Button
                  variant="secondary"
                  title="Save & Next"
                  onClick={handleChangeSaveAndNext}
                  disabled={isSaving || isSavingAndNexting}
                  endIcon={isSavingAndNexting ? <LoadingOutlined /> : undefined}
                />
              </div>
              <div className="flex flex-col space-y-1 justify-end w-full mt-2">
                {smartmatchDetailData?.last_updated_user_id &&
                  smartmatchDetailData?.last_updated_display_date && (
                    <div className="flex flex-row justify-end w-full">
                      <span className="text-xs inline">Last Updated: </span>
                      <span className="text-xs inline">
                        {`${smartmatchDetailData?.last_updated_user_id} ${smartmatchDetailData?.last_updated_display_date}`}
                      </span>
                    </div>
                  )}
              </div>
            </div>

            {/* Main Content Section */}
            <div
              className="col-span-12 lg:col-span-8"
              style={{
                maxHeight: `${windowHeight * 1.2}px`,
                overflowY: "auto",
              }}
            >
              {/* Inclusion Criteria */}
              <div className="mb-4">
                <h2 className="text-md font-bold mb-2">Inclusion Criteria</h2>
                <div className="border-t border-b border-gray-200 py-2 px-5 bg-[#F6F6F6]">
                  <div className="flex">
                    <div className="w-[4.17%]"></div>
                    <div className="w-[8.33%] flex items-center">
                      <span className="text-sm font-bold text-[#212121]">
                        Weights
                      </span>
                      <button
                        onClick={handleOpenWeightInfoModal}
                        className="ml-1"
                      >
                        <InfoCircleOutlined />
                      </button>
                    </div>
                    <div className="w-[33.33%] flex items-center">
                      <span className="text-sm font-bold text-[#212121]">
                        Inclusion Criteria
                      </span>
                    </div>
                    <div className="w-[37.5%] flex items-center">
                      <span className="text-sm font-bold text-[#212121]">
                        SmartMatch Details
                      </span>
                    </div>
                    <div className="w-[16.67%] flex items-center justify-center">
                      <span className="text-sm font-bold text-[#212121]">
                        Evaluation
                      </span>
                    </div>
                  </div>
                </div>

                {smartmatchDetailData?.inclusion ? (
                  smartmatchDetailData.inclusion.map((item: any) => (
                    <MainCard
                      key={item?.criteria_display_id}
                      className="p-[20px] my-1"
                      border={true}
                    >
                      <div className="flex font-normal text-sm">
                        <div className="w-[4.17%] flex items-center">
                          <button
                            onClick={() => handleExpandRow(item?.criteria_id)}
                          >
                            {expandedRows[item?.criteria_id] ? (
                              <DownOutlined className="text-xs" />
                            ) : (
                              <RightOutlined className="text-xs" />
                            )}
                          </button>
                        </div>

                        <div className="w-[8.33%] pt-1 flex items-center">
                          <Chip
                            label={getWeight(item?.criteria_weight)?.label}
                            className="text-xs"
                            style={{
                              backgroundColor: getWeight(item?.criteria_weight)
                                ?.backgroundColor,
                              color: getWeight(item?.criteria_weight)?.color,
                              borderRadius: getWeight(item?.criteria_weight)
                                ?.borderRadius,
                            }}
                          />
                        </div>

                        <div className="w-[33.33%] pt-1">
                          <div>
                            <p
                              className={`${
                                expandedRows[item?.criteria_id]
                                  ? ""
                                  : "line-clamp-3"
                              } pr-2`}
                            >
                              {item?.criteria_display_id}.{item?.criteria_text}
                            </p>
                            {expandedRows[item?.criteria_id] && (
                              <div className="relative mt-4 pr-4">
                                <button
                                  className="absolute right-3 top-[-10px] z-10"
                                  onClick={() => {
                                    setEditableNotes({
                                      ...editableNotes,
                                      [`inclusion-${item?.criteria_id}`]: true,
                                    });
                                  }}
                                >
                                  <EditOutlined />
                                </button>
                                <TextField
                                  fullWidth
                                  multiple
                                  placeholder="Notes"
                                  rows={2}
                                  value={
                                    notes[`inclusion-${item?.criteria_id}`] ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    handleChangeNotes(
                                      `inclusion-${item?.criteria_id}`,
                                      e.target.value
                                    )
                                  }
                                  className={
                                    editableNotes[
                                      `inclusion-${item?.criteria_id}`
                                    ]
                                      ? "bg-white"
                                      : "bg-transparent"
                                  }
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="w-[37.5%] pt-1">
                          <div>
                            <p
                              className={`${
                                expandedRows[item?.criteria_id]
                                  ? ""
                                  : "line-clamp-3"
                              } pr-2`}
                            >
                              {Array.isArray(item?.match_detail)
                                ? item.match_detail.map(
                                    (line: string, idx: number) => (
                                      <React.Fragment key={idx}>
                                        {line}
                                        <br />
                                      </React.Fragment>
                                    )
                                  )
                                : item?.match_detail}
                            </p>
                            <div className="flex justify-between items-center mt-1">
                              <div className="flex">
                                <div className="flex">
                                  <button
                                    onClick={() =>
                                      handleChangeRating(
                                        `inclusion-${item?.criteria_id}`,
                                        1
                                      )
                                    }
                                    className={`px-2 py-1 ${
                                      ratings[
                                        `inclusion-${item?.criteria_id}`
                                      ] === 1
                                        ? "bg-green-100"
                                        : ""
                                    }`}
                                  >
                                    <Image
                                      src={"/images/Portal/Icons/thumbs-up.png"}
                                      alt="thumb-up"
                                      width={16}
                                      height={16}
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleChangeRating(
                                        `inclusion-${item?.criteria_id}`,
                                        -1
                                      )
                                    }
                                    className={`ml-2 px-2 py-1 ${
                                      ratings[
                                        `inclusion-${item?.criteria_id}`
                                      ] === -1
                                        ? "bg-red-100"
                                        : ""
                                    }`}
                                  >
                                    <Image
                                      src={
                                        "/images/Portal/Icons/thumbs-down.png"
                                      }
                                      alt="thumb-down"
                                      width={16}
                                      height={16}
                                      className="w-[16px] h-[16px]"
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleOpenFeedbackModal(
                                        `inclusion-${item?.criteria_id}`
                                      )
                                    }
                                    className="ml-2 px-2 py-1"
                                  >
                                    <Image
                                      src={
                                        "/images/Portal/Icons/feedback-icon.png"
                                      }
                                      alt="feedback-icon"
                                      width={16}
                                      height={16}
                                      className="w-[16px] h-[16px]"
                                    />
                                  </button>
                                </div>
                              </div>
                              <button
                                onClick={() => handleOpenQueryInfoModal(item)}
                              >
                                <InfoCircleOutlined />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="w-[16.67%] pt-1 flex justify-center items-center">
                          <VerifiedDropdown
                            initialValue={
                              item?.verified &&
                              item?.verified !== "not-verified"
                                ? item?.verified
                                : item?.match
                            }
                            value={
                              verifiedStatus[`inclusion-${item?.criteria_id}`]
                            }
                            onChange={(newValue: string) =>
                              handleChangeVerifiedCheckbox(
                                `inclusion-${item?.criteria_id}`,
                                newValue
                              )
                            }
                            evaluationOptions={evaluationOptions}
                            isExclusion={false}
                          />
                        </div>
                      </div>
                    </MainCard>
                  ))
                ) : (
                  <div className="text-center py-4 text-sm">
                    No Data Available
                  </div>
                )}
              </div>

              {/* Exclusion Criteria */}
              <div className="mt-8">
                <h2 className="text-md font-bold mb-2">Exclusion Criteria</h2>
                <div className="border-t border-b border-gray-200 py-2 px-5 bg-[#F6F6F6]">
                  <div className="flex">
                    <div className="w-[4.17%]"></div>
                    <div className="w-[8.33%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Weights
                      </span>
                    </div>
                    <div className="w-[33.33%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Exclusion Criteria
                      </span>
                    </div>
                    <div className="w-[37.5%]">
                      <span className="text-sm font-bold text-[#212121]">
                        SmartMatch Details
                      </span>
                    </div>
                    <div className="w-[16.67%]">
                      <span className="text-sm font-bold text-[#212121] text-center">
                        Evaluation
                      </span>
                    </div>
                  </div>
                </div>

                {smartmatchDetailData?.exclusion ? (
                  smartmatchDetailData.exclusion.map((item: any) => (
                    <MainCard
                      key={item?.criteria_display_id}
                      className="p-[20px] my-1"
                      border={true}
                    >
                      <div className="flex font-normal text-sm">
                        <div className="w-[4.17%] flex items-center">
                          <button
                            onClick={() => handleExpandRow(item?.criteria_id)}
                          >
                            {expandedRows[item?.criteria_id] ? (
                              <DownOutlined className="text-xs" />
                            ) : (
                              <RightOutlined className="text-xs" />
                            )}
                          </button>
                        </div>

                        <div className="w-[8.33%] pt-1 flex items-center">
                          <Chip
                            label={getWeight(item?.criteria_weight)?.label}
                            className="text-xs"
                            style={{
                              backgroundColor: getWeight(item?.criteria_weight)
                                ?.backgroundColor,
                              color: getWeight(item?.criteria_weight)?.color,
                              borderRadius: getWeight(item?.criteria_weight)
                                ?.borderRadius,
                            }}
                          />
                        </div>

                        <div className="w-[33.33%] pt-1">
                          <div>
                            <p
                              className={`${
                                expandedRows[item?.criteria_id]
                                  ? ""
                                  : "line-clamp-3"
                              } pr-2`}
                            >
                              {item?.criteria_display_id}.{item?.criteria_text}
                            </p>
                            {expandedRows[item?.criteria_id] && (
                              <div className="relative mt-4 pr-4">
                                <button
                                  className="absolute right-3 top-[-10px] z-10"
                                  onClick={() => {
                                    setEditableNotes({
                                      ...editableNotes,
                                      [`exclusion-${item?.criteria_id}`]: true,
                                    });
                                  }}
                                >
                                  <EditOutlined />
                                </button>
                                <TextField
                                  fullWidth
                                  multiple
                                  placeholder="Notes"
                                  rows={2}
                                  value={
                                    notes[`exclusion-${item?.criteria_id}`] ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    handleChangeNotes(
                                      `exclusion-${item?.criteria_id}`,
                                      e.target.value
                                    )
                                  }
                                  className={
                                    editableNotes[
                                      `exclusion-${item?.criteria_id}`
                                    ]
                                      ? "bg-white"
                                      : "bg-transparent"
                                  }
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="w-[37.5%] pt-1">
                          <div>
                            <p
                              className={`${
                                expandedRows[item?.criteria_id]
                                  ? ""
                                  : "line-clamp-3"
                              } pr-2`}
                            >
                              {Array.isArray(item?.match_detail)
                                ? item.match_detail.map(
                                    (line: string, idx: number) => (
                                      <React.Fragment key={idx}>
                                        {line}
                                        <br />
                                      </React.Fragment>
                                    )
                                  )
                                : item?.match_detail}
                            </p>
                            <div className="flex justify-between items-center mt-1">
                              <div className="flex">
                                <div className="flex">
                                  <button
                                    onClick={() =>
                                      handleChangeRating(
                                        `exclusion-${item?.criteria_id}`,
                                        1
                                      )
                                    }
                                    className={`px-2 py-1 ${
                                      ratings[
                                        `exclusion-${item?.criteria_id}`
                                      ] === 1
                                        ? "bg-green-100"
                                        : ""
                                    }`}
                                  >
                                    <Image
                                      src={"/images/Portal/Icons/thumbs-up.png"}
                                      alt="thumb-up"
                                      width={16}
                                      height={16}
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleChangeRating(
                                        `exclusion-${item?.criteria_id}`,
                                        -1
                                      )
                                    }
                                    className={`ml-2 px-2 py-1 ${
                                      ratings[
                                        `exclusion-${item?.criteria_id}`
                                      ] === -1
                                        ? "bg-red-100"
                                        : ""
                                    }`}
                                  >
                                    <Image
                                      src={
                                        "/images/Portal/Icons/thumbs-down.png"
                                      }
                                      alt="thumb-down"
                                      width={16}
                                      height={16}
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleOpenFeedbackModal(
                                        `exclusion-${item?.criteria_id}`
                                      )
                                    }
                                    className="ml-2 px-2 py-1"
                                  >
                                    <Image
                                      src={
                                        "/images/Portal/Icons/feedback-icon.png"
                                      }
                                      alt="feedback-icon"
                                      width={16}
                                      height={16}
                                    />
                                  </button>
                                </div>
                              </div>
                              <button
                                onClick={() => handleOpenQueryInfoModal(item)}
                              >
                                <InfoCircleOutlined />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="w-[16.67%] pt-1 flex justify-center items-center">
                          <VerifiedDropdown
                            initialValue={
                              item?.verified &&
                              item?.verified !== "not-verified"
                                ? item?.verified
                                : item?.match
                            }
                            value={
                              verifiedStatus[`exclusion-${item?.criteria_id}`]
                            }
                            onChange={(newValue: string) =>
                              handleChangeVerifiedCheckbox(
                                `exclusion-${item?.criteria_id}`,
                                newValue
                              )
                            }
                            evaluationOptions={evaluationOptions}
                            isExclusion={true}
                          />
                        </div>
                      </div>
                    </MainCard>
                  ))
                ) : (
                  <div className="text-center py-4 text-sm">
                    No Data Available
                  </div>
                )}
              </div>

              {/* Basic Criteria */}
              <div className="mt-8">
                <h2 className="text-md font-bold mb-2">Basic Criteria</h2>
                <div className="border-t border-b border-gray-200 py-2 px-5 bg-[#F6F6F6]">
                  <div className="flex">
                    <div className="w-[20.83%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Eligibility Criteria
                      </span>
                    </div>
                    <div className="w-[25%]">
                      <span className="text-sm font-bold text-[#212121]">
                        SmartMatch Details
                      </span>
                    </div>
                    <div className="w-[20.83%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Evaluation
                      </span>
                    </div>
                    <div className="w-[33.34%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Notes
                      </span>
                    </div>
                  </div>
                </div>
                {smartmatchDetailData?.gender && (
                  <SmartMatchSimpleCriteriaCard
                    key={"gender"}
                    criteria={smartmatchDetailData.gender}
                    name="gender"
                    editableNotes={!!editableNotes?.gender}
                    evaluationOptions={evaluationOptions}
                    notes={notes?.gender || ""}
                    onChangeNotes={(notes: string) => {
                      handleChangeNotes("gender", notes);
                    }}
                    onChangeEditableNotes={(editable: boolean) => {
                      setEditableNotes({
                        ...editableNotes,
                        gender: true,
                      });
                    }}
                    onChangeVerifiedStatus={(value: string) => {
                      handleChangeVerifiedCheckbox("gender", value);
                    }}
                    verifiedStatus={verifiedStatus?.gender}
                  />
                )}
                {smartmatchDetailData?.minimum_age && (
                  <SmartMatchSimpleCriteriaCard
                    key={"minimum_age"}
                    criteria={smartmatchDetailData.minimum_age}
                    name="minimum_age"
                    editableNotes={!!editableNotes?.minimum_age}
                    evaluationOptions={evaluationOptions}
                    notes={notes?.minimum_age || ""}
                    onChangeNotes={(notes: string) => {
                      handleChangeNotes("minimum_age", notes);
                    }}
                    onChangeEditableNotes={(editable: boolean) => {
                      setEditableNotes({
                        ...editableNotes,
                        minimum_age: true,
                      });
                    }}
                    onChangeVerifiedStatus={(value: string) => {
                      handleChangeVerifiedCheckbox("minimum_age", value);
                    }}
                    verifiedStatus={verifiedStatus?.minimum_age}
                  />
                )}
                {smartmatchDetailData?.maximum_age && (
                  <SmartMatchSimpleCriteriaCard
                    key={"maximum_age"}
                    criteria={smartmatchDetailData.maximum_age}
                    name="maximum_age"
                    editableNotes={!!editableNotes?.maximum_age}
                    evaluationOptions={evaluationOptions}
                    notes={notes?.maximum_age || ""}
                    onChangeNotes={(notes: string) => {
                      handleChangeNotes("maximum_age", notes);
                    }}
                    onChangeEditableNotes={(editable: boolean) => {
                      setEditableNotes({
                        ...editableNotes,
                        maximum_age: true,
                      });
                    }}
                    onChangeVerifiedStatus={(value: string) => {
                      handleChangeVerifiedCheckbox("maximum_age", value);
                    }}
                    verifiedStatus={verifiedStatus?.maximum_age}
                  />
                )}
              </div>
            </div>

            {/* Patient Information Section */}
            <div className="col-span-12 lg:col-span-4">
              <MainCard
                className="relative w-full p-[5px] flex-1"
                border={true}
              >
                <div className="p-4">
                  {volunteerDetails && (
                    <Ehr volunteerDetails={volunteerDetails} />
                  )}
                </div>
              </MainCard>
            </div>
          </div>

          {/* Modals */}
          {volunteerDetails && (
            <ProfileModal
              selectedVid={volunteerId}
              profileOpen={profileOpen}
              setProfileOpen={setProfileOpen}
              demographicData={volunteerDetails}
            />
          )}
          <FeedbackModal
            open={feedbackOpen}
            setOpen={setFeedbackOpen}
            feedbacks={feedbacks}
            setFeedbacks={setFeedbacks}
            feedbackKey={feedbackKey}
          />
          <QueryInfoModal
            open={queryInfoOpen}
            setOpen={setQueryInfoOpen}
            criteria={queryInfo}
          />
          <WeightInfoModal open={weightInfoOpen} setOpen={setWeightInfoOpen} />
        </div>
      </MainCard>
    </div>
  );
};

export default SmartMatchDetailPage;
