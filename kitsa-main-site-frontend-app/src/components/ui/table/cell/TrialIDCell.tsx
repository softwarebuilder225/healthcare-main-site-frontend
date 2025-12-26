import Link from "next/link";

import { useAuth } from "@/components/contexts/AuthContext";

type NameCellProps = {
  row: any;
};

export default function TrialIDCell({ row }: NameCellProps) {
  const { user } = useAuth();

  const trialId = user?.userType === "sponsor" ? row.trial_id : row.nct_id;
  const trialDisplayName = row.trial_display_name;
  const displayText = trialDisplayName
    ? `${trialDisplayName} (${trialId})`
    : trialId;

  const link =
    user?.userType === "sponsor"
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
