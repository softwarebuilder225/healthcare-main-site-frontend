import CustomBox from "@/components/SharedComponent/CustomBox";
import ChipItems from "@/components/SharedComponent/ChipItems";

const TrialCard: React.FC<{
  trial: any;
  formatDate: (date: string) => string;
}> = ({ trial, formatDate }) => (
  <div className="bg-white relative rounded-[16px] border border-[#DDDDDD]">
    <div className="p-5">
      <div
        className={`absolute top-4 right-0 rounded-br-none rounded-tr-none p-[10px] rounded-[8px] text-xs font-medium ${
          trial.overall_status === "RECRUITING"
            ? "bg-[#DEEFED] text-[#005C4B]"
            : trial.overall_status === "COMPLETED"
            ? "bg-[#ECECEC] text-[#133882]"
            : trial.overall_status === "ACTIVE_NOT_RECRUITING"
            ? "bg-yellow-100 text-yellow-800"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {trial.overall_status?.toLowerCase() === "recruiting"
          ? "Actively Recruiting"
          : trial.overall_status}
      </div>

      <h3 className="text-lg text-gray-800 mb-2 pr-24">
        <a
          href={`https://clinicaltrials.gov/study/${trial.nct_id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#006FE7] font-semibold hover:underline"
        >
          {trial.nct_id}
        </a>
      </h3>

      <p className="text-[#133882] mb-4">{trial.brief_title}</p>

      <div className="flex flex-row w-full">
        <div className="w-1/2 pr-2">
          <p className="text-[#3E3E3E] mb-1">Conditions:</p>
          {trial.conditions?.length > 0 && (
            <div className="mb-1">
              <ChipItems items={trial.conditions} chipColor="condition" />
            </div>
          )}
        </div>
        <div className="w-1/2 pl-2">
          <p className="text-[#3E3E3E] mb-1">Sponsors worked for:</p>
          {trial.sponsors?.length > 0 && (
            <div className="mb-1">
              <ChipItems items={trial.sponsors} chipColor="sponsor" />
            </div>
          )}
        </div>
      </div>
    </div>

    <hr className="border-gray-200" />

    <div className="flex flex-wrap w-full p-5 bg-[#F9FAFC]">
      <div className="w-1/3 mb-2">
        <span className="text-[#3E3E3E]">Phase: </span>
        <span className="text-[#133882] font-medium">{trial.phase || ""}</span>
      </div>
      <div className="w-1/3">
        <span className="text-[#3E3E3E]">Start Date: </span>
        <span className="text-[#133882] font-medium">
          {formatDate(trial.start_date) || ""}
        </span>
      </div>
      <div className="w-1/3">
        <span className="text-[#3E3E3E]">End Date: </span>
        <span className="text-[#133882] font-medium">
          {formatDate(trial.completion_date) || ""}
        </span>
      </div>
      <div className="w-1/3">
        <span className="text-[#3E3E3E]">Study Type: </span>
        <span className="bg-[#FFEBB2] text-[#846200] rounded-[16px] px-2 py-1 text-sm items-center break-words font-medium">
          {trial.study_type}
        </span>
      </div>
      <div className="w-1/3">
        <span className="text-[#3E3E3E]">Central Contacts: </span>
        <span className="text-[#133882] font-medium">
          {trial.central_contacts?.length > 1 ? (
            <ChipItems
              items={trial.central_contacts.map((contact: any) =>
                typeof contact === "string"
                  ? contact
                  : contact.name || "Unknown Contact"
              )}
              chipColor="sponsor"
            />
          ) : trial.central_contacts?.length === 1 ? (
            <span className="bg-[#E8EFFF] text-[#133882] rounded-[16px] px-2 py-1 text-sm items-center break-words font-medium">
              {typeof trial.central_contacts[0] === "string"
                ? trial.central_contacts[0]
                : trial.central_contacts[0].name || "Unknown Contact"}
            </span>
          ) : (
            "N/A"
          )}
        </span>
      </div>
      <div className="w-1/3">
        <span className="text-[#3E3E3E]">Investigators: </span>
        <span className="text-[#133882] font-medium">
          {trial.investigators?.length > 0 ? (
            <ChipItems
              items={trial.investigators.map((investigator: any) =>
                typeof investigator === "string"
                  ? investigator
                  : investigator.name || "Unknown Investigator"
              )}
              chipColor="sponsor"
            />
          ) : (
            "N/A"
          )}
        </span>
      </div>
    </div>

    {trial.official_title && (
      <>
        <hr className="border-gray-200" />
        <div className="text-[#133882] leading-relaxed p-5 bg-[#F9FAFC] rounded-b-lg">
          {trial.official_title}
        </div>
      </>
    )}
  </div>
);

export default TrialCard;
