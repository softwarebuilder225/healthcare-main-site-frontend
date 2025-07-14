import Link from "next/link";

import { isSmo } from "@/hooks";

type NameCellProps = {
  row: any;
  name: string;
};

export default function VolunteerNameCell({ row, name }: NameCellProps) {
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
