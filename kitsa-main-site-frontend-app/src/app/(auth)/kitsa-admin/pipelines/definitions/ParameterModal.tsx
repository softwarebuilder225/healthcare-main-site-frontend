import React, { useEffect, useState } from "react";

import { Settings2 } from "lucide-react";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

import { ParameterConfigurator } from "@/components/ui/kitsa-admin/pipelines";
import {
  Parameter,
  PipelineDefinition,
  StageReference,
} from "@/types/pipelines";

// Initialize the countries library
countries.registerLocale(en);

// Add/Edit Organization Modal Component
export default function PipelineParameterModal({
  isOpen,
  onClose,
  definition,
  loading,
  setLoading,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  definition: PipelineDefinition;
  onSave: (data: Parameter[]) => void;
  loading: boolean;
  setLoading: (val: boolean) => void;
}) {
  const [parameters, setParameters] = useState<Parameter[]>([]);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  useEffect(() => {
    setParameters(definition.parameters);
  }, [definition]);

  const onSubmit = async (data: Parameter[]) => {
    setLoading(true);

    try {
      await onSave(data);

      onClose();
    } catch (error) {
      let errorMessage = `Failed to configure pipeline parameters. Please try again.`;

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage =
            "Please check your pipeline parameters information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage =
            "An pipeline parameters with this name already exists.";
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

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Configure parameters for ${definition.pipeline_id}`}
      headerIcon={<Settings2 className="h-5 w-5" />}
      size="xl"
      bodyClassName="p-6"
      footer={
        <>
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
            className="rounded-full px-6"
          />
          <Button
            title={loading ? "Saving changes..." : "Save Changes"}
            variant="secondary"
            size="large"
            onClick={() => onSubmit(parameters)}
            disabled={loading}
            className="rounded-full px-6"
          />
        </>
      }
    >
      <ParameterConfigurator
          parameters={parameters}
          stageOptions={definition.stages.map(
            (item) =>
              ({ id: item.id, stage_id: item.stage_id } as StageReference)
          )}
          onChange={setParameters}
          disabled={loading}
        />
    </Modal>
  );
}
