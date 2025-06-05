"use client";

import { useState } from "react";
import {
  PhoneOutlined,
  EnvironmentOutlined,
  DownOutlined,
  UpOutlined,
  RightOutlined,
  CheckOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import MainCard from "@/components/ui/MainCard";

const initialOrg = {
  orgName: "Cloudcore Analytics",
  website: "www.cloudcore.io",
  phone: "+1 (415) 555-2391",
  address1: "480 Mission Street",
  address2: "Apt 12B",
  city: "San Francisco",
  state: "California",
  zip: "94105",
  country: "United States",
};

export default function OrganizationSettingsPage() {
  const [editMode, setEditMode] = useState(false);
  const [org, setOrg] = useState(initialOrg);
  const [showAddress, setShowAddress] = useState(false);

  const handleReset = () => setOrg(initialOrg);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOrg({ ...org, [e.target.name]: e.target.value });
  };
  const handleEditToggle = () => {
    setEditMode((prev) => {
      setShowAddress(!prev ? true : false);
      return !prev;
    });
  };

  const AddressInfo = editMode ? (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
      <div className="col-span-2 flex flex-col gap-2">
        <TextField
          label="Address Line 1"
          name="address1"
          value={org.address1}
          onChange={handleChange}
          disabled={!editMode}
          fullWidth
        />
        <TextField
          label="Address Line 2"
          name="address2"
          value={org.address2}
          onChange={handleChange}
          disabled={!editMode}
          fullWidth
        />
      </div>
      <TextField
        label="City"
        name="city"
        value={org.city}
        onChange={handleChange}
        disabled={!editMode}
        fullWidth
      />
      <TextField
        label="State"
        name="state"
        value={org.state}
        onChange={handleChange}
        disabled={!editMode}
        fullWidth
      />
      <TextField
        label="Zip code"
        name="zip"
        value={org.zip}
        onChange={handleChange}
        disabled={!editMode}
        fullWidth
      />
      <TextField
        label="Country"
        name="country"
        value={org.country}
        onChange={handleChange}
        disabled={!editMode}
        fullWidth
      />
    </div>
  ) : (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
      <div className="col-span-2 flex flex-col gap-2">
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Address Line 1
          </span>
          <span className="block text-md font-medium text-link-300">
            {org.address1}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Address Line 2
          </span>
          <span className="block text-md font-medium text-link-300">
            {org.address2}
          </span>
        </div>
      </div>
      <div>
        <span className="block text-xs text-gray-500 font-medium mb-1">
          City
        </span>
        <span className="block text-md font-medium text-link-300">
          {org.city}
        </span>
      </div>
      <div>
        <span className="block text-xs text-gray-500 font-medium mb-1">
          State
        </span>
        <span className="block text-md font-medium text-link-300">
          {org.state}
        </span>
      </div>
      <div>
        <span className="block text-xs text-gray-500 font-medium mb-1">
          Zip code
        </span>
        <span className="block text-md font-medium text-link-300">
          {org.zip}
        </span>
      </div>
      <div>
        <span className="block text-xs text-gray-500 font-medium mb-1">
          Country
        </span>
        <span className="block text-md font-medium text-link-300">
          {org.country}
        </span>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Organization Card */}
      <MainCard
        className="flex flex-col items-center w-full md:w-1/3 p-8"
        border={true}
      >
        <img
          src="/org-logo.png"
          alt="Organization Logo"
          className="w-20 h-20 rounded-full object-cover mb-3"
        />
        <div className="text-lg font-semibold">{org.orgName}</div>
        <div className="text-md text-gray-500">{org.website}</div>
        <div className="flex flex-col gap-4 w-full mb-6 mt-4">
          {/* Phone */}
          <div className="flex items-start gap-3 text-gray-700">
            <span className="bg-blue-50 rounded-[8px] w-[38px] h-[38px] flex items-center justify-center">
              <PhoneOutlined className="text-lg text-blue-500" />
            </span>
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 font-medium">Phone</span>
              <span className="text-sm font-medium text-link-300">
                {org.phone}
              </span>
            </div>
          </div>
          {/* Location */}
          <div className="flex items-start gap-3 text-gray-700">
            <span className="bg-blue-50 rounded-[8px] w-[38px] h-[38px] flex items-center justify-center">
              <EnvironmentOutlined className="text-lg text-blue-500" />
            </span>
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 font-medium">
                Location
              </span>
              <span className="text-sm font-medium text-link-300">
                San Francisco, CA, USA
              </span>
            </div>
          </div>
        </div>
        <Button
          title={editMode ? "Cancel Edit" : "Edit Organization"}
          variant="tertiary"
          size="large"
          onClick={handleEditToggle}
        />
      </MainCard>

      {/* Main Content */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Organization Info */}
        <MainCard className="p-8" border={true}>
          <div className="text-lg font-semibold mb-6">
            Organization Information
          </div>
          <div>
            {editMode ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  label="Organization Name"
                  name="orgName"
                  value={org.orgName}
                  onChange={handleChange}
                  disabled={!editMode}
                  fullWidth
                />
                <TextField
                  label="Website"
                  name="website"
                  value={org.website}
                  onChange={handleChange}
                  disabled={!editMode}
                  fullWidth
                />
                <TextField
                  label="Phone"
                  name="phone"
                  value={org.phone}
                  onChange={handleChange}
                  disabled={!editMode}
                  fullWidth
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <span className="block text-xs text-gray-500 font-medium mb-1">
                    Organization Name
                  </span>
                  <span className="block text-md font-medium text-link-300">
                    {org.orgName}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-gray-500 font-medium mb-1">
                    Website
                  </span>
                  <span className="block text-md font-medium text-link-300 break-all">
                    {org.website}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-gray-500 font-medium mb-1">
                    Phone
                  </span>
                  <span className="block text-md font-medium text-link-300">
                    {org.phone}
                  </span>
                </div>
              </div>
            )}
            {/* Address Info Accordion */}
            <div className="mt-6">
              <button
                type="button"
                className="flex items-center gap-2 text-base font-medium text-[#212121]"
                onClick={() => setShowAddress((v) => !v)}
                tabIndex={-1}
                disabled={editMode}
              >
                {showAddress ? (
                  <DownOutlined className="text-xs text-[#212121]" />
                ) : (
                  <RightOutlined className="text-xs text-[#212121]" />
                )}
                <EnvironmentOutlined className="text-[#212121]" />
                Address Information
              </button>
              {(showAddress || editMode) && (
                <div className="transition-all duration-200">{AddressInfo}</div>
              )}
            </div>
            {/* Edit Mode Buttons */}
            {editMode && (
              <div className="flex justify-end gap-3 mt-8">
                <Button
                  title="Reset"
                  variant="tertiary"
                  size="large"
                  onClick={handleReset}
                />
                <Button
                  title="Apply Changes"
                  variant="secondary"
                  size="large"
                  type="submit"
                />
              </div>
            )}
          </div>
        </MainCard>
      </div>
    </div>
  );
}
