"use client";

import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import Autocomplete from "@/components/ui/Autocomplete";
import { websiteGeneralFilterValues } from "@/app/api/common";
import NewSiteRegistrationModal from "@/app/(auth)/kitsa-admin/claim-request-site/register-site/NewRegisterSiteModal";
import { RegisterSiteRequestForm } from "@/types/managed_sites/site_register";
import { createSiteRegisterRequest } from "@/app/api/kitsa-admin/claim-request-site/register-site";

const ClinicalTrialSites = () => {
  const router = useRouter();
  const [options, setOptions] = useState<any[]>([{ id: "__register__", name: "Register New Site", isRegister: true }]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState(""); // track input
  const fetchTimeout = useRef<NodeJS.Timeout | null>(null);
  const registerOption = { id: "__register__", name: "Register New Site", isRegister: true };
  const [selectedSite, setSelectedSite] = useState(null);

  // Fetch API results for autocomplete
  const handleSearch = (query: string) => {
    setInputValue(query); // track input
    if (fetchTimeout.current) clearTimeout(fetchTimeout.current);
    if (query.length < 3) {
      setOptions([registerOption]);
      setLoading(false); // stop loading if less than 3 chars
      return;
    }
    setLoading(true);
    fetchTimeout.current = setTimeout(async () => {
      try {
        const data = await websiteGeneralFilterValues({
          module: "site_locations",
          text_filter: query,
        });

        // Always ensure registerOption is present
        let siteOptions =
          Array.isArray(data?.sites)
            ? data.sites
              .filter((site: any) => site.site_id !== "__register__")
              .map((site: any) => ({
                id: site.site_id,
                name: site.name,
              }))
            : [];

        // If no siteOptions, still show registerOption
        if (siteOptions.length === 0) {
          setOptions([registerOption]);
        } else {
          setOptions([registerOption, ...siteOptions]);
        }
      } catch (e) {
        setOptions([registerOption]);
      } finally {
        setLoading(false);
      }
    }, 1000); // debounce
  };

  // Handle selection
  const handleSelect = (option: any) => {
    if (option.isRegister) {
      setShowSiteRegisterModal(true);
    } else {
      router.push(`/s/site_id-${option.id}`);
    }
  };

  const [showSiteRegisterModal, setShowSiteRegisterModal] = useState(false);

  const [loadingSiteRegister, setLoadingSiteRegister] = useState(false);


  const handleCreateSiteRegisterRequest = async (
    data: RegisterSiteRequestForm
  ) => {
    setLoadingSiteRegister(true);
    try {
      const responseData = await createSiteRegisterRequest(data);
      if (responseData) {
        setShowSiteRegisterModal(false);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to create site register request");
    } finally {
      setLoadingSiteRegister(false);
    }
  };

  return (
    <>
      <section className="main-section" id="site-management">
        <div className="container mx-auto px-8 md:px-16 flex flex-col items-center">
          <div className="text-center mb-14 w-full max-w-5xl pt-14">
            <h2 className="text-h2 font-bold text-website-100 dark:text-white hidden sm:block">
              Empowering Clinical Trial Sites
            </h2>
            <h3 className="text-28 font-semibold text-website-100 dark:text-white block sm:hidden">
              Empowering Clinical Trial Sites
            </h3>
            <p className="text-body font-normal text-website-400 dark:text-gray/300 mt-4 hidden sm:block">
              Kitsa enables healthcare providers of all sizes to seamlessly
              integrate clinical trials into their standard of care. Through our
              marketplace model, sites can easily share their capabilities and
              preferences with Pharma, and get automatically matched to relevant
              trials based on their experience. Our AI-powered patient discovery
              tools connect to your EHR, pre-screen eligible patients, and help
              you consistently meet or exceed recruitment targets — all with
              minimal disruption to your workflow.
            </p>
            <p className="text-body-sm font-normal text-website-400 dark:text-gray/300 mt-4 block sm:hidden">
              Kitsa enables healthcare providers of all sizes to seamlessly
              integrate clinical trials into their standard of care. Through our
              marketplace model, sites can easily share their capabilities and
              preferences with Pharma, and get automatically matched to relevant
              trials based on their experience. Our AI-powered patient discovery
              tools connect to your EHR, pre-screen eligible patients, and help
              you consistently meet or exceed recruitment targets — all with
              minimal disruption to your workflow.
            </p>
            <div className="flex justify-center mt-6">
              <div className="w-full max-w-md">
                <Autocomplete
                  placeholder="Search for your site..."
                  loading={inputValue.length >= 3 && loading} // only show spinner if input >= 3 chars and loading
                  options={options}
                  value={selectedSite}
                  onChange={setSelectedSite}
                  getOptionLabel={(option: any) => option.name}
                  onInputChange={handleSearch}
                  onSelect={handleSelect}
                  minLength={3}
                  renderOption={(option: any) =>
                    option.isRegister ? (
                      <span className="font-semibold text-blue-600">
                        {option.name}
                      </span>
                    ) : (
                      <span>{option.name}</span>
                    )
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <NewSiteRegistrationModal
        isOpen={showSiteRegisterModal}
        onClose={() => setShowSiteRegisterModal(false)}
        loading={loadingSiteRegister}
        onSave={handleCreateSiteRegisterRequest}
      />
    </>
  );
};

export default ClinicalTrialSites;
