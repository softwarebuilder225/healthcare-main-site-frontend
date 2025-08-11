"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { claimSitesAdd } from "@/app/api/kitsa-admin/claim-request-site/claim-site";
import { getSiteSimplifiedDetails } from "@/app/api/site/detail";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";

// Email validation function
const validateEmail = (email: string): boolean => {
  if (!email.trim()) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Simple CAPTCHA generation
const generateCaptcha = () => {
  const num1 = Math.floor(Math.random() * 9) + 1;
  const num2 = Math.floor(Math.random() * 9) + 1;
  return {
    question: `${num1} + ${num2} = ?`,
    answer: num1 + num2,
  };
};

// Validation schema
const claimSiteSchema = Yup.object({
  name: Yup.string()
    .required("Name is required")
    .min(2, "Name must be at least 2 characters")
    .trim(),
  contact_email: Yup.string()
    .required("Email address is required")
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return false;
      return validateEmail(value);
    })
    .trim(),
  contact_phone: Yup.string().default("").trim(),
  role: Yup.string().default("").trim(),
  comment: Yup.string()
    .required("Comment is required")
    .min(30, "Comment must be at least 30 characters")
    .max(500, "Comment must not exceed 500 characters")
    .trim(),
  captcha: Yup.string()
    .required("Please solve the CAPTCHA")
    .test("captcha-validation", "Incorrect answer", function (value) {
      return value === this.options.context?.captchaAnswer?.toString();
    }),
});

// Define the form type to match our needs
type ClaimSiteFormValues = {
  name: string;
  contact_email: string;
  contact_phone: string;
  role: string;
  comment: string;
  captcha: string;
};

