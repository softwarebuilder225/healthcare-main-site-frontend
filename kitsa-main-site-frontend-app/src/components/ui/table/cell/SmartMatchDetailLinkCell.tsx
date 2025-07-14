import Link from "next/link";
import { isSmo } from "@/hooks";

type SmartMatchDetailLinkCellProps = {
  row: any;
  name: string;
};

export default function SmartMatchDetailLinkCell({
  row,
  name,
}: SmartMatchDetailLinkCellProps) {
  const link = isSmo()
    ? `/my-volunteers/details/${row.volunteer_id}/${row.org_id}`
    : `/my-volunteers/details/${row.volunteer_id}`;

  return (
    <Link
      href={link}
      className="text-[#1677FF] hover:underline cursor-pointer font-medium"
    >
      {name}
    </Link>
  );
}
