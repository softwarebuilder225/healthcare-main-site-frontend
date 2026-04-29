"use client";
import React, { useState, useEffect } from "react";
import { SaveOutlined, LoadingOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import {
  getVolunteersDetails,
  updateVolunteersDetails,
} from "@/app/api/volunteer";
import VolunteerDetailResults from "@/components/ui/volunteer/Results";
import { VolunteerComment, VolunteerDetails } from "@/types/volunteers";

export default function VolunteerDetailPage({
  params,
}: {
  params: { id: number };
}) {
  const { id } = params;

  // State for volunteer details
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [keyTrial, setKeyTrial] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [volunteerData, setVolunteerData] = useState<VolunteerDetails | null>(
    null
  );
  const [history, setHistory] = useState<VolunteerComment[]>([]);

  const [isNoteUpdating, setIsNoteUpdating] = useState(false);

  const fetchData = async () => {
    await fetchVolunteerDetails();
  };

  // Effects
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!volunteerData) return;

    // TODO: What to do with this display_enrollment_status?
    // setStatus(volunteerData.display_enrollment_status);
    setKeyTrial(volunteerData.key_trial || "");
    setNotes(volunteerData.notes || "");
    setHistory(volunteerData.observations || []);
  }, [volunteerData]);

  // API functions
  const fetchVolunteerDetails = async () => {
    setLoaded(false);
    return getVolunteersDetails(id)
      .then(({ data }) => {
        setVolunteerData(data);
        setLoaded(true);
      })
      .catch((err) => {
        setLoaded(true);
        console.error(err.message || "Failed to fetch volunteer details");
      });
  };

  // Event handlers
  const handleChangeNotes = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNotes(e.target.value);
  };

  const updateNote = () => {
    setIsNoteUpdating(true);
    let payload = { volunteer_id: id, notes: notes };

    updateVolunteersDetails(payload)
      .then(() => {
        showSuccessToast("Notes updated successfully");
      })
      .catch((err) => {
        console.error(err.message || "Failed to update notes");
      })
      .finally(() => {
        setIsNoteUpdating(false);
      });
  };

  const saveObservation = async (observation: string) => {
    try {
      const payload = { volunteer_id: id, observation };
      const { data = {} } = await updateVolunteersDetails({
        ...payload,
      });
      setHistory(data?.observations || []);
      showSuccessToast("Observation saved successfully");
    } catch (err: any) {
      console.error(err?.message || "Failed to save observation");
    } finally {
    }
  };

  const archiveObservation = async (observationId: string) => {
    try {
      const payload = { volunteer_id: id, archive_observation: observationId };
      const { data = {} } = await updateVolunteersDetails({
        ...payload,
      });
      setHistory(data?.observations || []);
      showSuccessToast("Observation archived successfully");
    } catch (err: any) {
      console.error(err?.message || "Failed to archive observation");
    } finally {
    }
  };

  const breadcrumbLinks = volunteerData
    ? [
      { title: "Kitsa", to: "/" },
      { title: "My Volunteers", to: "/my-volunteers" },
      { title: volunteerData.source_id },
    ]
    : [
      { title: "Kitsa", to: "/" },
      { title: "My Volunteers", to: "/my-volunteers" },
      { title: id.toString() },
    ];

  if (!loaded) {
    return (
      <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
        <MainCard
          className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
          border={true}
        >
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </MainCard>
      </div>
    );
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Participant Management"
        title={volunteerData?.display_demographic_details?.display_name || "Volunteer"}
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >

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

        <hr className="border-border my-4" />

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

            {/* {volunteerData?.display_demographic_details?.marital_status && (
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
            )} */}
          </div>
        </div>

        {volunteerData && (
          <VolunteerDetailResults
            notesData={volunteerData}
            history={history}
            onSaveObservation={saveObservation}
            onArchiveObservation={archiveObservation}
          />
        )}
      </MainCard>
    </div>
  );
}
