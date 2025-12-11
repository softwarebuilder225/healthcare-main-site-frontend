import React, { useEffect, useState, useRef } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { isValidLatitude, isValidLongitude, validateEmail } from "@/utils";

// Validation schema
const profileInfoSchema = Yup.object({
  name: Yup.string().required("Organization name is required"),
  address1: Yup.string().optional(),
  address2: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  postal_code: Yup.string().optional(),
  country: Yup.string().optional(),
  latitude: Yup.number().optional(),
  longitude: Yup.number().optional(),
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
  tiktok_profile_url: Yup.string().optional(),
  snapchat_profile_url: Yup.string().optional(),
  twitter_profile_url: Yup.string().optional(),
  linkedIn_page_url: Yup.string().optional(),
  gitHub_profile_url: Yup.string().optional(),
  youtube_channel_url: Yup.string().optional(),
  pinterest_profile_url: Yup.string().optional(),
});

type ProfileInfoFormValues = {
  name: string;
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
  tiktok_profile_url?: string;
  snapchat_profile_url?: string;
  twitter_profile_url?: string;
  linkedIn_page_url?: string;
  gitHub_profile_url?: string;
  youtube_channel_url?: string;
  pinterest_profile_url?: string;
};

interface ProfileInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: {
    name?: string;
    address?: Record<string, string | number>;
    contact?: { website?: string; phone?: string; email?: string };
    socialProfiles?: Record<string, string>;
  }) => Promise<void>;
  currentData: {
    name?: string;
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
    formState: { errors, isDirty },
    clearErrors,
    setValue,
    watch,
  } = useForm<ProfileInfoFormValues>({
    resolver: yupResolver(profileInfoSchema) as any,
    defaultValues: {
      name: "",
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
      tiktok_profile_url: "",
      snapchat_profile_url: "",
      twitter_profile_url: "",
      linkedIn_page_url: "",
      gitHub_profile_url: "",
      youtube_channel_url: "",
      pinterest_profile_url: "",
    },
    mode: "onChange",
  });

  // Reset form only when modal first opens (not when currentData changes while open)
  useEffect(() => {
    // Only reset when modal transitions from closed to open
    if (isOpen && !prevIsOpenRef.current) {
      reset({
        name: currentData.name || "",
        address1: currentData.address?.address1 || "",
        address2: currentData.address?.address2 || "",
        city: currentData.address?.city || "",
        state: currentData.address?.state || "",
        postal_code: currentData.address?.postal_code || "",
        country: currentData.address?.country || "",
        latitude: currentData.address?.latitude,
        longitude: currentData.address?.longitude,
        website: currentData.contact?.website || "",
        phone: currentData.contact?.phone || "",
        email: currentData.contact?.email || "",
        facebook_page_url: currentData.socialProfiles?.facebook_page_url || "",
        instagram_profile_url:
          currentData.socialProfiles?.instagram_profile_url || "",
        yelp_business_page_url:
          currentData.socialProfiles?.yelp_business_page_url || "",
        tiktok_profile_url:
          currentData.socialProfiles?.tiktok_profile_url || "",
        snapchat_profile_url:
          currentData.socialProfiles?.snapchat_profile_url || "",
        twitter_profile_url:
          currentData.socialProfiles?.twitter_profile_url || "",
        linkedIn_page_url: currentData.socialProfiles?.linkedIn_page_url || "",
        gitHub_profile_url:
          currentData.socialProfiles?.gitHub_profile_url || "",
        youtube_channel_url:
          currentData.socialProfiles?.youtube_channel_url || "",
        pinterest_profile_url:
          currentData.socialProfiles?.pinterest_profile_url || "",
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
        contact?: { website?: string; phone?: string; email?: string };
        socialProfiles?: Record<string, string>;
      } = {};

      // Name
      if (data.name && data.name.trim() !== currentData.name) {
        updates.name = data.name.trim();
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
        "tiktok_profile_url",
        "snapchat_profile_url",
        "twitter_profile_url",
        "linkedIn_page_url",
        "gitHub_profile_url",
        "youtube_channel_url",
        "pinterest_profile_url",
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
    { key: "tiktok_profile_url", label: "TikTok Profile URL" },
    { key: "snapchat_profile_url", label: "Snapchat Profile URL" },
    { key: "twitter_profile_url", label: "Twitter Profile URL" },
    { key: "linkedIn_page_url", label: "LinkedIn Page URL" },
    { key: "gitHub_profile_url", label: "GitHub Profile URL" },
    { key: "youtube_channel_url", label: "YouTube Channel URL" },
    { key: "pinterest_profile_url", label: "Pinterest Profile URL" },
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
                label="Organization Name"
                fullWidth
                value={watch("name")}
                onChange={(e) =>
                  setValue("name", e.target.value, { shouldDirty: true })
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <TextField
                    label="Address Line 1"
                    fullWidth
                    placeholder="Street address, P.O. box, company name"
                    value={watch("address1")}
                    onChange={(e) =>
                      setValue("address1", e.target.value, {
                        shouldDirty: true,
                      })
                    }
                    disabled={loading}
                  />
                </div>

                <div className="md:col-span-2">
                  <TextField
                    label="Address Line 2"
                    fullWidth
                    placeholder="Apartment, suite, unit, building, floor, etc."
                    value={watch("address2")}
                    onChange={(e) =>
                      setValue("address2", e.target.value, {
                        shouldDirty: true,
                      })
                    }
                    disabled={loading}
                  />
                </div>

                <TextField
                  label="City"
                  fullWidth
                  placeholder="City"
                  value={watch("city")}
                  onChange={(e) =>
                    setValue("city", e.target.value, { shouldDirty: true })
                  }
                  disabled={loading}
                />

                <TextField
                  label="State"
                  fullWidth
                  placeholder="State or Province"
                  value={watch("state")}
                  onChange={(e) =>
                    setValue("state", e.target.value, { shouldDirty: true })
                  }
                  disabled={loading}
                />

                <TextField
                  label="Postal Code"
                  fullWidth
                  placeholder="ZIP or Postal Code"
                  value={watch("postal_code")}
                  onChange={(e) =>
                    setValue("postal_code", e.target.value, {
                      shouldDirty: true,
                    })
                  }
                  disabled={loading}
                />

                <div style={{ position: "relative", zIndex: 2 }}>
                  <CountrySelect
                    label="Country"
                    openDirection="top"
                    value={watch("country") || ""}
                    onChange={(selectedValue) =>
                      setValue("country", selectedValue, {
                        shouldDirty: true,
                      })
                    }
                    disabled={loading}
                  />
                </div>

                <TextField
                  label="Latitude (Optional)"
                  fullWidth
                  placeholder="Enter latitude (-90 to 90)"
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  value={watch("latitude") ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setValue(
                      "latitude",
                      val === "" ? undefined : parseFloat(val),
                      {
                        shouldDirty: true,
                      }
                    );
                  }}
                  disabled={loading}
                  error={(() => {
                    const lat = watch("latitude");
                    return !!(
                      lat !== undefined &&
                      lat !== null &&
                      !isNaN(lat) &&
                      !isValidLatitude(lat)
                    );
                  })()}
                  helperText={(() => {
                    const lat = watch("latitude");
                    if (lat === undefined || lat === null || isNaN(lat)) {
                      return "";
                    }
                    return !isValidLatitude(lat)
                      ? "Latitude must be between -90 and 90 degrees"
                      : "";
                  })()}
                />

                <TextField
                  label="Longitude (Optional)"
                  fullWidth
                  placeholder="Enter longitude (-180 to 180)"
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  value={watch("longitude") ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setValue(
                      "longitude",
                      val === "" ? undefined : parseFloat(val),
                      {
                        shouldDirty: true,
                      }
                    );
                  }}
                  disabled={loading}
                  error={(() => {
                    const lng = watch("longitude");
                    return !!(
                      lng !== undefined &&
                      lng !== null &&
                      !isNaN(lng) &&
                      !isValidLongitude(lng)
                    );
                  })()}
                  helperText={(() => {
                    const lng = watch("longitude");
                    if (lng === undefined || lng === null || isNaN(lng)) {
                      return "";
                    }
                    return !isValidLongitude(lng)
                      ? "Longitude must be between -180 and 180 degrees"
                      : "";
                  })()}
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
                onChange={(e) =>
                  setValue("email", e.target.value, { shouldDirty: true })
                }
                disabled={loading}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
              <TextField
                label="Website"
                fullWidth
                placeholder="Enter website URL"
                value={watch("website")}
                onChange={(e) =>
                  setValue("website", e.target.value, { shouldDirty: true })
                }
                disabled={loading}
                error={!!errors.website}
                helperText={errors.website?.message}
              />
              <TextField
                label="Phone"
                fullWidth
                placeholder="Enter phone number"
                value={watch("phone")}
                onChange={(e) =>
                  setValue("phone", e.target.value, { shouldDirty: true })
                }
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
                  onChange={(e) =>
                    setValue(
                      field.key as keyof ProfileInfoFormValues,
                      e.target.value,
                      { shouldDirty: true }
                    )
                  }
                  disabled={loading}
                  error={!!(errors as any)[field.key]}
                  helperText={(errors as any)[field.key]?.message}
                />
              ))}
            </div>
          </form>
        </div>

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
