import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Autocomplete from "@/components/ui/Autocomplete";
import { AutocompleteOption } from "@/types/pipelines";

import { RecurringRun } from "@/types/pipelines";

// Schedule type options
const SCHEDULE_TYPE_OPTIONS: AutocompleteOption[] = [
  { label: "Interval", value: "interval" },
  { label: "Cron Expression", value: "cron" },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
];

// Status options
const STATUS_OPTIONS: AutocompleteOption[] = [
  { label: "Active", value: "active" },
  { label: "Disabled", value: "disabled" },
  { label: "Paused", value: "paused" },
  { label: "Expired", value: "expired" },
];

// Interval options (for interval schedule type)
const INTERVAL_OPTIONS: AutocompleteOption[] = [
  { label: "5 minutes", value: "5 minutes" },
  { label: "10 minutes", value: "10 minutes" },
  { label: "15 minutes", value: "15 minutes" },
  { label: "30 minutes", value: "30 minutes" },
  { label: "1 hour", value: "1 hour" },
  { label: "2 hours", value: "2 hours" },
  { label: "4 hours", value: "4 hours" },
  { label: "6 hours", value: "6 hours" },
  { label: "12 hours", value: "12 hours" },
];

// Add client-side validation for schedule expression
const validateScheduleExpression = (
  value: string,
  scheduleType: string
): string | undefined => {
  if (!value) return "Schedule expression is required";

  try {
    switch (scheduleType) {
      case "interval":
        // Already handled by Autocomplete, but if manually entered:
        const intervalParts = value.trim().split(/\s+/);
        if (intervalParts.length !== 2) {
          return "Format should be '<number> <unit>' (e.g., '30 minutes')";
        }
        const intervalValue = parseInt(intervalParts[0]);
        const intervalUnit = intervalParts[1].toLowerCase();
        if (isNaN(intervalValue) || intervalValue <= 0) {
          return "Interval value must be a positive number";
        }
        const validUnits = [
          "minute",
          "minutes",
          "hour",
          "hours",
          "day",
          "days",
        ];
        if (!validUnits.includes(intervalUnit)) {
          return `Unit must be one of: ${validUnits.join(", ")}`;
        }
        break;

      case "cron":
        const cronExpr = value.replace(/cron\(|\)/g, "").trim();
        const cronParts = cronExpr.split(/\s+/);
        if (cronParts.length !== 6) {
          return "Cron expression must have 6 fields: minute hour day-of-month month day-of-week year";
        }
        break;

      case "daily":
        const dailyParts = value.trim().split(":");
        if (dailyParts.length !== 2) {
          return "Format should be 'HH:MM' (e.g., '14:30')";
        }
        const hour = parseInt(dailyParts[0]);
        const minute = parseInt(dailyParts[1]);
        if (isNaN(hour) || isNaN(minute)) {
          return "Hour and minute must be numbers";
        }
        if (hour < 0 || hour > 23) {
          return "Hour must be between 0 and 23";
        }
        if (minute < 0 || minute > 59) {
          return "Minute must be between 0 and 59";
        }
        break;

      case "weekly":
        if (!value.includes(":")) {
          return "Format should be 'DAYS:HH:MM' (e.g., 'MON,WED:14:30')";
        }
        const [weekDaysPart, weekTimePart] = value.split(":", 2);
        const weekDays = weekDaysPart
          .split(",")
          .map((d) => d.trim().toUpperCase());
        const validDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
        for (const day of weekDays) {
          if (!validDays.includes(day)) {
            return `Invalid day: ${day}. Must be one of: ${validDays.join(
              ", "
            )}`;
          }
        }
        const weekTimeParts = weekTimePart.split(":");
        if (weekTimeParts.length !== 2) {
          return "Time format should be 'HH:MM'";
        }
        const weekHour = parseInt(weekTimeParts[0]);
        const weekMinute = parseInt(weekTimeParts[1]);
        if (isNaN(weekHour) || isNaN(weekMinute)) {
          return "Hour and minute must be numbers";
        }
        if (
          weekHour < 0 ||
          weekHour > 23 ||
          weekMinute < 0 ||
          weekMinute > 59
        ) {
          return "Invalid time format. Hour: 0-23, Minute: 0-59";
        }
        break;

      case "monthly":
        if (!value.includes(":")) {
          return "Format should be 'DAYS:HH:MM' (e.g., '1,15:14:30')";
        }
        const [monthDaysPart, monthTimePart] = value.split(":", 2);
        const monthDays = monthDaysPart.split(",").map((d) => d.trim());
        for (const day of monthDays) {
          const dayNum = parseInt(day);
          if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
            return `Invalid day of month: ${day}. Must be between 1 and 31`;
          }
        }
        const monthTimeParts = monthTimePart.split(":");
        if (monthTimeParts.length !== 2) {
          return "Time format should be 'HH:MM'";
        }
        const monthHour = parseInt(monthTimeParts[0]);
        const monthMinute = parseInt(monthTimeParts[1]);
        if (isNaN(monthHour) || isNaN(monthMinute)) {
          return "Hour and minute must be numbers";
        }
        if (
          monthHour < 0 ||
          monthHour > 23 ||
          monthMinute < 0 ||
          monthMinute > 59
        ) {
          return "Invalid time format. Hour: 0-23, Minute: 0-59";
        }
        break;
    }
  } catch (error) {
    return "Invalid schedule expression format";
  }

  return undefined;
};

