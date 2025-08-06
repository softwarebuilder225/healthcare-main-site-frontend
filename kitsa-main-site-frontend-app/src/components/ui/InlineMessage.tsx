import { CloseOutlined } from "@ant-design/icons";

export const InlineMessage = ({
  type,
  message,
  onClose,
}: {
  type: "success" | "error" | "info";
  message: string;
  onClose?: () => void;
}) => {
  const bgColor = {
    success: "bg-green-50 border-green-200 text-green-800",
    error: "bg-red-50 border-red-200 text-red-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
  }[type];

  return (
    <div
      className={`p-3 mb-4 border rounded-md ${bgColor} flex justify-between items-start`}
    >
      <span className="text-sm flex-1">{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 ml-2"
        >
          <CloseOutlined className="text-xs" />
        </button>
      )}
    </div>
  );
};