const ClaimSite = () => {
  const { profileId } = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [loaded, setLoaded] = useState(false);
  const [isClaming, setIsClaming] = useState(false);
  const [captchaData, setCaptchaData] = useState(generateCaptcha());
  const [pendingClaimData, setPendingClaimData] =
    useState<ClaimSiteFormValues | null>(null);

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
    setValue,
    clearErrors,
    getValues,
  } = useForm<ClaimSiteFormValues>({
    resolver: yupResolver(claimSiteSchema),
    defaultValues: {
      name: "",
      contact_email: "",
      contact_phone: "",
      role: "",
      comment: "",
      captcha: "",
    },
    mode: "onChange", // Validate on change for better UX
    context: { captchaAnswer: captchaData.answer },
  });

  const [siteDetails, setSiteDetails] = useState<any>(null);

  const fetchSiteSimplifiedDetails = async () => {
    try {
      const response = await getSiteSimplifiedDetails({
        profile_id: profileId as string,
      });
      if (response.status !== "success") {
        throw new Error(response?.message || "Failed to get site details");
      }
      setSiteDetails(response?.data);
    } catch (error) {
      console.error("Error fetching site details:", error);
    }
  };

  // Refresh CAPTCHA
  const refreshCaptcha = () => {
    const newCaptcha = generateCaptcha();
    setCaptchaData(newCaptcha);
    setValue("captcha", "");
    clearErrors("captcha");
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoaded(false);
      await fetchSiteSimplifiedDetails();
      setLoaded(true);
    };

    fetchData();
  }, [profileId]);

  // Listen for successful login and submit pending claim
  useEffect(() => {
    const handleSuccessfulLogin = () => {
      if (pendingClaimData && isAuthenticated) {
        // Submit the pending claim
        submitClaimRequest(pendingClaimData);
        setPendingClaimData(null);
      }
    };

    // Listen for login success event
    window.addEventListener("loginSuccess", handleSuccessfulLogin);

    return () => {
      window.removeEventListener("loginSuccess", handleSuccessfulLogin);
    };
  }, [isAuthenticated, pendingClaimData]);

  // Submit claim request function
  const submitClaimRequest = async (data: ClaimSiteFormValues) => {
    setIsClaming(true);

    try {
      const response = await claimSitesAdd({
        site_id: siteDetails?.site_id,
        name: data.name.trim(),
        contact_email: data.contact_email.trim(),
        contact_phone: data.contact_phone.trim() || "",
        role: data.role?.trim() || "",
        comment: data.comment.trim(),
        tags: [],
        notes: "",
      });

      showSuccessToast("Site Claim submitted");
      router.push("/s");
    } catch (error: any) {
      showErrorToast(error?.message || "Error claiming site");
    } finally {
      setIsClaming(false);
    }
  };

  const onSubmit = async (data: ClaimSiteFormValues) => {
    // Validate CAPTCHA
    if (data.captcha !== captchaData.answer.toString()) {
      showErrorToast("Incorrect CAPTCHA answer. Please try again.");
      refreshCaptcha();
      return;
    }

    // Check if user is authenticated
    if (!isAuthenticated) {
      // Store the form data for later submission
      setPendingClaimData(data);

      // Open sign-in modal with redirect parameter
      const signInEvent = new CustomEvent("openSignInModal", {
        detail: {
          message: "Please sign in to submit your site claim request.",
          messageType: "info",
        },
      });
      window.dispatchEvent(signInEvent);

      return;
    }

    // User is authenticated, submit the claim directly
    await submitClaimRequest(data);
  };

  if (!loaded) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (!siteDetails) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <h2 className="text-xl font-medium mb-2 border-red-200 text-red-800">
          Site Detail Not Found
        </h2>
      </div>
    );
  }

  return (
    <section className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <div className="flex flex-col gap-2 mb-6">
        <h2 className="text-2xl font-semibold text-[#212121] dark:text-white">
          Claim Site Profile Ownership
        </h2>
        <h2 className="text-base text-[#6B7280] dark:text-white">
          Please complete this form to claim your site and share additional
          details. A representative from Kitsa will contact you to verify your
          claim and assist you in gaining access to manage your site profile.
        </h2>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-12 gap-5 rounded-lg mt-4">
          <div className="col-span-12 flex flex-col justify-center gap-6">
            <MainCard className="p-6" border={true}>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-[#212121] dark:text-white mx-auto">
                  Site Details
                </h2>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-start">
                  <span className="text-sm text-[#595959] dark:text-white min-w-[200px]">Site Name:</span>
                  <span className="text-base font-medium text-[#212121] dark:text-white">
                    {siteDetails?.locations?.[0]?.name || "N/A"}
                  </span>
                </div>

                <div className="flex items-start">
                  <span className="text-sm text-[#595959] dark:text-white min-w-[200px]">Address:</span>
                  <span className="text-base font-medium text-[#212121] dark:text-white">
                    {siteDetails?.locations?.[0]?.address ||
                      "" +
                      " " +
                      [
                        siteDetails?.locations?.[0]?.city,
                        siteDetails?.locations?.[0]?.state,
                        siteDetails?.locations?.[0]?.zip,
                      ]
                        .filter(Boolean)
                        .join(", ") +
                      " " +
                      siteDetails?.locations?.[0]?.country ||
                      "" ||
                      "N/A"}
                  </span>
                </div>

                <div className="flex items-start">
                  <span className="text-sm text-[#595959] dark:text-white min-w-[200px]">Kitsa Profile URL:</span>
                  <a
                    href={`${window.location.origin}/s/${profileId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-medium text-blue-600 hover:text-blue-800 underline"
                  >
                    {`${window.location.origin}/s/${profileId}`}
                  </a>
                </div>
              </div>
            </MainCard>

            <MainCard className="p-6" border={true}>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-[#212121] dark:text-white mx-auto">
                  Contact Details
                </h2>
              </div>

              {/* Name and Email - One line on desktop, separate on mobile */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-[22px]">
                <TextField
                  label="Contact Name"
                  id="name"
                  placeholder="Enter contact name"
                  required
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  {...register("name")}
                  onChange={(e) => {
                    register("name").onChange(e);
                  }}
                />
                <TextField
                  label="Contact Email"
                  id="contact_email"
                  placeholder="Enter contact Email"
                  type="email"
                  required
                  error={!!errors.contact_email}
                  helperText={errors.contact_email?.message}
                  {...register("contact_email")}
                  onChange={(e) => {
                    register("contact_email").onChange(e);
                  }}
                />
              </div>

              {/* Contact Phone and Role - One line on desktop, separate on mobile */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-[22px]">
                <TextField
                  label="Contact Phone"
                  id="contact_phone"
                  placeholder="Enter contact Phone"
                  error={!!errors.contact_phone}
                  helperText={errors.contact_phone?.message}
                  {...register("contact_phone")}
                  onChange={(e) => {
                    register("contact_phone").onChange(e);
                  }}
                />
                <TextField
                  label="Role"
                  id="role"
                  placeholder="Enter role"
                  error={!!errors.role}
                  helperText={errors.role?.message}
                  {...register("role")}
                  onChange={(e) => {
                    register("role").onChange(e);
                  }}
                />
              </div>

              {/* Comment */}
              <div className="mb-6">
                <TextField
                  label="Comment"
                  id="comment"
                  placeholder="Please provide additional information about yourself that can help Kitsa validate your claim..."
                  rows={3}
                  multiple
                  required
                  error={!!errors.comment}
                  helperText={errors.comment?.message}
                  {...register("comment")}
                  onChange={(e) => {
                    register("comment").onChange(e);
                  }}
                  maxLength={500}
                  showCounter
                />
              </div>
            </MainCard>

            {/* Simple CAPTCHA */}
            <MainCard className="p-6 w-1/4 mr-auto" border={true}>
              <div className="mb-6">
                <div className="mb-4">
                  <h3 className="text-lg font-bold text-[#212121] dark:text-white mb-4">
                    Security Verification
                  </h3>

                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg font-mono font-bold text-gray-800 dark:text-gray-200">
                      {captchaData.question}
                    </span>
                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                    >
                      <span>↻</span>
                      <span>New</span>
                    </button>
                  </div>

                  <TextField
                    label="Answer"
                    id="captcha"
                    placeholder="Enter answer"
                    type="number"
                    required
                    error={!!errors.captcha}
                    helperText={errors.captcha?.message}
                    {...register("captcha")}
                    onChange={(e) => {
                      register("captcha").onChange(e);
                    }}
                    maxLength={5}
                    showCounter={false}
                  />
                </div>
              </div>
            </MainCard>

            {/* Submit Button */}
            <div className="flex justify-start gap-2">
              <Button
                title="Reset"
                variant="tertiary"
                onClick={() => {
                  // Reset form values
                  reset({
                    name: "",
                    contact_email: "",
                    contact_phone: "",
                    role: "",
                    comment: "",
                    captcha: "",
                  });

                  // Clear all errors
                  clearErrors();

                  setTimeout(() => {
                    clearErrors();
                  }, 0);

                  // Refresh CAPTCHA
                  refreshCaptcha();
                }}
              />
              <Button
                title="Send"
                variant="secondary"
                type="submit"
                disabled={isClaming}
                endIcon={
                  isClaming ? <Spin size="small" color="white" /> : undefined
                }
              />
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};

export default ClaimSite;
