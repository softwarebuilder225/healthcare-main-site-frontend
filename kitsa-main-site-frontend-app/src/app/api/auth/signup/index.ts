import * as Yup from "yup";
import apiClient from "../../client";
import { RegisterData, RegisterResponse } from "@/types/auth";

// POST Register - Create new user account
const RegisterSchema = Yup.object().shape({
  name: Yup.string().when(['firstName', 'lastName'], {
    is: (firstName: string, lastName: string) => !firstName && !lastName,
    then: (schema) => schema.required("Name is required when first/last name not provided"),
    otherwise: (schema) => schema.optional(),
  }),
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
  userType: Yup.string()
    .oneOf(["patient", "site-staff", "sponsor-cro"], "Invalid user type")
    .optional(),
  firstName: Yup.string().optional(),
  lastName: Yup.string().optional(),
});

export const register = async (data: RegisterData): Promise<RegisterResponse> => {
  try {
    await RegisterSchema.validate(data);

    // Handle both name formats (either combined or split first/last name)
    let name = data.name;
    if (!name && data.firstName && data.lastName) {
      name = `${data.firstName} ${data.lastName}`;
    }

    // Validate that we have a name one way or another
    if (!name) {
      throw new Error("Name is required (either as 'name' or 'firstName' + 'lastName')");
    }

    const requestPayload = {
      name,
      email: data.email,
      password: data.password,
      userType: data.userType || "patient", // Default to patient if not specified
    };

    console.log("Registration payload prepared");

    const response = await apiClient.post("/auth/pre-register", requestPayload);

    if (response.status === 200 || response.status === 201) {
      console.log("Registration successful:", response.data);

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
    console.error("Error during registration:", error);

    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred during registration");
    }
  }
};