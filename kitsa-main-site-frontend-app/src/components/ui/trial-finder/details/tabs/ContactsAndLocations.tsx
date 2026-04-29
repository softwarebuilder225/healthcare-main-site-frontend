"use client";

import React from "react";

interface CentralContact {
  contact_type: "primary" | "backup";
  name: string;
  phone: string;
}

interface TabContactsAndLocationsProps {
  data?: {
    central_contacts?: CentralContact[];
  };
}

interface ContactsProps {
  centralContacts: CentralContact[];
}

// ==============================|| TRIALS - DETAIL - TAB - CONTACTS AND LOCATIONS - CONTACTS ||============================== //

const Contacts: React.FC<ContactsProps> = ({ centralContacts }) => {
  const getPrimaryContact = () => {
    return Array.isArray(centralContacts)
      ? centralContacts.find((item) => item.contact_type === "primary")
      : null;
  };

  const getBackupContact = () => {
    return Array.isArray(centralContacts)
      ? centralContacts.find((item) => item.contact_type === "backup")
      : null;
  };

  const primaryContact = getPrimaryContact();
  const backupContact = getBackupContact();

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      <div className="md:col-span-5">
        <h2 className="text-sm font-medium text-foreground mb-4">
          Study Contact
        </h2>
        <div className="border-b border-border mb-6"></div>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-foreground">Name:</span>
            <span className="text-sm font-medium text-foreground ml-4">
              {primaryContact?.name}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-foreground">Phone Number:</span>
            <span className="text-sm font-medium text-foreground ml-4">
              {primaryContact?.phone}
            </span>
          </div>
        </div>
      </div>

      <div className="md:col-span-5 md:ml-10">
        <h2 className="text-sm font-medium text-foreground mb-4">
          Study Contact Backup
        </h2>
        <div className="border-b border-border mb-6"></div>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-foreground">Name:</span>
            <span className="text-sm font-medium text-foreground ml-4">
              {backupContact?.name}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-foreground">Phone Number:</span>
            <span className="text-sm font-medium text-foreground ml-4">
              {backupContact?.phone}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==============================|| TRIALS - DETAIL - TAB - CONTACTS AND LOCATIONS ||============================== //

const TabContactsAndLocations: React.FC<TabContactsAndLocationsProps> = ({
  data,
}) => {
  return (
    <div className="mt-3 px-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-10">
          <Contacts centralContacts={data?.central_contacts || []} />
        </div>
      </div>
    </div>
  );
};

export default TabContactsAndLocations;
