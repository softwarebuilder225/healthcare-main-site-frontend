import Link from "next/link";
import { SmartMatchVolunteerDetails } from "@/types/prescreenings";

type SmartMatchDetailLinkCellProps = {
  name: string;
  trial_id: number;
  row: SmartMatchVolunteerDetails;
};

export default function SmartMatchDetailLinkCell({
  row,
  name,
  trial_id,
}: SmartMatchDetailLinkCellProps) {
  const link = `/prescreening/${trial_id}/${row.job_id}/${row.version_id}/${row.volunteer_id}`;

  return (
    <Link
      href={link}
      className="text-[#1677FF] hover:underline cursor-pointer font-medium"
    >
      {name}
    </Link>
  );
}
