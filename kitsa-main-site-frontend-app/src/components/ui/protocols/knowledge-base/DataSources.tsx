"use client";

import { useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";

// project imports
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import FileUploader from "@/components/ui/FileUploader";

interface FormEntry {
  id: number;
  trialID: string;
  docFile: File | null;
  key: number;
}

interface DataSourcesProps {
  initialValues?: Record<string, any>;
}

const DataSources: React.FC<DataSourcesProps> = ({ initialValues = {} }) => {
  console.log(initialValues);
  const [formEntries, setFormEntries] = useState<FormEntry[]>([
    {
      id: Date.now(),
      trialID: "",
      docFile: null,
      key: Date.now(),
    },
  ]);

  const handleTrialIDChange = (id: number, value: string) => {
    setFormEntries((prevEntries) =>
      prevEntries.map((entry) =>
        entry.id === id ? { ...entry, trialID: value } : entry
      )
    );
  };

  const handleFileChange = (id: number, file: File) => {
    setFormEntries((prevEntries) =>
      prevEntries.map((entry) =>
        entry.id === id ? { ...entry, docFile: file } : entry
      )
    );
  };

  const handleAddForm = () => {
    const newKey = Date.now();
    setFormEntries([
      ...formEntries,
      {
        id: newKey,
        trialID: "",
        docFile: null,
        key: newKey,
      },
    ]);
  };

  const handleRemoveForm = (id: number) => {
    setFormEntries((prevEntries) =>
      prevEntries.filter((entry) => entry.id !== id)
    );
  };

  const handleSave = () => {};

  return (
    <div className="ml-8 mt-8">
      <div className="mt-4 flex justify-end">
        <Button variant="secondary" title="Save" onClick={handleSave} />
      </div>

      {formEntries.map((entry) => (
        <div
          key={entry.key}
          className="mt-4 flex flex-row items-center space-x-12"
        >
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-900 mb-2">
              Trial ID <span className="text-red-500">*</span>
            </label>
            <div className="mt-1">
              <TextField
                id={`outlined-trial-id-${entry.id}`}
                value={entry.trialID}
                placeholder="Enter your Trial ID here"
                onChange={(e) => handleTrialIDChange(entry.id, e.target.value)}
                variant="primary"
                className="w-full"
              />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-900 mb-2">
              Upload Protocol File
            </label>
            <div className="mt-1">
              <div className="flex flex-row items-center space-x-4">
                <FileUploader
                  handleChange={(newFile) =>
                    handleFileChange(entry.id, newFile)
                  }
                  name={`file-${entry.key}`}
                  types={["PDF", "DOC", "DOCX"]}
                  className="flex-1"
                />
                <span className="text-sm text-gray-600">
                  {entry.docFile
                    ? `File name: ${entry.docFile.name}`
                    : "No files uploaded yet"}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleRemoveForm(entry.id)}
            disabled={formEntries.length === 1}
            className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <DeleteOutlined />
          </button>
        </div>
      ))}

      <div className="flex items-start w-full mt-5">
        <Button
          variant="primary"
          title="Add Another File"
          onClick={handleAddForm}
        />
      </div>
    </div>
  );
};

export default DataSources;
