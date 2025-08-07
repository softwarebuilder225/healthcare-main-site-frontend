import { toast } from "react-toastify";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  InfoCircleFilled,
  ExclamationCircleFilled,
} from "@ant-design/icons";

export function showSuccessToast(message: string, title: string = "Success") {
  toast.success(
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <CheckCircleFilled
        style={{ color: "#10b981", fontSize: "18px", flexShrink: 0 }}
      />
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: "14px",
            fontWeight: "600",
            color: "#374151",
            marginBottom: "2px",
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: "14px", color: "#6b7280" }}>{message}</div>
      </div>
    </div>,
    {
      autoClose: 3000,
      closeButton: true,
      icon: false,
      position: "top-right",
      style: {
        top: "-10px",
        right: "-20px",
      },
    }
  );
}

export function showErrorToast(message: string, title: string = "Error") {
  toast.error(
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <CloseCircleFilled
        style={{ color: "#ef4444", fontSize: "18px", flexShrink: 0 }}
      />
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: "14px",
            fontWeight: "600",
            color: "#374151",
            marginBottom: "2px",
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: "14px", color: "#6b7280" }}>{message}</div>
      </div>
    </div>,
    {
      autoClose: 3000,
      closeButton: true,
      icon: false,
      position: "top-right",
      style: {
        top: "-10px",
        right: "-20px",
      },
    }
  );
}

export function showInfoToast(message: string, title: string = "Info") {
  toast.info(
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <InfoCircleFilled
        style={{ color: "#3b82f6", fontSize: "18px", flexShrink: 0 }}
      />
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: "14px",
            fontWeight: "600",
            color: "#374151",
            marginBottom: "2px",
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: "14px", color: "#6b7280" }}>{message}</div>
      </div>
    </div>,
    {
      autoClose: 3000,
      closeButton: true,
      icon: false,
      position: "top-right",
      style: {
        top: "-10px",
        right: "-20px",
      },
    }
  );
}

export function showWarningToast(message: string, title: string = "Warning") {
  toast.warning(
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <ExclamationCircleFilled
        style={{ color: "#f59e0b", fontSize: "18px", flexShrink: 0 }}
      />
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: "14px",
            fontWeight: "600",
            color: "#374151",
            marginBottom: "2px",
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: "14px", color: "#6b7280" }}>{message}</div>
      </div>
    </div>,
    {
      autoClose: 3000,
      closeButton: true,
      icon: false,
      position: "top-right",
      style: {
        top: "-10px",
        right: "-20px",
      },
    }
  );
}
