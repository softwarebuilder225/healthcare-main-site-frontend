import React, { useState, useEffect } from "react";
import { PlusOutlined, MinusOutlined } from "@ant-design/icons";

interface EligibilityData {
  adult?: string;
  child?: string;
  older_adult?: string;
  minimum_age?: number;
  maximum_age?: number;
  healthy_volunteers?: string;
  population?: string;
  gender?: string;
  gender_description?: string;
  criteria?: string;
}

interface TabEligibilityProps {
  data: EligibilityData;
}

const TabEligibility: React.FC<TabEligibilityProps> = ({ data }) => {
  const [expanded, setExpanded] = useState(false);
  const [age, setAge] = useState<string[]>([]);

  useEffect(() => {
    const ageList = [
      data?.adult === "t" ? "Adult" : null,
      data?.child === "t" ? "Child" : null,
      data?.older_adult === "t" ? "Old Adult" : null,
    ].filter((element) => element !== null) as string[];

    setAge(ageList);
  }, [data]);

  const toggleExpansion = () => {
    setExpanded(!expanded);
  };

  const renderCriteria = () => {
    const formatCriteria = (text: string) => {
      // Convert newlines to HTML line breaks and preserve asterisks as bullet points
      return text
        .replace(/\n/g, "<br>")
        .replace(/\*/g, "*")
        .replace(
          /(Inclusion Criteria:|Exclusion Criteria:)/g,
          "<strong>$1</strong>"
        );
    };

    return (
      <>
        {data?.criteria ? (
          <>
            <div
              className="mt-3 text-sm text-foreground leading-relaxed space-y-2"
              dangerouslySetInnerHTML={{
                __html: expanded
                  ? formatCriteria(data.criteria)
                  : data.criteria.length > 500
                  ? formatCriteria(`${data.criteria.slice(0, 500)} ...`)
                  : formatCriteria(data.criteria),
              }}
            />
            {data.criteria.length > 500 &&
              (expanded ? (
                <button
                  className="mt-2 text-sm text-primary hover:text-primary transition-colors font-medium flex items-center"
                  onClick={toggleExpansion}
                >
                  <MinusOutlined className="mr-1" />
                  Show Less
                </button>
              ) : (
                <button
                  className="mt-2 text-sm text-primary hover:text-primary transition-colors font-medium flex items-center"
                  onClick={toggleExpansion}
                >
                  <PlusOutlined className="mr-1" />
                  Show More
                </button>
              ))}
          </>
        ) : (
          <div className="text-sm text-foreground">___</div>
        )}
      </>
    );
  };

  return (
    <div className="mt-3 px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Ages Eligible for Study */}
          <div className="space-y-2">
            <h5 className="text-sm font-medium text-foreground">
              Ages Eligible for Study
            </h5>
            <hr className="border-border" />
            <h6 className="text-sm text-foreground">
              {data && (
                <>
                  {typeof data.maximum_age === "number"
                    ? `${data.minimum_age} to ${data.maximum_age}`
                    : `${data.minimum_age} and older`}
                  {age.length > 0 && ` (${age.join(", ")})`}
                </>
              )}
            </h6>
          </div>

          {/* Accepts Healthy Volunteers */}
          {data && data.healthy_volunteers && (
            <div className="space-y-2">
              <h5 className="text-sm font-medium text-foreground">
                Accepts Healthy Volunteers
              </h5>
              <hr className="border-border" />
              <h6 className="text-sm text-foreground">
                {data.healthy_volunteers}
              </h6>
            </div>
          )}

          {/* Study Population */}
          {data && data.population && (
            <div className="space-y-2">
              <h5 className="text-sm font-medium text-foreground">
                Study Population
              </h5>
              <hr className="border-border" />
              <h6 className="text-sm text-foreground">{data.population}</h6>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {data && data.gender && (
            <div className="space-y-2">
              <h5 className="text-sm font-medium text-foreground">
                Sexes Eligible Study
              </h5>
              <hr className="border-border" />
              <h6 className="text-sm text-foreground">{data.gender}</h6>
            </div>
          )}

          {/* Gender Description */}
          {data && data.gender_description && (
            <div className="space-y-2">
              <h5 className="text-sm font-medium text-foreground">
                Gender Description
              </h5>
              <hr className="border-border" />
              <h6 className="text-sm text-foreground">
                {data.gender_description}
              </h6>
            </div>
          )}
        </div>
      </div>

      {/* Full Width Section - Eligibility Criteria Description */}
      <div className="mt-6 space-y-2">
        <h5 className="text-sm font-medium text-foreground">
          Eligibility Criteria Description
        </h5>
        <hr className="border-border" />
        {renderCriteria()}
      </div>
    </div>
  );
};

export default TabEligibility;
