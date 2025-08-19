"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { SaveOutlined, LoadingOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import {
  myVolunteersDetails,
  myVolunteersInfo,
  myVolunteersUpdateDetails,
} from "@/app/api/volunteer";
import VolunteerDetailResults from "@/components/ui/volunteer/Results";

export default function VolunteerDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const orgId = params?.orgId as string;

  // State for volunteer details
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [keyTrial, setKeyTrial] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [volunteerData, setVolunteerData] = useState<any>({});

  const [isNoteUpdating, setIsNoteUpdating] = useState(false);

  const fetchData = async () => {
    await fetchVolunteerDetails();
    await fetchVolunteerInfo();
  };

  // Effects
  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  // API functions
  const fetchVolunteerDetails = async () => {
    setLoaded(false);
    let payload = { volunteer_id: id };
    if (orgId) {
      payload = { ...payload, org_id: orgId } as any;
    }
    return myVolunteersDetails(payload)
      .then((responseData) => {
        setStatus(responseData?.display_enrollment_status);
        setKeyTrial(responseData?.key_trial);
        setNotes(responseData?.notes || "");
        setLoaded(true);
      })
      .catch((err) => {
        setLoaded(true);
        showErrorToast(err.message || "Failed to fetch volunteer details");
      });
  };

  const fetchVolunteerInfo = async () => {
    setLoaded(false);
    let payload = { volunteer_id: id, info: ["all"], relevant_info: {} };

    // if (isSmo()) {
    //   payload = { ...payload, org_id: orgId } as any;
    // }

    return myVolunteersInfo(payload)
      .then((responseData) => {
        setVolunteerData(responseData);
      })
      .catch((err) => {
        showErrorToast(err.message || "Failed to fetch volunteer info");
      })
      .finally(() => {
        setLoaded(true);
      });
  };

  // Event handlers
  const handleChangeNotes = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNotes(e.target.value);
  };

  const updateNote = () => {
    setIsNoteUpdating(true);
    let payload = { volunteer_id: id, notes: notes };
    if (orgId) {
      payload = { ...payload, org_id: orgId } as any;
    }

    myVolunteersUpdateDetails(payload)
      .then(() => {
        showSuccessToast("Notes updated successfully");
      })
      .catch((err) => {
        showErrorToast(err.message || "Failed to update notes");
      })
      .finally(() => {
        setIsNoteUpdating(false);
      });
  };

  const breadcrumbLinks = [
    { title: "My Volunteers", to: "/my-volunteers" },
    { title: id },
  ];

  if (!loaded) {
    return (
      <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
        <MainCard
          className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
          border={true}
        >
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </MainCard>
      </div>
    );
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          heading={volunteerData?.display_demographic_details?.display_name}
          links={breadcrumbLinks}
        />

        {/* Volunteer Information Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
          <div className="lg:col-span-9">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-2">
              <div className="flex items-center space-x-2">
                <span className="text-sm">Age:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.age || ""}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm">Race:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.display_demographic_details?.display_race ||
                    ""}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm">Gender:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.gender || ""}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm">Ethnicity:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.display_demographic_details
                    ?.display_ethnicity || ""}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm">Current Status:</span>
                <span className="text-sm font-medium">{status || ""}</span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm">Key Trial:</span>
                <span className="text-sm font-medium">{keyTrial || ""}</span>
              </div>
            </div>
          </div>

          {/* Notes Section */}
          <div className="lg:col-span-3">
            <div className="flex flex-row space-x-2">
              <TextField
                id="outlined-multiline-static"
                multiple={true}
                className="min-w-[300px]"
                rows={3}
                value={notes}
                onChange={handleChangeNotes}
                placeholder="Add notes..."
              />
              <Button
                variant="primary"
                title=""
                disabled={!notes}
                onClick={updateNote}
                endIcon={
                  isNoteUpdating ? (
                    <LoadingOutlined />
                  ) : (
                    <SaveOutlined
                      style={{ fontSize: "16px", color: "#D9D9D9" }}
                    />
                  )
                }
                noGap={true}
                className="border-none px-[0px]"
              />
            </div>
          </div>
        </div>

        <hr className="border-[#F0F0F0] my-4" />

        {/* Patient Details Section */}
        <div className="space-y-4 mb-6">
          <h3 className="text-xl font-semibold">Patient Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {volunteerData?.display_demographic_details?.display_name && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">Name:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.display_demographic_details?.display_name}
                </span>
              </div>
            )}

            {volunteerData?.birth_date && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">Birth Date:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.birth_date}
                </span>
              </div>
            )}

            {volunteerData?.display_demographic_details?.marital_status && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">Marital Status:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.display_demographic_details?.marital_status}
                </span>
              </div>
            )}

            {volunteerData?.display_demographic_details?.address_info
              ?.display_address && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">Address:</span>
                <span className="text-sm font-medium">
                  {
                    volunteerData?.display_demographic_details?.address_info
                      ?.display_address
                  }
                </span>
              </div>
            )}

            {volunteerData?.display_demographic_details?.email && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">Email:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.display_demographic_details?.email}
                </span>
              </div>
            )}

            {volunteerData?.display_demographic_details?.high_risk_status && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">High Risk Status:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.display_demographic_details?.high_risk_status}
                </span>
              </div>
            )}

            {volunteerData?.display_demographic_details?.language && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">Language:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.display_demographic_details?.language}
                </span>
              </div>
            )}

            {volunteerData?.display_demographic_details?.phone_number && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">Phone Number:</span>
                <span className="text-sm font-medium">
                  {volunteerData?.display_demographic_details?.phone_number}
                </span>
              </div>
            )}

            {volunteerData?.display_demographic_details
              ?.preferred_communication && (
              <div className="flex items-center space-x-2">
                <span className="text-sm">Preferred Communication:</span>
                <span className="text-sm font-medium">
                  {
                    volunteerData?.display_demographic_details
                      ?.preferred_communication
                  }
                </span>
              </div>
            )}
          </div>
        </div>

        <VolunteerDetailResults
          selectedVid={id}
          volOrgID={orgId}
          notesData={volunteerData}
        />
      </MainCard>
    </div>
  );
}
