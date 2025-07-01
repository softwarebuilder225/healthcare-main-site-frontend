import Link from "next/link";

import { isSponsor } from "@/hooks";

type NameCellProps = {
  row: any;
};

export default function TrialIDCell({ row }: NameCellProps) {
  const trialId = isSponsor() ? row.trial_id : row.nct_id;
  const trialDisplayName = row.trial_display_name;
  const displayText = trialDisplayName
    ? `${trialDisplayName} (${trialId})`
    : trialId;

  const link = isSponsor()
    ? `/my-protocols/protocol-feasibility/trial/${trialId}`
    : `/my-protocols/details/${trialId}`;

  return (
    <Link
      href={link}
      className="text-[#1677FF] hover:underline cursor-pointer font-medium"
    >
      {displayText}
    </Link>
  );
}
