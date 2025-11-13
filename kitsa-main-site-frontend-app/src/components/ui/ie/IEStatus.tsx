import { IESourceItem } from "@/types/ie";
import { useRouter } from "next/navigation";
import Chip from "../Chip";

interface IESourceStatusCellProps {
  value?: boolean;
  label: string;
  link: string;
}

const IESourceStatusCell = ({
  label,
  value = false,
  link,
}: IESourceStatusCellProps) => {
  const router = useRouter();

  return (
    <Chip
      style={{
        border: `1px solid ${value ? "transparent" : "red"}`,
        color: value ? "white" : "inherit",
        backgroundColor: value ? "green" : "transparent",
        cursor: "pointer",
      }}
      onClick={() => {
        router.push(link);
      }}
      status={value ? "yes" : "no"}
      label={label}
    />
  );
};

export default IESourceStatusCell;
