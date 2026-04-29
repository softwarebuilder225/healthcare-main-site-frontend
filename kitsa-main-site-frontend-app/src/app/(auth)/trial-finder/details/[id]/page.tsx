"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

// project imports
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { TabPanel, a11yProps } from "@/components/ui/TabPanel";
import {
  trialFinderTrialDetails,
  myTrialsAddExistingTrials,
} from "@/app/api/my-trials";
import TabStudyDetails from "@/components/ui/trial-finder/details/tabs/StudyDetails";
import TabEligibility from "@/components/ui/trial-finder/details/tabs/Eligibility";
import TabContactsAndLocations from "@/components/ui/trial-finder/details/tabs/ContactsAndLocations";
import TabStudyDesign from "@/components/ui/trial-finder/details/tabs/StudyDesign";

// assets
import { PlusOutlined } from "@ant-design/icons";
import Spin from "@/components/ui/Spin";

interface TrialData {
  brief_title?: string;
  official_title?: string;
  brief_summaries?: string;
  sponsors?: Array<{ name: string }>;
  conditions?: string[] | string;
  eligibilities?: any[];
  designs?: any[];
  central_contacts?: any[];
  interventions?: any[];
  [key: string]: any;
}

// ===========================|| TRIALS - DETAIL ||=========================== //

const TrialDetail = () => {
  const params = useParams();
  const id = params?.id as string;

  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<TrialData>({});
  const [value, setValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  useEffect(() => {
    const fetchTrialDetails = async () => {
      setLoaded(false);
      try {
        const responseData = await trialFinderTrialDetails({
          nct_id: id,
        });
        setData(responseData);
        setLoaded(true);
      } catch (err: any) {
        setLoaded(true);
        console.error(err?.message || "Failed to fetch trial details");
      }
    };

    fetchTrialDetails();
  }, [id]);

  const handleAddTrial = async () => {
    setLoaded(false);
    try {
      await myTrialsAddExistingTrials({ nct_id_list: [id] });
      setLoaded(true);
      showSuccessToast("Trial added to My Trials successfully");
      router.push("/my-trials");
    } catch (err: any) {
      setLoaded(true);
      console.error(err?.message || "Failed to add trial to My Trials");
    }
  };

  const breadcrumbLinks = [
    { title: "Kitsa", to: "/" },
    { title: "Trial Finder", to: "/trial-finder/dashboard" },
    { title: id },
  ];

  if (!loaded) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader label="Clinical Research" title={id} />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >

        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
            <div className="space-y-4">
              <h1 className="text-2xl font-bold text-foreground">
                {data?.brief_title}
              </h1>
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="text-sm text-foreground">Sponsor:</span>
                  {data?.sponsors && Array.isArray(data.sponsors) && (
                    <span className="text-sm font-medium text-foreground">
                      {data.sponsors.map((item, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && ", "}
                          {item.name}
                        </React.Fragment>
                      ))}
                    </span>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="text-sm text-foreground">Conditions:</span>
                  {data?.conditions && Array.isArray(data.conditions) ? (
                    <span className="text-sm font-medium text-foreground">
                      {data.conditions.map((item, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && ", "}
                          {item}
                        </React.Fragment>
                      ))}
                    </span>
                  ) : (
                    <span className="text-dm font-medium text-foreground">
                      {data.conditions
                        ? data.conditions
                        : "No available conditions."}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="primary"
              onClick={handleAddTrial}
              title="Add To My Trials"
              startIcon={<PlusOutlined />}
              className="h-fit min-w-[155px]"
            />
          </div>

          <MainCard className="pt-4">
            <div className="border-b border-border">
              <nav className="flex verflow-x-auto">
                {[
                  { label: "Study Details", index: 0 },
                  { label: "Eligibility", index: 1 },
                  { label: "Contacts and Locations", index: 2 },
                  { label: "Study Design", index: 3 },
                ].map((tab) => (
                  <button
                    key={tab.index}
                    onClick={(e) => handleTabChange(e, tab.index)}
                    className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${value === tab.index
                        ? "border-primary text-primary"
                        : "border-transparent text-[#212121] hover:text-foreground hover:border-border"
                      }`}
                    {...a11yProps(tab.index)}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            <TabPanel value={value} index={0}>
              <TabStudyDetails data={data} />
            </TabPanel>
            <TabPanel value={value} index={1}>
              <TabEligibility data={data?.eligibilities?.[0] || {}} />
            </TabPanel>
            <TabPanel value={value} index={2}>
              <TabContactsAndLocations data={data} />
            </TabPanel>
            <TabPanel value={value} index={3}>
              <TabStudyDesign data={data?.designs?.[0] || {}} />
            </TabPanel>
          </MainCard>
        </div>
      </MainCard>
    </div>
  );
};

export default TrialDetail;
