"use client";

import { useRouter } from "next/navigation";
import ChipItems from "@/components/ui/ChipItems";

const TrialCard: React.FC<{
  trial: any;
  formatDate: (date: string) => string;
}> = ({ trial, formatDate }) => {
  const router = useRouter();
  return (
  <div className="bg-card relative rounded-[16px] border border-border">
    <div className="p-0">
      <div className="p-4">
        <div
          className={`absolute top-[10px] right-0 rounded-br-none rounded-tr-none p-[4px] md:p-[10px] rounded-[8px] text-xs font-medium bg-[#F1F1F1] text-[#005C4B]`}
        >
          {trial.recruitment_status}
        </div>

        <h3 className="mb-2 pr-24">
          <a
            href={`/l?t=${trial.nct_id}`}
            rel="noopener noreferrer"
            onClick={(e) => { e.preventDefault(); router.push(`/l?t=${trial.nct_id}`); }}
            className="text-kitsa-navy font-semibold text-sm hover:underline"
          >
            {trial.nct_id}
          </a>
        </h3>

        <p className="text-foreground text-base">{trial.brief_title}</p>
      </div>

      <div className="flex flex-col w-full gap-2 pb-4">
        <div className="flex flex-row">
          <p className="text-foreground text-xs font-medium mb-1 px-4 w-[25%]">
            Conditions
          </p>
          {trial.conditions?.length > 0 && (
            <div className="mb-1">
              <ChipItems
                items={trial.conditions}
                size="small"
                className="pt-0"
              />
            </div>
          )}
        </div>
        <div className="flex flex-row">
          <p className="text-foreground text-xs font-medium mb-1 px-4 w-[25%]">
            Sponsors
          </p>
          {trial.sponsors?.length > 0 && (
            <div className="mb-1">
              <ChipItems items={trial.sponsors} size="small" className="pt-0" />
            </div>
          )}
        </div>
      </div>
    </div>

    <hr className="border-border" />

    <div className="flex flex-col sm:flex-row sm:flex-wrap py-4 w-full bg-background text-sm rounded-[16px] rounded-tr-none rounded-tl-none">
      <div className="w-full sm:w-[25%] mb-2 sm:mb-0 px-4">
        <span className="text-foreground text-xs">Phase: </span>
        <span className="text-kitsa-navy font-medium">{trial.phase || ""}</span>
      </div>
      <div className="w-full sm:w-[25%] mb-2 sm:mb-0">
        <span className="text-foreground text-xs pl-4 sm:pl-1">
          Start Date:{" "}
        </span>
        <span className="text-kitsa-navy font-medium">
          {formatDate(trial.start_date) || ""}
        </span>
      </div>
      <div className="w-full sm:w-[50%] mb-2 sm:mb-0 flex flex-row px-4 sm:px-0">
        <span className="text-foreground text-xs">Central Contacts: </span>
        <span className="text-kitsa-navy font-medium flex">
          {trial.central_contacts?.length > 1 ? (
            <ChipItems
              items={trial.central_contacts.map((contact: any) =>
                typeof contact === "string"
                  ? contact
                  : contact.name || "Unknown Contact"
              )}
              size="small"
              maxVisible={1}
              className="pt-0"
            />
          ) : trial.central_contacts?.length === 1 ? (
            <span className="bg-[#F1F1F1] text-foreground rounded-[16px] px-[8px] pt-0 pb-[2.5px] text-xs font-medium">
              {typeof trial.central_contacts[0] === "string"
                ? trial.central_contacts[0]
                : trial.central_contacts[0].name || "Unknown Contact"}
            </span>
          ) : (
            ""
          )}
        </span>
      </div>

      <div className="w-full sm:w-[25%] mb-2 sm:mb-0 px-4 pt-0 sm:pt-4">
        <span className="text-foreground text-xs">Study Type: </span>
        <span className="text-kitsa-navy font-medium">{trial.study_type}</span>
      </div>
      <div className="w-full sm:w-[25%] sm:mb-0 mb-2 pt-0 sm:pt-4">
        <span className="text-foreground text-xs pl-4 sm:pl-1">End Date: </span>
        <span className="text-kitsa-navy font-medium">
          {formatDate(trial.completion_date) || ""}
        </span>
      </div>
      <div className="w-full sm:w-[50%] sm:mb-0 mb-2 pt-0 sm:pt-4 flex flex-row px-4 sm:px-0">
        <span className="text-foreground text-xs">Investigators: </span>
        <span className="text-kitsa-navy font-medium flex">
          {trial.investigators?.length > 0 ? (
            <ChipItems
              items={trial.investigators.map((investigator: any) =>
                typeof investigator === "string"
                  ? investigator
                  : investigator.name || "Unknown Investigator"
              )}
              size="small"
              className="pt-0"
            />
          ) : (
            ""
          )}
        </span>
      </div>
    </div>

    {/* {trial.official_title && (
      <>
        <hr className="border-border" />
        <div className="text-foreground text-sm leading-relaxed p-5 bg-background rounded-[16px]">
          {trial.official_title}
        </div>
      </>
    )} */}
  </div>
  );
};

export default TrialCard;