const recurringRunSchema = Yup.object({
  pipeline_id: Yup.string()
    .required("Pipeline ID is required")
    .min(2, "Pipeline ID must be at least 2 characters")
    .max(100, "Pipeline ID must not exceed 100 characters")
    .trim(),
  recurring_run_name: Yup.string()
    .required("Recurring run name is required")
    .min(2, "Name must be at least 2 characters")
    .max(255, "Name must not exceed 255 characters")
    .trim(),
  schedule_type: Yup.string()
    .required("Schedule type is required")
    .oneOf(
      ["interval", "cron", "daily", "weekly", "monthly"],
      "Invalid schedule type"
    ),
  schedule_expression: Yup.string()
    .required("Schedule expression is required")
    .trim()
    .test("valid-expression", function (value) {
      const scheduleType = this.parent.schedule_type;
      const error = validateScheduleExpression(value || "", scheduleType);
      return error ? this.createError({ message: error }) : true;
    }),
  // start_date: Yup.string().optional(),
  // end_date: Yup.string()
  //   .optional()
  //   .test(
  //     "is-after-start",
  //     "End date must be after start date",
  //     function (value) {
  //       const { start_date } = this.parent;
  //       if (!value || !start_date) return true;
  //       return new Date(value) > new Date(start_date);
  //     }
  //   ),
  status: Yup.string()
    .required("Status is required")
    .oneOf(["active", "disabled", "paused", "expired"], "Invalid status"),
});

type RecurringRunFormValues = {
  pipeline_id: string;
  recurring_run_name: string;
  schedule_type: string;
  schedule_expression: string;
  start_date?: string;
  end_date?: string;
  status: string;
};

interface RecurringRunModalProps {
  isOpen: boolean;
  onClose: () => void;
  pipeline_id: string;
  recurringRun?: RecurringRun | null;
  onSave: (data: RecurringRun) => Promise<void>;
  mode?: "add" | "edit";
}

