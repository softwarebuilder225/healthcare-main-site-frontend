import { toast } from "react-toastify";
import { CheckCircleFilled } from "@ant-design/icons"; // or any icon you like

export function showSuccessToast(message: string) {
  toast.success(
    <span style={{ display: "flex", alignItems: "center" }}>
      <CheckCircleFilled
        style={{ color: "#fff", fontSize: 20, marginRight: 12 }}
      />
      {message}
    </span>,
    {
      className: "toast-success-custom",
      icon: false, // We'll use our own icon
      autoClose: 30000,
      hideProgressBar: true,
      closeButton: false,
    }
  );
}

export function showErrorToast(message: string) {
  toast.error(
    <span style={{ display: "flex", alignItems: "center" }}>
      <CheckCircleFilled
        style={{ color: "#fff", fontSize: 20, marginRight: 12 }}
      />
      {message}
    </span>,
    {
      className: "toast-error-custom",
      icon: false, // We'll use our own icon
      autoClose: 3000,
      hideProgressBar: true,
      closeButton: false,
    }
  );
}
