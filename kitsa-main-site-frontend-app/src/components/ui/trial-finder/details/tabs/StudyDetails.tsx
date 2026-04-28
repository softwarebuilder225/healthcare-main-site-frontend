import React from "react";

interface Intervention {
  [key: string]: string;
}

interface StudyDetailsData {
  official_title?: string;
  brief_summaries?: string;
  interventions?: Intervention[];
}

interface TabStudyDetailsProps {
  data: StudyDetailsData;
}

const TabStudyDetails: React.FC<TabStudyDetailsProps> = ({ data }) => {
  const formatKey = (key: string) => {
    return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div className="mt-3 px-4 space-y-6">
      {/* Official Title Section */}
      <div className="space-y-2">
        <h5 className="text-sm font-medium text-foreground">Official Title</h5>
        <hr className="border-border my-2" />
        <h6 className="text-sm text-foreground">
          {data?.official_title || "No information provided"}
        </h6>
      </div>

      {/* Brief Summary Section */}
      <div className="space-y-2">
        <h5 className="text-sm font-medium text-foreground">Brief Summary</h5>
        <hr className="border-border my-2" />
        <h6 className="text-sm text-foreground">
          {data?.brief_summaries || "No information provided"}
        </h6>
      </div>

      {/* Interventions / Treatment Section */}
      <div className="space-y-2">
        <h5 className="text-sm font-medium text-foreground">
          Interventions / Treatment
        </h5>
        <hr className="border-border my-2" />

        {data.interventions &&
        data.interventions.length > 0 &&
        Array.isArray(data.interventions) ? (
          <div className="space-y-4">
            {data.interventions.map((item, index) => (
              <div key={index} className="space-y-2">
                {Object.keys(item).map((key, i) => {
                  if (item[key]) {
                    return (
                      <div key={i} className="flex">
                        <div className="grid grid-cols-12 gap-2 w-full">
                          <div className="col-span-4 sm:col-span-2">
                            <h6 className="text-sm text-foreground">
                              {formatKey(key)}:
                            </h6>
                          </div>
                          <div className="col-span-8 sm:col-span-10">
                            <h6 className="text-sm text-foreground ml-1">
                              {item[key]}
                            </h6>
                          </div>
                        </div>
                      </div>
                    );
                  } else {
                    return null;
                  }
                })}
                <hr className="border-border my-2" />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">No provided information</p>
        )}
      </div>
    </div>
  );
};

export default TabStudyDetails;
