import * as Yup from "yup";
import apiClient from "@/app/api/client";

const SubmitContactSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  company_name: Yup.string().required("Company name is required"),
  role: Yup.string().required("Role is required"),
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  message: Yup.string().required("Message is required"),
  recipient: Yup.string().email("Invalid recipient email format").optional(),
});

interface SubmitContactData {
  name: string;
  company_name: string;
  role: string;
  email: string;
  message: string;
  recipient?: string;
}

export const submitContactForm = async (data: SubmitContactData) => {
  try {
    await SubmitContactSchema.validate(data);

    const contactData = {
      name: data.name,
      company: data.company_name,
      role: data.role,
      email: data.email,
      message: data.message,
      recipient: data.recipient || "contact@kitsa.ai",
    };

    const response = await apiClient.post("/general/contact_us", contactData);

    const responseData = response.data;

    if (response.status !== 200) {
      throw new Error(responseData?.message || "Failed to send message");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while sending the message");
    }
  }
};
