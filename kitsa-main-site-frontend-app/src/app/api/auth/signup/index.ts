import * as Yup from "yup";
import apiClient from "../../client";
import { RegisterData, RegisterResponse } from "@/types/auth";
import { AxiosError } from "axios";

// Name validation regex - allows letters, spaces, hyphens, apostrophes, and common international characters
const nameRegex = /^[a-zA-ZÀ-ÿĀ-žА-я\u4e00-\u9fff\s\-'\.]+$/;

// POST Register - Create new user account
const RegisterSchema = Yup.object().shape({
  name: Yup.string().when(["firstName", "lastName"], {
    is: (firstName: string, lastName: string) => !firstName && !lastName,
    then: (schema) =>
      schema
        .required("Name is required when first/last name not provided")
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name must not exceed 50 characters")
        .matches(
          nameRegex,
          "Name can only contain letters, spaces, hyphens, apostrophes, and periods"
        )
        .test(
          "no-leading-trailing-spaces",
          "Name cannot start or end with spaces",
          (value) => {
            return value ? value.trim() === value : true;
          }
        )
        .test(
          "no-multiple-spaces",
          "Name cannot contain multiple consecutive spaces",
          (value) => {
            return value ? !/\s{2,}/.test(value) : true;
          }
        ),
    otherwise: (schema) => schema.optional(),
  }),

  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required")
    .max(254, "Email must not exceed 254 characters") // RFC 5321 limit
    .test("email-format", "Please enter a valid email address", (value) => {
      if (!value) return false;
      // More comprehensive email validation
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return emailRegex.test(value);
    }),

  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must not exceed 128 characters")
    .required("Password is required")
    .test(
      "password-strength",
      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
      (value) => {
        if (!value) return false;
        const hasUppercase = /[A-Z]/.test(value);
        const hasLowercase = /[a-z]/.test(value);
        const hasNumber = /[0-9]/.test(value);
        return hasUppercase && hasLowercase && hasNumber;
      }
    ),

  userType: Yup.string()
    .oneOf(["patient", "site-staff", "sponsor-cro"], "Invalid user type")
    .optional(),

  firstName: Yup.string()
    .optional()
    .min(2, "First name must be at least 2 characters")
    .max(25, "First name must not exceed 25 characters")
    .matches(
      nameRegex,
      "First name can only contain letters, spaces, hyphens, apostrophes, and periods"
    )
    .test(
      "no-leading-trailing-spaces",
      "First name cannot start or end with spaces",
      (value) => {
        return value ? value.trim() === value : true;
      }
    ),

  lastName: Yup.string()
    .optional()
    .min(2, "Last name must be at least 2 characters")
    .max(25, "Last name must not exceed 25 characters")
    .matches(
      nameRegex,
      "Last name can only contain letters, spaces, hyphens, apostrophes, and periods"
    )
    .test(
      "no-leading-trailing-spaces",
      "Last name cannot start or end with spaces",
      (value) => {
        return value ? value.trim() === value : true;
      }
    ),
});

export const register = async (
  data: RegisterData
): Promise<RegisterResponse> => {
  try {
    // Validate the data first
    await RegisterSchema.validate(data, { abortEarly: false });

    // Handle both name formats (either combined or split first/last name)
    let name = data.name;
    if (!name && data.firstName && data.lastName) {
      name = `${data.firstName.trim()} ${data.lastName.trim()}`;
    }

    // Validate that we have a name one way or another
    if (!name || !name.trim()) {
      throw new Error(
        "Name is required (either as 'name' or 'firstName' + 'lastName')"
      );
    }

    // Additional validation for the combined name
    if (!nameRegex.test(name.trim())) {
      throw new Error(
        "Name can only contain letters, spaces, hyphens, apostrophes, and periods"
      );
    }

    const requestPayload = {
      name: name.trim(),
      email: data.email.toLowerCase().trim(), // Normalize email
      password: data.password,
      userType: data.userType || "patient", // Default to patient if not specified
    };

    const response = await apiClient.post("/auth/pre-register", requestPayload);

    if (response.status === 200 || response.status === 201) {
      return {
        success: true,
        message: "User registered successfully",
        user: response.data.user,
        token: response.data.token, // If backend returns a token
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Registration failed");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail || "Invalid registration data"
      );
    } else {
      throw new Error("An unexpected error occurred during registration");
    }
  }
};
