import Link from "next/link";

import { Volunteer } from "@/types/volunteers";

type NameCellProps = {
  row: Volunteer;
  name: string;
};

export default function VolunteerNameCell({ row, name }: NameCellProps) {
  const link = `/my-volunteers/${row.id}`;

  return (
    <Link
      href={link}
      className="text-[#1677FF] hover:underline cursor-pointer font-medium"
    >
      {name}
    </Link>
  );
}
