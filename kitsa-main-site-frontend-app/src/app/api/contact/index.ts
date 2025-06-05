import * as Yup from "yup";
import apiClient from "../client";

// POST Contact Form - Submit contact form data
const SubmitContactFormSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  company_name: Yup.string().required("Company name is required"),
  role: Yup.string().required("Role is required"),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  message: Yup.string().required("Message is required"),
  recipient: Yup.string().email("Invalid recipient email format").optional(),
});

interface SubmitContactFormData {
  name: string;
  company_name: string;
  role: string;
  email: string;
  message: string;
  recipient?: string;
}

interface ContactFormResponse {
  success: boolean;
  message?: string;
  data?: any;
}

export const submitContactForm = async (data: SubmitContactFormData): Promise<ContactFormResponse> => {
  try {
    await SubmitContactFormSchema.validate(data);

    console.log("Submitting contact form with data:", data);

    // Prepare the contact data - ensure field names match backend expectations
    const contactData = {
      name: data.name,
      company: data.company_name, // Transform company_name -> company
      role: data.role,
      email: data.email,
      message: data.message,
      recipient: data.recipient || "contact@kitsa.ai", // Default recipient
    };

    console.log("Prepared contact data:", contactData);

    const response = await apiClient.post("/website_util/contact_us", contactData);

    if (response.status === 200 || response.status === 201) {
      console.log("Contact form submitted successfully:", response.data);

      return {
        success: true,
        message: "Message sent successfully",
        data: response.data,
      };
    } else {
      throw new Error(response.data.message || "Failed to send message");
    }
  } catch (error) {
    console.error("Error submitting contact form:", error);

    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while sending the message");
    }
  }
};