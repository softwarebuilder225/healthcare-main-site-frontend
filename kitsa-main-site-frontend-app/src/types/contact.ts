// Define our form state interface
export interface ContactFormState {
  first_name: string;
  last_name: string;
  email: string;
  company_name: string;
  role: string;
  message: string;
}

// Define error state interface
export interface ErrorState {
  error: boolean;
  message: string;
}

// Define validation errors interface
export interface ValidationErrors {
  first_name: ErrorState;
  last_name: ErrorState;
  email: ErrorState;
  company_name: ErrorState;
  role: ErrorState;
  message: ErrorState;
}

// Define touched fields interface
export interface TouchedFields {
  first_name: boolean;
  last_name: boolean;
  email: boolean;
  company_name: boolean;
  role: boolean;
  message: boolean;
}

/***
 * Get in touch form data interface
 * This interface defines the structure of the data submitted through the "Get in Touch" form.
 * It includes fields for the user's name, company name, email, role, and message.
 ***/

export interface GetinTouchFormData {
  name: string;
  company_name: string;
  email: string;
  role: string;
  message: string;
}

export interface FormValidationErrors {
  name: ErrorState;
  company_name: ErrorState;
  email: ErrorState;
  role: ErrorState;
  message: ErrorState;
}

export interface FormTouchedFields {
  name: boolean;
  company_name: boolean;
  email: boolean;
  role: boolean;
  message: boolean;
}
