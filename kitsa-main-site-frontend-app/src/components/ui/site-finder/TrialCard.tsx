import CustomBox from "@/components/SharedComponent/CustomBox";
import ChipItems from "@/components/SharedComponent/ChipItems";

const TrialCard: React.FC<{
  trial: any;
  formatDate: (date: string) => string;
}> = ({ trial, formatDate }) => (
  <div className="bg-white relative rounded-[16px] border border-[#DDDDDD]">
    <div className="p-4">
      <div
        className={`absolute top-4 right-0 rounded-br-none rounded-tr-none p-[4px] md:p-[10px] rounded-[8px] text-xs font-medium ${
          trial.overall_status === "RECRUITING"
            ? "bg-[#DEEFED] text-[#005C4B]"
            : trial.overall_status === "COMPLETED"
            ? "bg-[#F1F1F1] text-[#133882]"
            : trial.overall_status === "ACTIVE_NOT_RECRUITING"
            ? "bg-[#F1F1F1] text-[#005C4B]"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {trial.overall_status?.toLowerCase() === "recruiting"
          ? "Actively Recruiting"
          : trial.overall_status}
      </div>

      <h3 className="mb-2 pr-24">
        <a
          href={`https://clinicaltrials.gov/study/${trial.nct_id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#133882] font-semibold text-base hover:underline"
        >
          {trial.nct_id}
        </a>
      </h3>

      <p className="text-[#3E3E3E] text-sm mb-4">{trial.brief_title}</p>

      <div className="flex flex-col w-full">
        <div className="flex flex-row">
          <p className="text-[#3E3E3E] text-sm font-medium mb-1 min-w-[30%]">
            Conditions
          </p>
          {trial.conditions?.length > 0 && (
            <div className="mb-1">
              <ChipItems items={trial.conditions} size="small" />
            </div>
          )}
        </div>
        <div className="flex flex-row">
          <p className="text-[#3E3E3E] text-sm font-medium mb-1 min-w-[30%]">
            Sponsors
          </p>
          {trial.sponsors?.length > 0 && (
            <div className="mb-1">
              <ChipItems items={trial.sponsors} size="small" />
            </div>
          )}
        </div>
      </div>
    </div>

    <hr className="border-gray-200" />

    <div className="flex flex-col sm:flex-row sm:flex-wrap w-full p-4 bg-[#F9FAFC] text-sm rounded-[16px] rounded-tr-none rounded-tl-none">
      <div className="w-full sm:w-[30%] mb-2 sm:mb-0">
        <span className="text-[#3E3E3E]">Phase: </span>
        <span className="text-[#133882] font-medium">{trial.phase || ""}</span>
      </div>
      <div className="w-full sm:w-[30%] mb-2 sm:mb-0 sm:pl-1">
        <span className="text-[#3E3E3E]">Start Date: </span>
        <span className="text-[#133882] font-medium">
          {formatDate(trial.start_date) || ""}
        </span>
      </div>
      <div className="w-full sm:w-[40%] mb-2 sm:mb-0 sm:pl-1">
        <span className="text-[#3E3E3E]">Central Contacts: </span>
        <span className="text-[#133882] font-medium">
          {trial.central_contacts?.length > 1 ? (
            <ChipItems
              items={trial.central_contacts.map((contact: any) =>
                typeof contact === "string"
                  ? contact
                  : contact.name || "Unknown Contact"
              )}
              size="small"
              maxVisible={1}
            />
          ) : trial.central_contacts?.length === 1 ? (
            <span className="bg-[#F1F1F1] text-[#3E3E3E] rounded-[16px] px-[8px] py-[2.5px] text-xs items-center font-medium">
              {typeof trial.central_contacts[0] === "string"
                ? trial.central_contacts[0]
                : trial.central_contacts[0].name || "Unknown Contact"}
            </span>
          ) : (
            "N/A"
          )}
        </span>
      </div>

      <div className="w-full sm:w-[30%] mb-2 sm:mb-0">
        <span className="text-[#3E3E3E]">Study Type: </span>
        <span className="text-[#133882] font-medium">{trial.study_type}</span>
      </div>
      <div className="w-full sm:w-[30%] mb-2 sm:mb-0 sm:pl-1">
        <span className="text-[#3E3E3E]">End Date: </span>
        <span className="text-[#133882] font-medium">
          {formatDate(trial.completion_date) || ""}
        </span>
      </div>
      <div className="w-full sm:w-[40%] sm:pl-1">
        <span className="text-[#3E3E3E]">Investigators: </span>
        <span className="text-[#133882] font-medium">
          {trial.investigators?.length > 0 ? (
            <ChipItems
              items={trial.investigators.map((investigator: any) =>
                typeof investigator === "string"
                  ? investigator
                  : investigator.name || "Unknown Investigator"
              )}
              size="small"
            />
          ) : (
            "N/A"
          )}
        </span>
      </div>
    </div>

    {/* {trial.official_title && (
      <>
        <hr className="border-gray-200" />
        <div className="text-[#3E3E3E] text-sm leading-relaxed p-5 bg-[#F9FAFC] rounded-[16px]">
          {trial.official_title}
        </div>
      </>
    )} */}
  </div>
);

export default TrialCard;
