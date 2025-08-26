"use client";
import React, { useEffect, useState } from "react";

import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import { FilterField } from "@/types";
import { claimSitesUpdate } from "@/app/api/kitsa-admin/claim-request-site/claim-site";
import { siteCurationDashboard } from "@/app/api/kitsa-admin/site-curation/index";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { LinkOutlined } from "@ant-design/icons";

export default function KitsaAdminSiteCurationApprovalPage() {
  return <div className="flex-1 min-h-0"></div>;
}
