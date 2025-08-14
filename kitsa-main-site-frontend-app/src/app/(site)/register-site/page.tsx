"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined } from "@ant-design/icons";

import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import GeocoderSearchbox from "@/components/ui/GeocoderSearchbox";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { RegisterSiteRequestForm } from "@/types/managed_sites/site_register";
import { getUserProfile } from "@/app/api/user/profile";
import { createSiteRegisterRequest } from "@/app/api/kitsa-admin/claim-request-site/register-site";
import { getCountryOptions, getCountryName } from "@/utils";

// Map imports
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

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
const registerSiteRequestSchema = Yup.object({
  contact_name: Yup.string().required("Contact name is required"),
  contact_email: Yup.string()
    .required("Contact email is required")
    .email("Must be a valid email address"),
  contact_phone: Yup.string().default(""),
  role: Yup.string().default(""),
  comment: Yup.string()
    .trim()
    .min(30, "Comment must be at least 30 characters")
    .max(500, "Comment must not exceed 500 characters")
    .default(""),
  site_name: Yup.string().required("Site name is required"),
  site_address: Yup.string().required("Site address is required"),
  site_city: Yup.string().required("City is required"),
  site_state: Yup.string().required("State is required"),
  site_zip_code: Yup.string().required("Zip code is required"),
  site_country: Yup.string().required("Country is required"),
  site_latitude: Yup.number().required("Latitude is required"),
  site_longitude: Yup.number().required("Longitude is required"),
  captcha: Yup.string()
    .required("Please solve the CAPTCHA")
    .test("captcha-validation", "Incorrect answer", function (value) {
      return value === this.options.context?.captchaAnswer?.toString();
    }),
});

type RegisterSiteRequestFormValues = Yup.InferType<
  typeof registerSiteRequestSchema
>;

