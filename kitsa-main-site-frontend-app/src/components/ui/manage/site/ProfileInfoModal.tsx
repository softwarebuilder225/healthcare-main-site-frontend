import React, { useEffect, useState, useRef, useCallback } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { Icon } from "@iconify/react";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { CountrySelect } from "@/components/ui/CountrySelect";
import PlaceSearchBox from "@/components/ui/PlaceSearchBox";
import SiteLocationMap from "@/components/ui/SiteLocationMap";
import { isValidLatitude, isValidLongitude, validateEmail } from "@/utils";

// Validation schema
const profileInfoSchema = Yup.object({
  name: Yup.string().required("Site name is required"),
  address: Yup.string().optional(),
  address2: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  zip: Yup.string().optional(),
  country: Yup.string().optional(),
  latitude: Yup.number().nullable().optional(),
  longitude: Yup.number().nullable().optional(),
  website_url: Yup.string()
    .max(512, "Website URL must not exceed 512 characters")
    .optional(),
  phone: Yup.string().max(50, "Phone must not exceed 50 characters").optional(),
  email: Yup.string()
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return true;
      return validateEmail(value);
    })
    .optional(),
  facebook_page_url: Yup.string().optional(),
  instagram_profile_url: Yup.string().optional(),
  yelp_business_page_url: Yup.string().optional(),
  twitter_profile_url: Yup.string().optional(),
  linkedIn_page_url: Yup.string().optional(),
  youtube_channel_url: Yup.string().optional(),
});

type ProfileInfoFormValues = {
  name: string;
  address?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  website_url?: string;
  phone?: string;
  email?: string;
  facebook_page_url?: string;
  instagram_profile_url?: string;
  yelp_business_page_url?: string;
  twitter_profile_url?: string;
  linkedIn_page_url?: string;
  youtube_channel_url?: string;
};

interface ProfileInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: {
    name?: string;
    address?: Record<string, string | number>;
    contact?: { website_url?: string; phone?: string; email?: string };
    socialProfiles?: Record<string, string>;
  }) => Promise<void>;
  currentData: {
    name?: string;
    address?: {
      address?: string;
      address2?: string;
      city?: string;
      state?: string;
      zip?: string;
      country?: string;
      latitude?: number;
      longitude?: number;
    };
    contact?: {
      website_url?: string;
      phone?: string;
      email?: string;
    };
    socialProfiles?: Record<string, string>;
  };
  loading: boolean;
  siteName?: string;
}

/**
 * Strips trailing location components (zip / city / state / country) from a
 * verbose full-address string returned by the backend.
 *
 * Example:
 *   "Atatürk University Faculty of Medicine, Atatürk Mh, Atatürk Ünv. Pk:25240, 25240 Yakutiye/Erzurum, Türkiye"
 *   → "Atatürk University Faculty of Medicine, Atatürk Mh, Atatürk Ünv. Pk:25240"
 */
function cleanAddressLine1(
  fullAddress: string,
  city?: string,
  state?: string,
  zip?: string,
  country?: string
): string {
  if (!fullAddress) return "";

  const parts = fullAddress.split(", ");
  if (parts.length <= 1) return fullAddress;

  // Work backwards, dropping trailing segments that are pure location identifiers.
  let cutIndex = parts.length;
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i].trim();
    const partLower = part.toLowerCase();

    const isLocationPart =
      // Exact country match
      (country && partLower === country.trim().toLowerCase()) ||
      // Exact state match
      (state && partLower === state.trim().toLowerCase()) ||
      // Exact city match
      (city && partLower === city.trim().toLowerCase()) ||
      // Exact zip match
      (zip && part === zip.trim()) ||
      // Combined "{zip} {city}" or "{zip} {city}/{state}" patterns
      (zip &&
        city &&
        part.includes(zip.trim()) &&
        city
          .trim()
          .split(/[\s/]+/)
          .some((w) => w && partLower.includes(w.toLowerCase()))) ||
      (zip &&
        state &&
        part.includes(zip.trim()) &&
        state
          .trim()
          .split(/[\s/]+/)
          .some((w) => w && partLower.includes(w.toLowerCase())));

    if (isLocationPart) {
      cutIndex = i;
    } else {
      break; // stop at the first non-location segment from the end
    }
  }

  return parts.slice(0, cutIndex).join(", ");
}

