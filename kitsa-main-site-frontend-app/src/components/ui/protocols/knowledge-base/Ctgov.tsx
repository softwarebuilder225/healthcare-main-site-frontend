"use client";

import { useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";

// project imports
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

const fileTypes = ["pdf", "doc", "docx"];

interface FormEntry {
  id: number;
  trialID: string;
  docFile: File | null;
  key: number;
}

interface CtgovProps {
  initialValues?: Record<string, any>;
}

const Ctgov: React.FC<CtgovProps> = ({ initialValues = {} }) => {
  return <div className="ml-8 mt-8"></div>;
};

export default Ctgov;
