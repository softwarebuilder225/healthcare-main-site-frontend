"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import countryList from "react-select-country-list";
import { SearchOutlined } from "@ant-design/icons";

// UI Components
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";
import Select from "@/components/ui/Select";
import Autocomplete from "@/components/ui/Autocomplete";

// Keyword Form Component
const KeywordForm = ({
  keyword,
  setKeyword,
  disabled,
}: {
  keyword: string[];
  setKeyword: (keywords: string[]) => void;
  disabled: boolean;
}) => {
  return (
    <Autocomplete
      isMulti
      fullWidth
      value={keyword.map((k) => ({ value: k, label: k }))}
      onChange={(newValues) => {
        if (newValues) {
          const values = Array.isArray(newValues)
            ? newValues.map((v: any) => v.value)
            : [newValues.value];
          setKeyword(values);
        } else {
          setKeyword([]);
        }
      }}
      options={[]}
      placeholder="Conditions, Interventions, Trial ID"
      isDisabled={disabled}
    />
  );
};

// Age Range Selector Component
const AgeRangeSelector = ({
  filterAge,
  setFilterAge,
  disabled,
}: {
  filterAge: string[];
  setFilterAge: React.Dispatch<React.SetStateAction<string[]>>;
  disabled: boolean;
}) => {
  const allAgeRanges = [
    { value: "child", label: "Child (Birth - 17)" },
    { value: "adult", label: "Adult (18 - 64)" },
    { value: "old", label: "Old Adult (65+)" },
  ];

  const handleAgeChange = (age: string) => {
    setFilterAge((prevFilterAge: string[]) => {
      if (prevFilterAge.includes(age)) {
        return prevFilterAge.filter((item: string) => item !== age);
      } else {
        return [...prevFilterAge, age];
      }
    });
  };

  return (
    <div className="space-y-3">
      <h5 className="text-base font-semibold text-gray-900">Age Range</h5>
      <div className="flex flex-row justify-between gap-3">
        {allAgeRanges.map((age, index) => (
          <div key={index} className="flex items-center">
            <Checkbox
              checked={filterAge.includes(age.value)}
              onChange={() => handleAgeChange(age.value)}
              disabled={disabled}
              label={age.label}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// Gender Selector Component
const GenderSelector = ({
  filterGender,
  setFilterGender,
  disabled,
}: {
  filterGender: string[];
  setFilterGender: React.Dispatch<React.SetStateAction<string[]>>;
  disabled: boolean;
}) => {
  const allGenders = ["Male", "Female", "Other"];

  const handleGenderChange = (gender: string) => {
    setFilterGender((prevFilterGender: string[]) => {
      if (prevFilterGender.includes(gender)) {
        return prevFilterGender.filter((item: string) => item !== gender);
      } else {
        return [...prevFilterGender, gender];
      }
    });
  };

  return (
    <div className="space-y-3">
      <h5 className="text-base font-semibold text-gray-900">Gender</h5>
      <div className="flex flex-row justify-between gap-3">
        {allGenders.map((gender, index) => (
          <div key={index} className="flex items-center">
            <Checkbox
              checked={filterGender.includes(gender)}
              onChange={() => handleGenderChange(gender)}
              disabled={disabled}
              label={gender}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// Location Search Component
const LocationSearch = ({
  small,
  disabled,
}: {
  small?: boolean;
  disabled: boolean;
}) => {
  const countries = countryList().getData();

  return (
    <div className="space-y-3">
      <h5 className="text-base font-semibold text-gray-900">Location</h5>
      <div className="flex flex-row w-full gap-2 items-end">
        {/* Left: Radius + of + Zip Code (50%) */}
        <div className="flex flex-row w-1/2 gap-2 items-end">
          {/* Radius */}
          <div className="flex flex-col w-1/2 min-w-[120px]">
            <label className="block text-sm text-gray-700 mb-1">Radius</label>
            <TextField
              id="miles"
              placeholder="Eg: 10 miles"
              disabled={disabled}
              fullWidth
            />
          </div>
          {/* 'of' label */}
          <div className="flex flex-col justify-end items-center pb-1 w-auto">
            <span className="block text-sm text-gray-700 mb-[6px]">of</span>
          </div>
          {/* Zip Code */}
          <div className="flex flex-col w-1/2 min-w-[120px]">
            <label className="block text-sm text-gray-700 mb-1">Zip Code</label>
            <TextField
              id="zip"
              placeholder="Postal/Zip Code"
              disabled={disabled}
              fullWidth
            />
          </div>
        </div>
        {/* Right: Country (50%) */}
        <div className="flex flex-col w-1/2 min-w-[200px]">
          <label className="block text-sm text-gray-700 mb-1">
            Enter Country
          </label>
          <Select
            options={countries}
            menuPosition="fixed"
            menuShouldScrollIntoView={true}
            isDisabled={disabled}
            placeholder="Select..."
          />
        </div>
      </div>
    </div>
  );
};

// Main Page Component
const TrialFinderSearchTrialsPage = () => {
  const FILTERS_STORAGE_KEY = "trial-finder-table-filters";
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [keyword, setKeyword] = useState<string[]>([]);
  const [gender, setGender] = useState<string[]>([]);
  const [ageRange, setAgeRange] = useState<string[]>([]);

  const isFilterActive =
    keyword.length > 0 || gender.length > 0 || ageRange.length > 0;
  const isQueryActive = searchQuery && searchQuery.trim() !== "";

  const filtersDisabled = Boolean(isQueryActive);
  const queryDisabled = Boolean(isFilterActive);

  useEffect(() => {
    if (isFilterActive && searchQuery) {
      setSearchQuery("");
    }
  }, [isFilterActive, searchQuery]);

  useEffect(() => {
    if (isQueryActive) {
      if (keyword.length > 0) setKeyword([]);
      if (gender.length > 0) setGender([]);
      if (ageRange.length > 0) setAgeRange([]);
    }
  }, [isQueryActive, keyword.length, gender.length, ageRange.length]);

  useEffect(() => {
    localStorage.setItem(
      "trial-finder-query-params",
      JSON.stringify({
        query: searchQuery,
        keyword: keyword,
        gender: gender,
        ageRange: ageRange,
      })
    );
  }, [searchQuery, keyword, gender, ageRange]);

  const handleClickFind = () => {
    localStorage.removeItem(FILTERS_STORAGE_KEY);
    router.push("/trial-finder/dashboard");
  };

  const breadcrumbLinks = [
    { title: "Trial Finder", to: "/trial-finder/search-trials" },
    { title: "Search Trials" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <div className="flex justify-center min-h-[80vh]">
        <div className="w-full max-w-5xl px-4">
          <div className="flex flex-col gap-6">
            <div>
              <h4 className="text-xl font-semibold text-gray-900">
                Find Trials by asking the Smart Engine or by filtering below
              </h4>
              <TextField
                id="smartengine-search-multiline-static"
                fullWidth
                placeholder="Find Trials by Telling the SmartEngine about your location, condition, and other details"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={queryDisabled}
                className="mt-[16px]"
              />
            </div>
            <div>
              <div className="text-center text-base font-semibold text-gray-900">
                OR
              </div>
              <div className="text-center text-base font-semibold text-gray-900">
                Refine your Search Criteria
              </div>
            </div>
            <div>
              <div className="font-semibold text-base mb-1 text-left">
                Key Term
              </div>
              <KeywordForm
                keyword={keyword}
                setKeyword={setKeyword}
                disabled={filtersDisabled}
              />
            </div>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-6">
                  <AgeRangeSelector
                    filterAge={ageRange}
                    setFilterAge={setAgeRange}
                    disabled={filtersDisabled}
                  />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-6">
                  <GenderSelector
                    filterGender={gender}
                    setFilterGender={setGender}
                    disabled={filtersDisabled}
                  />
                </div>
              </div>
            </div>
            <div>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <LocationSearch disabled={filtersDisabled} />
                </div>
              </div>
            </div>
            {/* Find Button */}
            <div className="flex justify-start mt-2">
              <Button
                variant="primary"
                title="Find"
                onClick={handleClickFind}
                startIcon={<SearchOutlined />}
                className="w-[150px]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrialFinderSearchTrialsPage;
