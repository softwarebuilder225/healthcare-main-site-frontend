import React, { useEffect, useState, useRef, useCallback } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { CountrySelect } from "@/components/ui/CountrySelect";
import GeocoderSearchbox from "@/components/ui/GeocoderSearchbox";
import SiteLocationMap from "@/components/ui/SiteLocationMap";
import { isValidLatitude, isValidLongitude, validateEmail } from "@/utils";

// Validation schema
const profileInfoSchema = Yup.object({
  name: Yup.string().required("Organization name is required"),
  profile_id: Yup.string()
    .required("Profile ID is required")
    .min(1, "Profile ID cannot be empty")
    .max(255, "Profile ID cannot exceed 255 characters")
    .matches(
      /^[a-zA-Z0-9_-]+$/,
      "Profile ID can only contain alphanumeric characters (a-z, A-Z, 0-9), hyphens (-), and underscores (_)"
    ),
  address1: Yup.string().optional(),
  address2: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  postal_code: Yup.string().optional(),
  country: Yup.string().optional(),
  latitude: Yup.number().nullable().optional(),
  longitude: Yup.number().nullable().optional(),
  website: Yup.string()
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
  profile_id?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  website?: string;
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
    profile_id?: string;
    address?: Record<string, string | number>;
    contact?: { website?: string; phone?: string; email?: string };
    socialProfiles?: Record<string, string>;
  }) => Promise<void>;
  currentData: {
    name?: string;
    profile_id?: string;
    address?: {
      address1?: string;
      address2?: string;
      city?: string;
      state?: string;
      postal_code?: string;
      country?: string;
      latitude?: number;
      longitude?: number;
    };
    contact?: {
      website?: string;
      phone?: string;
      email?: string;
    };
    socialProfiles?: Record<string, string>;
  };
  loading: boolean;
  orgName?: string;
}

export default function ProfileInfoModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
  orgName,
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
    formState: { errors, isDirty, isValid },
    clearErrors,
    setValue,
    watch,
    trigger,
  } = useForm<ProfileInfoFormValues>({
    resolver: yupResolver(profileInfoSchema) as any,
    defaultValues: {
      name: "",
      profile_id: "",
      address1: "",
      address2: "",
      city: "",
      state: "",
      postal_code: "",
      country: "",
      website: "",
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

      setValue("city", site_city, { shouldDirty: true });
      setValue("state", site_state, { shouldDirty: true });
      setValue("postal_code", zip_code || post_code, { shouldDirty: true });
      setValue("country", site_country, { shouldDirty: true });

      // Clear any existing error messages and form errors
      setMessage(null);
      clearErrors([
        "city",
        "state",
        "postal_code",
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
        profile_id: currentData.profile_id || "",
        address1: currentData.address?.address1 || "",
        address2: currentData.address?.address2 || "",
        city: currentData.address?.city || "",
        state: currentData.address?.state || "",
        postal_code: currentData.address?.postal_code || "",
        country: currentData.address?.country || "",
        latitude: currentData.address?.latitude ?? undefined,
        longitude: currentData.address?.longitude ?? undefined,
        website: currentData.contact?.website || "",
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
    console.log("onSubmit called with data:", data);
    setMessage(null);

    try {
      const updates: {
        name?: string;
        profile_id?: string;
        address?: Record<string, string | number>;
        contact?: { website?: string; phone?: string; email?: string };
        socialProfiles?: Record<string, string>;
      } = {};

      // Name
      if (data.name && data.name.trim() !== currentData.name) {
        updates.name = data.name.trim();
      }

      // Profile ID
      if (
        data.profile_id &&
        data.profile_id.trim() !== currentData.profile_id
      ) {
        updates.profile_id = data.profile_id.trim();
      }

      // Address
      const addressChanged =
        data.address1 !== currentData.address?.address1 ||
        data.address2 !== currentData.address?.address2 ||
        data.city !== currentData.address?.city ||
        data.state !== currentData.address?.state ||
        data.postal_code !== currentData.address?.postal_code ||
        data.country !== currentData.address?.country ||
        data.latitude !== currentData.address?.latitude ||
        data.longitude !== currentData.address?.longitude;

      if (addressChanged) {
        updates.address = {
          address1: data.address1?.trim() || "",
          address2: data.address2?.trim() || "",
          city: data.city?.trim() || "",
          state: data.state?.trim() || "",
          postal_code: data.postal_code?.trim() || "",
          country: data.country?.trim() || "",
        };
        if (data.latitude !== undefined)
          updates.address.latitude = data.latitude;
        if (data.longitude !== undefined)
          updates.address.longitude = data.longitude;
      }

      // Contact
      const contactChanged =
        data.website !== currentData.contact?.website ||
        data.phone !== currentData.contact?.phone ||
        data.email !== currentData.contact?.email;

      if (contactChanged) {
        updates.contact = {
          website: data.website?.trim() || "",
          phone: data.phone?.trim() || "",
          email: data.email?.trim() || "",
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
                label="Profile ID"
                fullWidth
                placeholder="Enter profile ID (alphanumeric, hyphens, underscores only)"
                value={watch("profile_id")}
                onChange={(e) => {
                  setValue("profile_id", e.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  trigger("profile_id");
                }}
                disabled={loading}
                error={!!errors.profile_id}
                helperText={errors.profile_id?.message}
                required
              />
              <TextField
                {...register("name")}
                label="Organization Name"
                fullWidth
                value={watch("name")}
                onChange={(e) =>
                  setValue("name", e.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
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
                watch("postal_code")) && (
                <div className="mb-4">
                  <div className="flex items-center mb-1 h-6">
                    <label className="block text-sm text-link-100">
                      Organization Address
                    </label>
                    <span className="text-red-600 ml-1" aria-label="required">
                      *
                    </span>
                  </div>
                  <GeocoderSearchbox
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
                    onSelect={handleGeocoderSelect}
                    closeOnSelect={true}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Start typing your address to auto-fill the location fields
                    below
                  </p>
                </div>
              )}

              {/* Address Details and Map - Only show after address is selected or if fields already have values */}
              {(watch("city") || watch("state") || watch("postal_code")) && (
                <div className="flex flex-col gap-4">
                  {/* Address Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <TextField
                        label="Address (Line 1)"
                        fullWidth
                        placeholder="Street address, P.O. box, company name"
                        value={watch("address1") || ""}
                        onChange={(e) =>
                          setValue("address1", e.target.value, {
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
                  <div>
                    {/* Address Display - Only show when city, state, postal_code are available */}
                    {watch("city") &&
                      watch("state") &&
                      watch("postal_code") && (
                        <div className="bg-green-50 p-3 rounded">
                          <div className="flex flex-col gap-1">
                            <span className="text-sm text-green-800 dark:text-white">
                              Please Verify Complete Address:
                            </span>
                            <span className="text-base font-medium text-green-700 dark:text-white">
                              {[
                                watch("address1"),
                                watch("city"),
                                watch("state"),
                                watch("postal_code"),
                                watch("country"),
                              ]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </div>
                        </div>
                      )}
                  </div>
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

              {/* Hidden fields for city, state, postal_code, country */}
              <div className="hidden">
                <TextField
                  label="City"
                  value={watch("city") || ""}
                  onChange={(e) =>
                    setValue("city", e.target.value, { shouldDirty: true })
                  }
                  disabled={true}
                  className="w-full"
                />
                <TextField
                  label="State"
                  value={watch("state") || ""}
                  onChange={(e) =>
                    setValue("state", e.target.value, { shouldDirty: true })
                  }
                  disabled={true}
                  className="w-full"
                />
                <TextField
                  label="Postal Code"
                  value={watch("postal_code") || ""}
                  onChange={(e) =>
                    setValue("postal_code", e.target.value, {
                      shouldDirty: true,
                    })
                  }
                  disabled={true}
                  className="w-full"
                />
                <TextField
                  label="Country"
                  value={watch("country") || ""}
                  onChange={(e) =>
                    setValue("country", e.target.value, { shouldDirty: true })
                  }
                  disabled={true}
                  className="w-full"
                />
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
                value={watch("website")}
                onChange={(e) => {
                  setValue("website", e.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  trigger("website");
                }}
                disabled={loading}
                error={!!errors.website}
                helperText={errors.website?.message}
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
            onClick={handleSubmit(onSubmit, (errors) => {
              console.log("Validation errors:", errors);
            })}
            disabled={loading || !isDirty}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
