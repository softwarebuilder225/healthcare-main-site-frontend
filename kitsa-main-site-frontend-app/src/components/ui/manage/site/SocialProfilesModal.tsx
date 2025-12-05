import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";

// Validation schema for social profiles
const socialProfilesSchema = Yup.object({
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

type SocialProfilesFormValues = {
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

interface SocialProfilesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: SocialProfilesFormValues) => void;
  currentData: Record<string, string>;
  loading: boolean;
}

export default function SocialProfilesModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
}: SocialProfilesModalProps) {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<SocialProfilesFormValues>({
    resolver: yupResolver(socialProfilesSchema) as any,
    defaultValues: {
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

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({
        facebook_page_url: currentData.facebook_page_url || "",
        instagram_profile_url: currentData.instagram_profile_url || "",
        yelp_business_page_url: currentData.yelp_business_page_url || "",
        tiktok_profile_url: currentData.tiktok_profile_url || "",
        snapchat_profile_url: currentData.snapchat_profile_url || "",
        twitter_profile_url: currentData.twitter_profile_url || "",
        linkedIn_page_url: currentData.linkedIn_page_url || "",
        gitHub_profile_url: currentData.gitHub_profile_url || "",
        youtube_channel_url: currentData.youtube_channel_url || "",
        pinterest_profile_url: currentData.pinterest_profile_url || "",
      });
      setMessage(null);
      clearErrors();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, reset, clearErrors]);

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage(null);
    }
  };

  // Handle input changes to clear messages
  const handleInputChange = () => {
    clearMessage();
  };

  const onSubmit = async (data: SocialProfilesFormValues) => {
    setMessage(null);

    try {
      await onConfirm(data);
    } catch (error: any) {
      setMessage({
        type: "error",
        text:
          error?.message ||
          "Failed to update social profiles. Please try again.",
      });
    }
  };

  const handleClose = () => {
    reset({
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
    });
    setMessage(null);
    clearErrors();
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
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold">Edit Social Profiles</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Message display */}
          {message && (
            <div className="mb-4">
              <InlineMessage
                type={message.type}
                message={message.text}
                onClose={() => setMessage(null)}
              />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {socialFields.map((field) => (
              <TextField
                key={field.key}
                label={field.label}
                fullWidth
                placeholder={`Enter ${field.label.toLowerCase()}`}
                disabled={loading}
                error={!!(errors as any)[field.key]}
                helperText={(errors as any)[field.key]?.message}
                {...register(field.key as keyof SocialProfilesFormValues)}
                onChange={(e) => {
                  handleInputChange();
                  register(
                    field.key as keyof SocialProfilesFormValues
                  ).onChange(e);
                }}
              />
            ))}
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t sticky bottom-0 bg-white">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Update Social Profiles"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
