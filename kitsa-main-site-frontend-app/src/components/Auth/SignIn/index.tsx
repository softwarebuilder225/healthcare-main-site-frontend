"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import SocialSignIn from "../SocialSignIn";
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";
import { useAuth } from "@/components/Contexts/AuthContext";

interface LoginData {
  email: string;
  password: string;
}

interface LoginErrors {
  email: boolean;
  password: boolean;
}

const Signin: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { login } = useAuth();

  // Get redirect path if it exists
  const [redirectPath, setRedirectPath] = useState<string | null>(null);

  useEffect(() => {
    // Check for redirect parameter in URL
    const redirect = searchParams.get("redirect");
    if (redirect) {
      setRedirectPath(redirect);
    }
  }, [searchParams]);

  const [loginData, setLoginData] = useState<LoginData>({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<LoginErrors>({
    email: false,
    password: false,
  });

  const validateForm = (): boolean => {
    const newErrors: LoginErrors = {
      email: !loginData.email.trim(),
      password: !loginData.password.trim(),
    };

    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof LoginErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: false,
      }));
    }
  };

  // Define toast styles
  const toastStyles = {
    error: {
      style: {
        background: '#F44336',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '4px',
      },
      duration: 3000,
    },
    success: {
      style: {
        background: '#4CAF50',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '4px',
      },
      duration: 3000,
    },
    warning: {
      style: {
        background: '#FF9800',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '4px',
      },
      duration: 3000,
    },
    info: {
      style: {
        background: '#00BCD4',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '4px',
      },
      duration: 3000,
    },
    primary: {
      style: {
        background: '#2196F3',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '4px',
      },
      duration: 3000,
    },
    secondary: {
      style: {
        background: '#9E9E9E',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '4px',
      },
      duration: 3000,
    },
  };

  const loginUser = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate the form first
    if (!validateForm()) {
      toast.error("Email and password are required", {
        ...toastStyles.error,
        position: "bottom-right",
      });
      return;
    }

    setLoading(true);

    try {
      // Use the login function from AuthContext
      const success = await login({
        email: loginData.email,
        password: loginData.password,
      });

      if (success) {
        toast.success("Successfully signed in!", {
          ...toastStyles.success,
          position: "bottom-right",
        });
        
        if (redirectPath) {
          // If login was successful and there's a redirect path, redirect the user
          router.push(redirectPath);
        }
      } else {
        // This handles the case where login returns false instead of throwing an error
        toast("Invalid email or password", {
          ...toastStyles.warning,
          position: "bottom-right",
        });
      }
    } catch (err) {
      console.error("Login error:", err);
      
      // Display error toast notification
      let errorMsg = "An error occurred during sign in";
      if (err instanceof Error) {
        errorMsg = err.message || errorMsg;
      }
      
      toast.error(errorMsg, {
        ...toastStyles.error,
        position: "bottom-right",
      });
    } finally {
      setLoading(false);
    }
  };

  // Function to handle Forgot Password click
  const handleForgotPasswordClick = (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    console.log("Forgot password button clicked");

    // Close SignIn modal
    const closeSignInEvent = new CustomEvent("closeSignInModal");
    window.dispatchEvent(closeSignInEvent);

    console.log("Opening forgot password modal");
    // Open forgot password modal
    const openForgotPasswordEvent = new CustomEvent("openForgotPasswordModal", {
      detail: { closeSignIn: true },
    });
    window.dispatchEvent(openForgotPasswordEvent);
  };

  return (
    <>
      {/* Add Toaster component to render the toasts */}
      <Toaster position="bottom-right" />
      
      <div className="mb-10 text-center mx-auto inline-block">
        <Logo />
      </div>

      <SocialSignIn />

      <span className="z-1 relative my-8 block text-center before:content-[''] before:absolute before:h-px before:w-40% before:bg-dark_border before:bg-opacity-60 before:left-0 before:top-3 after:content-[''] after:absolute after:h-px after:w-40% after:bg-dark_border after:bg-opacity-60 after:top-3 after:right-0">
        <span className="text-body-secondary relative z-10 inline-block px-3 text-base text-black dark:text-white">
          OR
        </span>
      </span>

      <form onSubmit={loginUser}>
        <div className="mb-[22px]">
          <input
            type="email"
            placeholder="Email"
            name="email"
            value={loginData.email}
            onChange={handleInputChange}
            className={`w-full rounded-md border ${
              errors.email
                ? "border-red-500"
                : "border-dark_border border-opacity-60"
            } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">Email is required</p>
          )}
        </div>
        <div className="mb-[22px]">
          <input
            type="password"
            placeholder="Password"
            name="password"
            value={loginData.password}
            onChange={handleInputChange}
            className={`w-full rounded-md border ${
              errors.password
                ? "border-red-500"
                : "border-dark_border border-opacity-60"
            } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
          />
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">Password is required</p>
          )}
        </div>
        <div className="mb-9">
          <button
            type="submit"
            disabled={loading}
            className={`w-full h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? <Loader /> : "Sign In"}
          </button>
        </div>
      </form>

      <button
        onClick={handleForgotPasswordClick}
        className="mb-2 inline-block text-body text-secondary-900 hover:text-brand dark:hover:text-brand"
      >
        Forgot Password?
      </button>
      <p className="text-body text-secondary-900">
        Not a member yet?{" "}
        <button
          className="text-brand hover:underline"
          onClick={() => {
            // Close SignIn modal and open SignUp modal
            if (typeof window !== "undefined") {
              const event = new CustomEvent("openSignUpModal", {
                detail: { closeSignIn: true },
              });
              window.dispatchEvent(event);
            }
          }}
        >
          Sign Up
        </button>
      </p>
    </>
  );
};

export default Signin;