// Simple Map Component for Site Location
const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
}> = ({ latitude, longitude, siteName }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || !latitude || !longitude) return;

    // Set Mapbox access token
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    // Create map instance
    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [longitude, latitude],
      zoom: 12,
      attributionControl: false,
    });

    // Add navigation control
    mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Add marker
    markerRef.current = new mapboxgl.Marker({
      color: "#0E82FF",
      scale: 1.2,
    })
      .setLngLat([longitude, latitude])
      .addTo(mapRef.current);

    // Add popup if site name is provided
    if (siteName) {
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
        `<h3 class="font-semibold text-sm">${siteName}</h3>`
      );

      markerRef.current.setPopup(popup);
    }

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [latitude, longitude, siteName]);

  if (!latitude || !longitude) {
    return (
      <div className="w-full h-[250px] bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500 text-sm">Location not available</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
};

const RegisterSite = () => {
  const { user } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState<any>({});

  // Get country options for the getCountryName function
  const countryOptions = getCountryOptions();

  const router = useRouter();

  // Loading and message state
  const [isRegistering, setIsRegistering] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // CAPTCHA state
  const [captchaData, setCaptchaData] = useState(generateCaptcha());

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty },
    clearErrors,
    watch,
  } = useForm<RegisterSiteRequestFormValues>({
    resolver: yupResolver(registerSiteRequestSchema),
    defaultValues: {
      contact_name: "",
      contact_email: "",
      contact_phone: "",
      role: "",
      comment: "",
      site_name: "",
      site_address: "",
      site_city: "",
      site_state: "",
      site_zip_code: "",
      site_country: "",
      site_latitude: 0,
      site_longitude: 0,
      captcha: "",
    },
    mode: "onChange", // Validate on change for better UX
    context: { captchaAnswer: captchaData.answer },
  });

  useEffect(() => {
    const fetchData = async () => {
      if (user?.id) {
        setIsLoading(true);
        await fetchUser();
        setIsLoading(false);
      } else if (!user?.id) {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user?.id]);

  // Pre-populate form fields when profile data loads
  useEffect(() => {
    if (profile && Object.keys(profile).length > 0) {
      setValue("contact_name", profile.name || "");
      setValue("contact_email", profile.email || "");
      setValue("contact_phone", profile.phone_primary || "");
    }
  }, [profile, setValue]);

  const fetchUser = async () => {
    if (user?.id) {
      try {
        const responseData = await getUserProfile({ user_id: user?.id });
        const updatedProfile = { ...user, ...responseData };
        console.log("updatedProfile", updatedProfile);
        setProfile(updatedProfile);
      } catch (err: any) {
        setProfile({});
      }
    }
  };

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Refresh CAPTCHA
  const refreshCaptcha = () => {
    const newCaptcha = generateCaptcha();
    setCaptchaData(newCaptcha);
    setValue("captcha", "");
    clearErrors("captcha");
  };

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
        // name: site_address = "",
        zipcode: zip_code = "",
      } = {},
    } = result;

    try {
      // Extract coordinates from center [lng, lat]
      if (coordinates && Array.isArray(coordinates)) {
        setValue("site_longitude", coordinates[0]);
        setValue("site_latitude", coordinates[1]);
      }

      //setValue("site_address", site_address);
      setValue("site_city", site_city);
      setValue("site_state", site_state);
      setValue("site_zip_code", zip_code || post_code);
      setValue("site_country", site_country);

      // Clear any existing error messages and form errors
      clearMessage();
      clearErrors([
        // "site_address",
        "site_city",
        "site_state",
        "site_zip_code",
        "site_country",
        "site_latitude",
        "site_longitude",
      ]);
    } catch (error) {
      console.error("Error parsing geocoder result:", error);
      setMessage("Error parsing address. Please fill in the fields manually.");
      setMessageType("error");
    }
  };

  const onSubmit = async (data: RegisterSiteRequestFormValues) => {
    clearMessage(); // Clear any existing messages

    // Validate CAPTCHA
    if (data.captcha !== captchaData.answer.toString()) {
      showErrorToast("Incorrect CAPTCHA answer. Please try again.");
      refreshCaptcha();
      return;
    }

    setIsRegistering(true);

    try {
      // Convert form data to the expected format
      const formData: RegisterSiteRequestForm = {
        contact_name: data.contact_name,
        contact_email: data.contact_email,
        contact_phone: data.contact_phone,
        role: data.role,
        comment: data.comment,
        site_name: data.site_name,
        site_address: data.site_address,
        site_city: data.site_city,
        site_state: data.site_state,
        site_zip_code: data.site_zip_code,
        site_country: data.site_country,
        site_latitude: data.site_latitude,
        site_longitude: data.site_longitude,
      };

      await createSiteRegisterRequest(formData);

      showSuccessToast("Site registration request submitted successfully!");
      setMessage(
        "Your site registration request has been submitted successfully. Our team will review your submission and contact you soon."
      );
      setMessageType("success");

      clearErrors();
      reset(); // Reset form after successful submission
      refreshCaptcha(); // Reset CAPTCHA after successful submission

      // Optionally redirect after a delay
      setTimeout(() => {
        router.push("/");
      }, 3000);
    } catch (error) {
      console.error(`Error: `, error);

      let errorMessage =
        (error instanceof Error && error.message) ||
        `Failed to register site request. Please try again.`;
      showErrorToast(errorMessage);
      refreshCaptcha(); // Reset CAPTCHA on error
    } finally {
      setIsRegistering(false);
    }
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
  };

  const handleReset = () => {
    clearErrors();
    clearMessage();
    reset({
      contact_name: profile?.name || "",
      contact_email: profile?.email || "",
      contact_phone: profile?.phone_primary || "",
      role: "",
      comment: "",
      site_name: "",
      site_address: "",
      site_city: "",
      site_state: "",
      site_zip_code: "",
      site_country: "",
      site_latitude: 0,
      site_longitude: 0,
      captcha: "",
    });
    refreshCaptcha(); // Reset CAPTCHA when form is reset
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "",
    };

    return (
      <div
        className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}
      >
        <div className="pr-8">{message}</div>
        <button
          type="button"
          onClick={clearMessage}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[300px] w-full">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <section className="relative pb-0 pt-4 font-roboto">
      <div className="container mx-auto lg:max-w-screen-lg md:max-w-screen-md mt-0 sm:mt-4 mb-10 px-4">
        {/* Page Header */}
        <div className="flex flex-col gap-2 mb-6">
          <h2 className="text-2xl text-center font-semibold text-[#212121] dark:text-white">
            Register Your Clinical Trial Site
          </h2>
          <p className="text-base text-center text-[#6B7280] dark:text-white">
            Join the Kitsa marketplace and connect with pharmaceutical companies
            looking for clinical trial sites. Complete the form below to
            register your site and showcase your capabilities to potential
            sponsors.
          </p>
        </div>

        {/* Display message */}
        {renderMessage()}

        <form
          onSubmit={handleSubmit(onSubmit as any, onFormError)}
          className="space-y-6"
        >
          <div className="grid grid-cols-12 gap-5 rounded-lg mt-4">
            <div className="col-span-12 flex flex-col justify-center gap-6">
              <div className="grid grid-cols-12 gap-6">
                {/* Site Details */}
                <div className="col-span-12 lg:col-span-5">
                  <MainCard className="p-6 h-full" border={true}>
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-[#212121] dark:text-white">
                        Site Details
                      </h3>
                      <p className="text-sm text-[#6B7280] dark:text-gray-300 mt-1">
                        Please provide your Site Name and Address.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 mb-4">
                      <div className="col-span-1">
                        <TextField
                          label="Site Name"
                          id="site_name"
                          placeholder="Enter your site/facility name"
                          required
                          error={!!errors.site_name}
                          helperText={errors.site_name?.message}
                          disabled={isRegistering}
                          {...register("site_name")}
                          onChange={(e) => {
                            clearMessage();
                            register("site_name").onChange(e);
                          }}
                        />
                      </div>
                    </div>

                    {/* Geocoder Search - Only show after site name is entered */}
                    {watch("site_name") && (
                      <div className="mb-4">
                        <div className="flex items-center mb-1 h-6">
                          <label className="block text-sm text-link-100">
                            Site Address
                          </label>
                          <span
                            className="text-red-600 ml-1"
                            aria-label="required"
                          >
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
                          Start typing your address to auto-fill the location
                          fields below
                        </p>
                        {/* Only show error when there are validation errors */}
                        {(!watch("site_city") ||
                          !watch("site_state") ||
                          !watch("site_zip_code")) &&
                          errors.site_address && (
                            <p className="mt-1 text-sm text-red-600">
                              {errors.site_address.message}
                            </p>
                          )}
                      </div>
                    )}

                    {/* Address Details and Map - Only show after address is selected */}
                    {watch("site_city") &&
                      watch("site_state") &&
                      watch("site_zip_code") && (
                        <div className="flex flex-col gap-4">
                          {/* Address Fields */}
                          <div>
                            <TextField
                              label="Street address (Line 1)"
                              id="site_address"
                              placeholder="Enter your street address"
                              required
                              error={!!errors.site_address}
                              helperText={errors.site_address?.message}
                              disabled={isRegistering}
                              {...register("site_address")}
                              onChange={(e) => {
                                clearMessage();
                                register("site_address").onChange(e);
                              }}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              City/State/ZIP are set from the picker above.
                            </p>
                          </div>
                          <div>
                            <div className="col-span-1">
                              {/* Address Display - Only show when city, state, zip are available */}
                              {watch("site_city") &&
                                watch("site_state") &&
                                watch("site_zip_code") && (
                                  <div className="bg-green-50 p-3 rounded">
                                    <div className="flex flex-col gap-1">
                                      <span className="text-sm text-green-800 dark:text-white">
                                        Please Verify Complete Address:
                                      </span>
                                      <span className="text-base font-medium text-green-700 dark:text-white">
                                        {[
                                          watch("site_address"),
                                          watch("site_city"),
                                          watch("site_state"),
                                          watch("site_zip_code"),
                                          watch("site_country"),
                                        ]
                                          .filter(Boolean)
                                          .join(", ")}
                                      </span>
                                    </div>
                                  </div>
                                )}
                            </div>
                          </div>
                          {/* Site Location Map */}
                          <SiteLocationMap
                            latitude={watch("site_latitude")}
                            longitude={watch("site_longitude")}
                            siteName={watch("site_name")}
                          />
                        </div>
                      )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="col-span-1 hidden">
                        <TextField
                          label="City"
                          id="site_city"
                          placeholder="Auto-filled from address search"
                          required
                          readOnly
                          error={!!errors.site_city}
                          helperText={errors.site_city?.message}
                          disabled={true}
                          {...register("site_city")}
                          className="bg-gray-50"
                        />
                      </div>
                      <div className="col-span-1 hidden">
                        <TextField
                          label="State"
                          id="site_state"
                          placeholder="Auto-filled from address search"
                          required
                          readOnly
                          error={!!errors.site_state}
                          helperText={errors.site_state?.message}
                          disabled={true}
                          {...register("site_state")}
                          className="bg-gray-50"
                        />
                      </div>
                      <div className="col-span-1 hidden">
                        <TextField
                          label="Zip Code"
                          id="site_zip_code"
                          placeholder="Auto-filled from address search"
                          required
                          readOnly
                          error={!!errors.site_zip_code}
                          helperText={errors.site_zip_code?.message}
                          disabled={true}
                          {...register("site_zip_code")}
                          className="bg-gray-50"
                        />
                      </div>
                      <div className="col-span-1 hidden">
                        <TextField
                          label="Country"
                          id="site_country"
                          placeholder="Auto-filled from address search"
                          required
                          readOnly
                          error={!!errors.site_country}
                          helperText={errors.site_country?.message}
                          disabled={true}
                          {...register("site_country")}
                          className="bg-gray-50"
                        />
                      </div>
                    </div>
                  </MainCard>
                </div>

                <div className="col-span-12 lg:col-span-7 flex flex-col gap-2">
                  {/* Contact Details */}

                  <MainCard className="p-6" border={true}>
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-[#212121] dark:text-white">
                        Contact Details
                      </h3>
                      <p className="text-sm text-[#6B7280] dark:text-gray-300 mt-1">
                        Provide your contact details for communication regarding
                        this registration.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="col-span-1">
                        <TextField
                          label="Contact Name"
                          id="contact_name"
                          placeholder="Enter contact name"
                          required
                          error={!!errors.contact_name}
                          helperText={errors.contact_name?.message}
                          disabled={isRegistering}
                          {...register("contact_name")}
                          onChange={(e) => {
                            clearMessage();
                            register("contact_name").onChange(e);
                          }}
                        />
                      </div>
                      <div className="col-span-1">
                        <TextField
                          label="Contact Email"
                          id="contact_email"
                          placeholder="Enter contact email"
                          type="email"
                          required
                          error={!!errors.contact_email}
                          helperText={errors.contact_email?.message}
                          disabled={isRegistering}
                          {...register("contact_email")}
                          onChange={(e) => {
                            clearMessage();
                            register("contact_email").onChange(e);
                          }}
                        />
                      </div>
                      <div className="col-span-1">
                        <TextField
                          label="Contact Phone"
                          id="contact_phone"
                          placeholder="Enter contact phone"
                          error={!!errors.contact_phone}
                          helperText={errors.contact_phone?.message}
                          disabled={isRegistering}
                          {...register("contact_phone")}
                          onChange={(e) => {
                            clearMessage();
                            register("contact_phone").onChange(e);
                          }}
                        />
                      </div>
                      <div className="col-span-1">
                        <TextField
                          label="Role"
                          id="role"
                          placeholder="Enter your role"
                          error={!!errors.role}
                          helperText={errors.role?.message}
                          disabled={isRegistering}
                          {...register("role")}
                          onChange={(e) => {
                            clearMessage();
                            register("role").onChange(e);
                          }}
                        />
                      </div>
                    </div>

                    {/* Comment Field - Full Width */}
                    <div className="mt-6">
                      <TextField
                        label="Comment"
                        id="comment"
                        placeholder="Please provide additional information about your site that can help us validate your registration. Include details about your facilities, research experience, therapeutic areas of expertise, or any other relevant information..."
                        rows={4}
                        multiple
                        required
                        error={!!errors.comment}
                        helperText={errors.comment?.message}
                        disabled={isRegistering}
                        {...register("comment")}
                        onChange={(e) => {
                          clearMessage();
                          register("comment").onChange(e);
                        }}
                        maxLength={500}
                        showCounter
                      />
                    </div>
                  </MainCard>
                  {/* Simple CAPTCHA */}
                  <MainCard className="p-6 w-full mr-auto" border={true}>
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
                            className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1 transition-colors duration-200"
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
                          disabled={isRegistering}
                          {...register("captcha")}
                          onChange={(e) => {
                            clearMessage();
                            register("captcha").onChange(e);
                          }}
                          maxLength={5}
                          showCounter={false}
                          showArrow={false}
                        />
                      </div>
                    </div>
                  </MainCard>
                </div>
              </div>
            </div>
            <div className="col-span-12 flex flex-col justify-center gap-6">
              {/* Submit Buttons */}
              <div className="flex justify-end gap-4">
                <Button
                  title="Reset"
                  variant="tertiary"
                  type="button"
                  onClick={handleReset}
                  disabled={isRegistering}
                />
                <Button
                  title={isRegistering ? "Sending..." : "Send"}
                  variant="secondary"
                  type="submit"
                  disabled={isRegistering}
                  endIcon={
                    isRegistering ? (
                      <Spin size="small" color="white" />
                    ) : undefined
                  }
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default RegisterSite;