export default function ProfileInfoModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
  siteName,
}: ProfileInfoModalProps) {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Track previous isOpen state to detect when modal first opens
  const prevIsOpenRef = useRef(false);

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    clearErrors,
    setValue,
    watch,
    trigger,
  } = useForm<ProfileInfoFormValues>({
    resolver: yupResolver(profileInfoSchema) as any,
    defaultValues: {
      name: "",
      address: "",
      address2: "",
      city: "",
      state: "",
      zip: "",
      country: "",
      website_url: "",
      phone: "",
      email: "",
      facebook_page_url: "",
      instagram_profile_url: "",
      yelp_business_page_url: "",
      twitter_profile_url: "",
      linkedIn_page_url: "",
      youtube_channel_url: "",
    },
    mode: "onChange",
  });

  // Handle geocoder selection
  const handleGeocoderSelect = (result: any) => {
    console.log("Selected geocoder result:", result);

    const {
      geometry: { coordinates = null } = {},
      properties: {
        address: street_address = "",
        name: place_name = "",
        context: {
          country: { name: site_country = "" } = {},
          place: { name: site_city = "" } = {},
          region: { name: site_state = "" } = {},
          postcode: { name: post_code = "" } = {},
        } = {},
        zipcode: zip_code = "",
      } = {},
    } = result;

    try {
      // Extract coordinates from center [lng, lat]
      if (coordinates && Array.isArray(coordinates)) {
        setValue("longitude", coordinates[0], { shouldDirty: true });
        setValue("latitude", coordinates[1], { shouldDirty: true });
        trigger("longitude");
        trigger("latitude");
      }

      // Populate address line 1 from the street address; fall back to place name
      setValue("address", street_address || place_name, { shouldDirty: true });
      setValue("city", site_city, { shouldDirty: true });
      setValue("state", site_state, { shouldDirty: true });
      setValue("zip", zip_code || post_code, { shouldDirty: true });
      setValue("country", site_country, { shouldDirty: true });

      // Clear any existing error messages and form errors
      setMessage(null);
      clearErrors([
        "address",
        "city",
        "state",
        "zip",
        "country",
        "latitude",
        "longitude",
      ]);
    } catch (error) {
      console.error("Error parsing geocoder result:", error);
      setMessage({
        type: "error",
        text: "Error parsing address. Please fill in the fields manually.",
      });
    }
  };

  // Handle map click to update coordinates
  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      setValue("latitude", lat, { shouldDirty: true, shouldValidate: true });
      setValue("longitude", lng, { shouldDirty: true, shouldValidate: true });
      trigger("latitude");
      trigger("longitude");
    },
    [setValue, trigger]
  );

  // Reset form only when modal first opens (not when currentData changes while open)
  useEffect(() => {
    // Only reset when modal transitions from closed to open
    if (isOpen && !prevIsOpenRef.current) {
      reset({
        name: currentData.name || "",
        address: cleanAddressLine1(
          currentData.address?.address || "",
          currentData.address?.city,
          currentData.address?.state,
          currentData.address?.zip,
          currentData.address?.country
        ),
        address2: currentData.address?.address2 || "",
        city: currentData.address?.city || "",
        state: currentData.address?.state || "",
        zip: currentData.address?.zip || "",
        country: currentData.address?.country || "",
        latitude: currentData.address?.latitude,
        longitude: currentData.address?.longitude,
        website_url: currentData.contact?.website_url || "",
        phone: currentData.contact?.phone || "",
        email: currentData.contact?.email || "",
        facebook_page_url: currentData.socialProfiles?.facebook_page_url || "",
        instagram_profile_url:
          currentData.socialProfiles?.instagram_profile_url || "",
        yelp_business_page_url:
          currentData.socialProfiles?.yelp_business_page_url || "",
        twitter_profile_url:
          currentData.socialProfiles?.twitter_profile_url || "",
        linkedIn_page_url: currentData.socialProfiles?.linkedIn_page_url || "",
        youtube_channel_url:
          currentData.socialProfiles?.youtube_channel_url || "",
      });
      setMessage(null);
      clearErrors();
    }
    // Update ref to track current state
    prevIsOpenRef.current = isOpen;
  }, [isOpen, reset, clearErrors, currentData]);

  const onSubmit = async (data: ProfileInfoFormValues) => {
    setMessage(null);

    try {
      const updates: {
        name?: string;
        address?: Record<string, string | number>;
        contact?: { website_url?: string; phone?: string; email?: string };
        socialProfiles?: Record<string, string>;
      } = {};

      // Name
      if (data.name && data.name.trim() !== currentData.name) {
        updates.name = data.name.trim();
      }

      // Address
      const addressChanged =
        data.address !== currentData.address?.address ||
        data.address2 !== currentData.address?.address2 ||
        data.city !== currentData.address?.city ||
        data.state !== currentData.address?.state ||
        data.zip !== currentData.address?.zip ||
        data.country !== currentData.address?.country ||
        data.latitude !== currentData.address?.latitude ||
        data.longitude !== currentData.address?.longitude;

      if (addressChanged) {
        updates.address = {
          address: data.address?.trim() || "",
          address2: data.address2?.trim() || "",
          city: data.city?.trim() || "",
          state: data.state?.trim() || "",
          zip: data.zip?.trim() || "",
          country: data.country?.trim() || "",
        };
        if (data.latitude !== undefined)
          updates.address.latitude = data.latitude;
        if (data.longitude !== undefined)
          updates.address.longitude = data.longitude;
      }

      // Contact
      const contactChanged =
        data.website_url !== currentData.contact?.website_url ||
        data.phone !== currentData.contact?.phone ||
        data.email !== currentData.contact?.email;

      if (contactChanged) {
        updates.contact = {
          website_url: data.website_url?.trim() || "",
          phone: data.phone?.trim() || "",
          email: data.email?.trim() || undefined,
        };
      }

      // Social Profiles
      const socialFields = [
        "facebook_page_url",
        "instagram_profile_url",
        "yelp_business_page_url",
        "twitter_profile_url",
        "linkedIn_page_url",
        "youtube_channel_url",
      ];

      const socialChanged = socialFields.some(
        (field) =>
          data[field as keyof ProfileInfoFormValues] !==
          currentData.socialProfiles?.[field]
      );

      if (socialChanged) {
        updates.socialProfiles = {};
        socialFields.forEach((field) => {
          const value = data[field as keyof ProfileInfoFormValues] as string;
          updates.socialProfiles![field] = value?.trim() || "";
        });
      }

      await onConfirm(updates);
    } catch (error: any) {
      setMessage({
        type: "error",
        text:
          error?.message ||
          "Failed to update profile information. Please try again.",
      });
    }
  };

  const handleClose = () => {
    reset();
    setMessage(null);
    clearErrors();
    prevIsOpenRef.current = false; // Reset ref when closing
    onClose();
  };

  if (!isOpen) return null;

  const socialFields = [
    { key: "facebook_page_url", label: "Facebook Page URL" },
    { key: "instagram_profile_url", label: "Instagram Profile URL" },
    { key: "yelp_business_page_url", label: "Yelp Business Page URL" },
    { key: "twitter_profile_url", label: "Twitter Profile URL" },
    { key: "linkedIn_page_url", label: "LinkedIn Page URL" },
    { key: "youtube_channel_url", label: "YouTube Channel URL" },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-5xl w-full max-h-[95vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Profile Information</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          {message && (
            <div className="mb-4">
              <InlineMessage
                type={message.type}
                message={message.text}
                onClose={() => setMessage(null)}
              />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Basic Info Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Basic Information
              </h3>
              <TextField
                label="Site Name"
                fullWidth
                value={watch("name")}
                onChange={(e) => {
                  setValue("name", e.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  trigger("name");
                }}
                disabled={loading}
                error={!!errors.name}
                helperText={errors.name?.message}
                required
              />
            </div>

            {/* Address Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Address
              </h3>

              {/* Geocoder Search - Show after name is entered or if address fields already have values */}
              {(watch("name") ||
                watch("city") ||
                watch("state") ||
                watch("zip")) && (
                <div className="mb-4">
                  <div className="flex items-center mb-1 h-6">
                    <label className="block text-sm text-link-100">
                      Site Address
                    </label>
                    <span className="text-red-600 ml-1" aria-label="required">
                      *
                    </span>
                  </div>
                  <PlaceSearchBox
                    className="w-full"
                    placeholder="Search by address, city, or Zip Code"
                    style={{
                      height: 40,
                      borderRadius: 32,
                      paddingRight: 28,
                      paddingLeft: 12,
                      gap: 12,
                      fontSize: 14,
                      position: "relative",
                      zIndex: 10,
                    }}
                    proximity={
                      watch("longitude") && watch("latitude")
                        ? [
                            watch("longitude") as number,
                            watch("latitude") as number,
                          ]
                        : undefined
                    }
                    onSelect={handleGeocoderSelect}
                    closeOnSelect={true}
                  />
                </div>
              )}

              {/* Address Details - Only show after a place is selected or if fields already have values */}
              {(watch("address") ||
                watch("city") ||
                watch("state") ||
                watch("zip")) && (
                <div className="flex flex-col gap-4">
                  {/* Row 1: Address Line 1 | Address Line 2 */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <TextField
                        label="Address (Line 1)"
                        fullWidth
                        placeholder="Street address, P.O. box, company name"
                        value={watch("address") || ""}
                        onChange={(e) =>
                          setValue("address", e.target.value, {
                            shouldDirty: true,
                          })
                        }
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <TextField
                        label="Address (Line 2)"
                        fullWidth
                        placeholder="Apartment, suite, unit, building, floor, etc. (optional)"
                        value={watch("address2") || ""}
                        onChange={(e) =>
                          setValue("address2", e.target.value, {
                            shouldDirty: true,
                          })
                        }
                        disabled={loading}
                      />
                    </div>
                  </div>
                  {/* Row 2: City | State */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <TextField
                        label="City"
                        fullWidth
                        placeholder="City"
                        value={watch("city") || ""}
                        onChange={(e) =>
                          setValue("city", e.target.value, {
                            shouldDirty: true,
                          })
                        }
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <TextField
                        label="State / Province"
                        fullWidth
                        placeholder="State or province"
                        value={watch("state") || ""}
                        onChange={(e) =>
                          setValue("state", e.target.value, {
                            shouldDirty: true,
                          })
                        }
                        disabled={loading}
                      />
                    </div>
                  </div>
                  {/* Row 3: Zip | Country */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <TextField
                        label="Zip / Postal Code"
                        fullWidth
                        placeholder="Zip or postal code"
                        value={watch("zip") || ""}
                        onChange={(e) =>
                          setValue("zip", e.target.value, { shouldDirty: true })
                        }
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <TextField
                        label="Country"
                        fullWidth
                        placeholder="Country"
                        value={watch("country") || ""}
                        onChange={(e) =>
                          setValue("country", e.target.value, {
                            shouldDirty: true,
                          })
                        }
                        disabled={loading}
                      />
                    </div>
                  </div>
                  {/* Address summary — shown when all key fields are populated */}
                  {watch("city") && watch("state") && watch("zip") && (
                    <div className="bg-green-50 p-3 rounded">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-green-800 dark:text-white">
                          Please Verify Complete Address:
                        </span>
                        <span className="text-base font-medium text-green-700 dark:text-white">
                          {[
                            watch("address"),
                            watch("address2"),
                            watch("city"),
                            watch("state"),
                            watch("zip"),
                            watch("country"),
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Map and Coordinates */}
              <div className="flex flex-col gap-4">
                <div>
                  <div className="flex items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Click on map to select coordinates
                    </label>
                  </div>
                  <SiteLocationMap
                    latitude={watch("latitude") ?? 0}
                    longitude={watch("longitude") ?? 0}
                    siteName={watch("name") || ""}
                    onMapClick={handleMapClick}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Click anywhere on the map to set new coordinates, or enter
                    them manually below
                  </p>
                </div>
                {/* Coordinates Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <TextField
                      label="Latitude"
                      placeholder="Click on map or enter manually (-90 to 90)"
                      value={watch("latitude")?.toString() || ""}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value) || 0;
                        setValue("latitude", value, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                        trigger("latitude");
                      }}
                      type="number"
                      step="any"
                      min="-90"
                      max="90"
                      disabled={loading}
                      className="w-full"
                      error={(() => {
                        const lat = watch("latitude");
                        return (
                          (lat !== undefined &&
                            lat !== null &&
                            !isNaN(lat) &&
                            !isValidLatitude(lat)) ||
                          (errors.latitude && !!errors.latitude)
                        );
                      })()}
                      helperText={(() => {
                        const lat = watch("latitude");
                        if (lat === undefined || lat === null || isNaN(lat)) {
                          return errors.latitude?.message || "";
                        }
                        return !isValidLatitude(lat)
                          ? "Latitude must be between -90 and 90 degrees"
                          : errors.latitude?.message || "";
                      })()}
                    />
                  </div>
                  <div>
                    <TextField
                      label="Longitude"
                      placeholder="Click on map or enter manually (-180 to 180)"
                      value={watch("longitude")?.toString() || ""}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value) || 0;
                        setValue("longitude", value, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                        trigger("longitude");
                      }}
                      type="number"
                      step="any"
                      min="-180"
                      max="180"
                      disabled={loading}
                      className="w-full"
                      error={(() => {
                        const lng = watch("longitude");
                        return (
                          (lng !== undefined &&
                            lng !== null &&
                            !isNaN(lng) &&
                            !isValidLongitude(lng)) ||
                          (errors.longitude && !!errors.longitude)
                        );
                      })()}
                      helperText={(() => {
                        const lng = watch("longitude");
                        if (lng === undefined || lng === null || isNaN(lng)) {
                          return errors.longitude?.message || "";
                        }
                        return !isValidLongitude(lng)
                          ? "Longitude must be between -180 and 180 degrees"
                          : errors.longitude?.message || "";
                      })()}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Contact Information
              </h3>
              <TextField
                label="Email"
                type="email"
                fullWidth
                placeholder="Enter email address"
                value={watch("email")}
                onChange={(e) => {
                  setValue("email", e.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  trigger("email");
                }}
                disabled={loading}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
              <TextField
                label="Website"
                fullWidth
                placeholder="Enter website URL"
                value={watch("website_url")}
                onChange={(e) => {
                  setValue("website_url", e.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  trigger("website_url");
                }}
                disabled={loading}
                error={!!errors.website_url}
                helperText={errors.website_url?.message}
              />
              <TextField
                label="Phone"
                fullWidth
                placeholder="Enter phone number"
                value={watch("phone")}
                onChange={(e) => {
                  setValue("phone", e.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  trigger("phone");
                }}
                disabled={loading}
                error={!!errors.phone}
                helperText={errors.phone?.message}
              />
            </div>

            {/* Social Profiles Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Social Profiles
              </h3>
              {socialFields.map((field) => (
                <TextField
                  key={field.key}
                  label={field.label}
                  fullWidth
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  value={
                    watch(field.key as keyof ProfileInfoFormValues) as string
                  }
                  onChange={(e) => {
                    setValue(
                      field.key as keyof ProfileInfoFormValues,
                      e.target.value,
                      { shouldDirty: true, shouldValidate: true }
                    );
                    trigger(field.key as keyof ProfileInfoFormValues);
                  }}
                  disabled={loading}
                  error={!!(errors as any)[field.key]}
                  helperText={(errors as any)[field.key]?.message}
                />
              ))}
            </div>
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
            title="Save"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !isDirty}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
