"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { signIn } from "next-auth/react";
import { useAuth } from "@/components/Contexts/AuthContext";
import SocialSignIn from "../SocialSignIn";
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";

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

  const loginUser = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate the form first
    if (!validateForm()) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const result = await signIn("credentials", {
        username: loginData.email,
        password: loginData.password,
        redirect: false,
      });

      if (result?.error) {
        console.error("Login error:", result.error);
        toast.error(result.error);
        setLoading(false);
        return;
      }

      if (result?.ok) {
        toast.success("Login successful");

        // Close the modal
        const event = new CustomEvent("closeSignInModal");
        window.dispatchEvent(event);

        // Redirect if a path was specified
        handleRedirect();
      }
    } catch (error) {
      console.error(
        "Login error:",
        error instanceof Error ? error.message : String(error)
      );
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to handle redirects
  const handleRedirect = () => {
    if (redirectPath) {
      // Navigate to the redirect path
      router.push(redirectPath);

      // Remove the redirect parameter from URL (do this after redirect to prevent flicker)
      if (typeof window !== "undefined") {
        setTimeout(() => {
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete("redirect");
          window.history.replaceState({}, "", newUrl.toString());
        }, 100);
      }
    } else {
      // If no redirect path, just clean up the URL but stay on current page
      if (typeof window !== "undefined") {
        const newUrl = new URL(window.location.href);
        if (newUrl.searchParams.has("redirect")) {
          newUrl.searchParams.delete("redirect");
          window.history.replaceState({}, "", newUrl.toString());
        }
      }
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
