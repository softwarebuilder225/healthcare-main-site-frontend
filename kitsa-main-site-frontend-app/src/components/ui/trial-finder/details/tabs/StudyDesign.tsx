import React, { useState, useEffect } from "react";

interface DesignDetail {
  [key: string]: string;
}

interface Intervention {
  group_type?: string;
  group_title?: string;
  group_description?: string;
  intervention_type?: string;
  intervention_name?: string;
  intervention_description?: string;
}

interface Outcome {
  outcome_type: string;
  measure?: string;
  description?: string;
  time_frame?: string;
}

interface StudyDesignData {
  design_details?: DesignDetail[];
  arms_interventions?: Intervention[];
  outcomes?: Outcome[];
}

interface TabStudyDesignProps {
  data: StudyDesignData;
}

const TabStudyDesign: React.FC<TabStudyDesignProps> = ({ data }) => {
  const formatKey = (key: string) => {
    return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Interventions Component Logic
  const [groupExist, setGroupExist] = useState(false);
  const [interventionExist, setInterventionExist] = useState(false);

  useEffect(() => {
    if (Array.isArray(data.arms_interventions)) {
      data.arms_interventions.forEach((item) => {
        const isGroupExist = Boolean(
          item.group_type || item.group_title || item.group_description
        );
        const isInterventionExist = Boolean(
          item.intervention_type ||
            item.intervention_name ||
            item.intervention_description
        );
        setGroupExist(isGroupExist);
        setInterventionExist(isInterventionExist);
      });
    }
  }, [data.arms_interventions]);

  // Outcomes Component Logic
  const [primaryItem, setPrimaryItem] = useState<Outcome[]>([]);
  const [secondaryItem, setSecondaryItem] = useState<Outcome[]>([]);
  const [otherItem, setOtherItem] = useState<Outcome[]>([]);

  useEffect(() => {
    const primary: Outcome[] = [];
    const secondary: Outcome[] = [];
    const other: Outcome[] = [];

    if (Array.isArray(data.outcomes)) {
      data.outcomes.forEach((item) => {
        if (item.outcome_type === "primary") {
          primary.push(item);
        } else if (item.outcome_type === "secondary") {
          secondary.push(item);
        } else if (item.outcome_type === "other") {
          other.push(item);
        }
      });
    }

    setPrimaryItem(primary);
    setSecondaryItem(secondary);
    setOtherItem(other);
  }, [data.outcomes]);

  // Item Component for Interventions
  const Item: React.FC<{ title: string; value?: string }> = ({
    title,
    value,
  }) => (
    <>
      <div className="col-span-4 sm:col-span-2">
        <h6 className="text-lg font-semibold text-foreground">{title}:</h6>
      </div>
      <div className="col-span-8 sm:col-span-10">
        <h6 className="text-lg font-medium text-foreground ml-1">
          {value || "___"}
        </h6>
      </div>
    </>
  );

  // OutcomeItem Component
  const OutcomeItem: React.FC<{
    item: Outcome;
    index: number;
    length: number;
  }> = ({ item, index, length }) => (
    <div key={index} className="mt-2 space-y-2">
      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-4 sm:col-span-2">
          <h6 className="text-sm text-foreground">Outcome Measure:</h6>
        </div>
        <div className="col-span-8 sm:col-span-10">
          <h6 className="text-sm text-foreground ml-1">{item.measure}</h6>
        </div>
        <div className="col-span-4 sm:col-span-2">
          <h6 className="text-sm text-foreground">Measure Description:</h6>
        </div>
        <div className="col-span-8 sm:col-span-10">
          <h6 className="text-sm text-foreground ml-1">{item.description}</h6>
        </div>
        <div className="col-span-4 sm:col-span-2">
          <h6 className="text-sm text-foreground">Time Frame:</h6>
        </div>
        <div className="col-span-8 sm:col-span-10">
          <h6 className="text-sm text-foreground ml-1">{item.time_frame}</h6>
        </div>
      </div>
      {index !== length - 1 && <hr className="border-border my-2" />}
    </div>
  );

  // Interventions Component
  const Interventions: React.FC<{ interventions: Intervention[] }> = ({
    interventions,
  }) => {
    if (!Array.isArray(interventions) || interventions.length === 0) {
      return (
        <div className="mt-2">
          <p className="text-muted-foreground text-sm">No provided information</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {groupExist && interventionExist && (
          <>
            <h5 className="text-xl font-semibold text-foreground">
              Cohort and Interventions
            </h5>
            <hr className="border-border mb-4" />
          </>
        )}
        <div className="space-y-4">
          {interventions.map((item, index) => (
            <div key={index} className="space-y-4">
              {groupExist && (
                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-12">
                      <h6 className="text-lg font-medium text-foreground">
                        Group {index}:
                      </h6>
                    </div>
                    {item.group_type && (
                      <Item title="Group Type" value={item.group_type} />
                    )}
                    {item.group_title && (
                      <Item title="Group Title" value={item.group_title} />
                    )}
                    {item.group_description && (
                      <Item
                        title="Group Description"
                        value={item.group_description}
                      />
                    )}
                  </div>
                </div>
              )}
              {interventionExist && (
                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-12">
                      <h6 className="text-lg font-medium text-foreground">
                        Intervention/Treatment:
                      </h6>
                    </div>
                    {item.intervention_type && (
                      <Item
                        title="Intervention Type"
                        value={item.intervention_type}
                      />
                    )}
                    {item.intervention_name && (
                      <Item
                        title="Intervention Name"
                        value={item.intervention_name}
                      />
                    )}
                    {item.intervention_description && (
                      <Item
                        title="Intervention Description"
                        value={item.intervention_description}
                      />
                    )}
                  </div>
                </div>
              )}
              {index !== interventions.length - 1 && (
                <hr className="border-border my-2" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Outcomes Component
  const Outcomes: React.FC<{ outcomes: Outcome[] }> = ({ outcomes }) => {
    return (
      <div className="space-y-6">
        {primaryItem.length > 0 && (
          <div className="space-y-4">
            <h5 className="text-sm font-medium text-foreground">
              Primary Outcome
            </h5>
            <hr className="border-border my-2" />
            {primaryItem.map((item, index) => (
              <OutcomeItem
                key={index}
                item={item}
                index={index}
                length={primaryItem.length}
              />
            ))}
          </div>
        )}
        {secondaryItem.length > 0 && (
          <div className="space-y-4">
            <h5 className="text-sm font-medium text-foreground">
              Secondary Outcome
            </h5>
            <hr className="border-border my-2" />
            {secondaryItem.map((item, index) => (
              <OutcomeItem
                key={index}
                item={item}
                index={index}
                length={secondaryItem.length}
              />
            ))}
          </div>
        )}
        {otherItem.length > 0 && (
          <div className="space-y-4">
            <h5 className="text-sm font-medium text-foreground">Other Outcome</h5>
            <hr className="border-border my-2" />
            {otherItem.map((item, index) => (
              <OutcomeItem
                key={index}
                item={item}
                index={index}
                length={otherItem.length}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mt-3 px-4 space-y-8">
      {/* Design Details Section */}
      <div className="space-y-2">
        <h5 className="text-sm font-medium text-foreground">Design Details</h5>
        <hr className="border-border my-2" />
        {data.design_details &&
          Array.isArray(data.design_details) &&
          data.design_details.length > 0 && (
            <div className="grid grid-cols-12 gap-2">
              {Object.keys(data.design_details[0]).map((key, index) => {
                if (data.design_details![0][key]) {
                  return (
                    <React.Fragment key={index}>
                      <div className="col-span-4 sm:col-span-2">
                        <h6 className="text-sm text-foreground">
                          {formatKey(key)}:
                        </h6>
                      </div>
                      <div className="col-span-8 sm:col-span-10">
                        <h6 className="text-sm text-foreground ml-1">
                          {data.design_details![0][key]}
                        </h6>
                      </div>
                    </React.Fragment>
                  );
                }
                return null;
              })}
            </div>
          )}
      </div>

      {/* Outcomes Section */}
      <Outcomes outcomes={data.outcomes || []} />

      {/* Interventions Section */}
      <Interventions interventions={data.arms_interventions || []} />
    </div>
  );
};

export default TabStudyDesign;