export default function RecurringRunModal({
  isOpen,
  onClose,
  pipeline_id,
  recurringRun,
  onSave,
  mode = "edit",
}: RecurringRunModalProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<RecurringRunFormValues>({
    resolver: yupResolver(recurringRunSchema),
    defaultValues: {
      pipeline_id: pipeline_id,
      recurring_run_name: "",
      schedule_type: "interval",
      schedule_expression: "",
      start_date: undefined,
      end_date: undefined,
      status: "active",
    },
  });

  const watchScheduleType = watch("schedule_type");

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Reset form to default values
  const resetFormToDefaults = () => {
    const defaultValues = {
      pipeline_id: pipeline_id,
      recurring_run_name: "",
      schedule_type: "interval",
      schedule_expression: "",
      start_date: "",
      end_date: "",
      status: "active",
    };

    reset(defaultValues);
    clearMessage();
    clearErrors();
  };

  // Populate form when recurringRun changes or mode changes
  useEffect(() => {
    if (mode === "edit" && recurringRun) {
      reset({
        pipeline_id: pipeline_id,
        recurring_run_name: recurringRun.recurring_run_name || "",
        schedule_type: recurringRun.schedule_type || "interval",
        schedule_expression: recurringRun.schedule_expression || "",
        start_date: recurringRun.start_date || "",
        end_date: recurringRun.end_date || "",
        status: recurringRun.status || "active",
      });
    } else {
      resetFormToDefaults();
    }

    clearMessage();
    clearErrors();
  }, [recurringRun, mode, reset, clearErrors]);

  const onSubmit = async (data: RecurringRunFormValues) => {
    setLoading(true);
    clearMessage();

    try {
      const formData: RecurringRun = {
        ...(mode === "edit" && recurringRun?.id ? { id: recurringRun.id } : {}),
        pipeline_id: pipeline_id,
        recurring_run_name: data.recurring_run_name,
        schedule_type: data.schedule_type,
        schedule_expression: data.schedule_expression,
        start_date: data.start_date || undefined,
        end_date: data.end_date || undefined,
        status: data.status,
      };

      await onSave(formData);

      if (mode === "add") {
        resetFormToDefaults();
      }
      clearErrors();
      onClose();
    } catch (error) {
      console.error(
        `Error ${mode === "add" ? "creating" : "saving"} recurring run:`,
        error
      );

      let errorMessage = `Failed to ${
        mode === "add" ? "create" : "update"
      } recurring run. Please try again.`;

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage =
            "Please check your recurring run information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage = "A recurring run with this name already exists.";
        } else if (error.message.toLowerCase().includes("permission")) {
          errorMessage = "You don't have permission to perform this action.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
  };

  const handleClose = () => {
    if (mode === "add") {
      resetFormToDefaults();
    }
    clearErrors();
    clearMessage();
    onClose();
  };

  // Get schedule expression placeholder based on schedule type
  const getScheduleExpressionPlaceholder = () => {
    switch (watchScheduleType) {
      case "interval":
        return "Select interval";
      case "cron":
        return "e.g., 0 12 * * ? * (6 fields: min hr day month day-of-week year)";
      case "daily":
        return "e.g., 14:30 (HH:MM in 24-hour format)";
      case "weekly":
        return "e.g., MON,WED,FRI:14:30 (days:time)";
      case "monthly":
        return "e.g., 1,15:14:30 (days of month:time)";
      default:
        return "Enter schedule expression";
    }
  };

  // Get helper text for schedule expression field
  const getScheduleExpressionHelperText = () => {
    switch (watchScheduleType) {
      case "interval":
        return "Select how often the job should run";
      case "cron":
        return "6 fields required: minute(0-59) hour(0-23) day(1-31) month(1-12) day-of-week(1-7) year";
      case "daily":
        return "Time in HH:MM format (24-hour, UTC). Example: 14:30 for 2:30 PM";
      case "weekly":
        return "Format: DAYS:HH:MM. Days: MON,TUE,WED,THU,FRI,SAT,SUN. Example: MON,WED:09:00";
      case "monthly":
        return "Format: DAYS:HH:MM. Days: 1-31. Example: 1,15:14:30 (1st and 15th at 2:30 PM)";
      default:
        return "Format depends on schedule type";
    }
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "",
    };

    return (
      <div
        className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}
      >
        <div className="pr-8">{message}</div>
        <button
          type="button"
          onClick={clearMessage}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  if (!isOpen) return null;

  const modalTitle =
    mode === "add" ? "Add Recurring Run" : "Edit Recurring Run";
  const submitButtonText =
    mode === "add" ? "Create Recurring Run" : "Save Changes";
  const loadingText = mode === "add" ? "Creating..." : "Saving...";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{modalTitle}</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {renderMessage()}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">
                Recurring Run Information
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recurring Run Name */}
                <div className="col-span-2">
                  <TextField
                    label="Recurring Run Name"
                    fullWidth
                    required
                    error={!!errors.recurring_run_name}
                    helperText={errors.recurring_run_name?.message}
                    placeholder="Enter recurring run name"
                    disabled={loading}
                    {...register("recurring_run_name")}
                    onChange={(e) => {
                      clearMessage();
                      register("recurring_run_name").onChange(e);
                    }}
                  />
                </div>

                {/* Status */}
                <div className="col-span-2">
                  <Controller
                    name="status"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Status <span className="text-red-500">*</span>
                        </label>
                        <Autocomplete
                          options={STATUS_OPTIONS}
                          value={
                            STATUS_OPTIONS.find(
                              (opt) => opt.value === field.value
                            ) || null
                          }
                          menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                          menuPosition="fixed"
                          onChange={(option) => {
                            field.onChange(option?.value || "active");
                            clearMessage();
                          }}
                          placeholder="Select status"
                          isDisabled={loading}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-600">
                            {fieldState.error.message}
                          </p>
                        )}
                      </div>
                    )}
                  />
                </div>

                {/* Schedule Type */}
                <div className="col-span-2 md:col-span-1">
                  <Controller
                    name="schedule_type"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Schedule Type <span className="text-red-500">*</span>
                        </label>
                        <Autocomplete
                          options={SCHEDULE_TYPE_OPTIONS}
                          value={
                            SCHEDULE_TYPE_OPTIONS.find(
                              (opt) => opt.value === field.value
                            ) || null
                          }
                          onChange={(option) => {
                            field.onChange(option?.value || "interval");
                            // Clear schedule expression when type changes
                            setValue("schedule_expression", "");
                            clearMessage();
                          }}
                          placeholder="Select schedule type"
                          isDisabled={loading}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-600">
                            {fieldState.error.message}
                          </p>
                        )}
                      </div>
                    )}
                  />
                </div>

                {/* Schedule Expression */}
                <div className="col-span-2 md:col-span-1">
                  {watchScheduleType === "interval" ? (
                    <Controller
                      name="schedule_expression"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Interval <span className="text-red-500">*</span>
                          </label>
                          <Autocomplete
                            options={INTERVAL_OPTIONS}
                            value={
                              INTERVAL_OPTIONS.find(
                                (opt) => opt.value === field.value
                              ) || null
                            }
                            onChange={(option) => {
                              field.onChange(option?.value || "");
                              clearMessage();
                            }}
                            placeholder="Select interval"
                            isDisabled={loading}
                            menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                            menuPosition="fixed"
                          />
                          {fieldState.error && (
                            <p className="mt-1 text-sm text-red-600">
                              {fieldState.error.message}
                            </p>
                          )}
                          {!fieldState.error && (
                            <p className="mt-1 text-sm text-gray-500">
                              {getScheduleExpressionHelperText()}
                            </p>
                          )}
                        </div>
                      )}
                    />
                  ) : (
                    <TextField
                      label="Schedule Expression"
                      fullWidth
                      required
                      error={!!errors.schedule_expression}
                      helperText={
                        errors.schedule_expression?.message ||
                        getScheduleExpressionHelperText()
                      }
                      placeholder={getScheduleExpressionPlaceholder()}
                      disabled={loading}
                      {...register("schedule_expression")}
                      onChange={(e) => {
                        clearMessage();
                        register("schedule_expression").onChange(e);
                      }}
                    />
                  )}
                </div>

                {/* Start Date */}
                <div className="col-span-2 md:col-span-1">
                  <TextField
                    label="Start Date"
                    type="datetime-local"
                    fullWidth
                    error={!!errors.start_date}
                    helperText={
                      errors.start_date?.message ||
                      "Optional - Leave empty to start immediately"
                    }
                    disabled={loading}
                    {...register("start_date")}
                    onChange={(e) => {
                      clearMessage();
                      register("start_date").onChange(e);
                    }}
                  />
                </div>

                {/* End Date */}
                <div className="col-span-2 md:col-span-1">
                  <TextField
                    label="End Date"
                    type="datetime-local"
                    fullWidth
                    error={!!errors.end_date}
                    helperText={
                      errors.end_date?.message ||
                      "Optional - Leave empty for no end date"
                    }
                    disabled={loading}
                    {...register("end_date")}
                    onChange={(e) => {
                      clearMessage();
                      register("end_date").onChange(e);
                    }}
                  />
                </div>
              </div>
            </MainCard>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title={loading ? loadingText : submitButtonText}
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit, onFormError)}
            disabled={loading || (!isDirty && mode === "edit")}
          />
        </div>
      </div>
    </div>
  );
}
