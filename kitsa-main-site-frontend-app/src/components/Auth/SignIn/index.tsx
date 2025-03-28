"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { signIn } from "next-auth/react";
import { useAuth } from "@/components/Contexts/AuthContext";
import SocialSignIn from "../SocialSignIn";
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";

const Signin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, devLogin } = useAuth();
  // const isDev = process.env.NODE_ENV === "development";
  const isDev = true;

  // Get redirect path if it exists
  const [redirectPath, setRedirectPath] = useState<string | null>(null);

  useEffect(() => {
    // Check for redirect parameter in URL
    const redirect = searchParams.get("redirect");
    if (redirect) {
      setRedirectPath(redirect);
    }
  }, [searchParams]);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    checkboxToggle: false,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    email: false,
    password: false,
  });

  const validateForm = () => {
    const newErrors = {
      email: !loginData.email.trim(),
      password: !loginData.password.trim(),
    };

    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };

  const loginUser = (e: any) => {
    e.preventDefault();

    // Validate the form first
    if (!validateForm()) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);

    // For development mode, use fake authentication
    if (isDev) {
      try {
        // Create user data based on input
        const userData = {
          name: loginData.email
            ? loginData.email.split("@")[0]
            : "Development User",
          email: loginData.email,
          role: "admin",
        };

        // Use development login
        devLogin(userData);

        toast.success("Login successful");

        // Close the modal
        const event = new CustomEvent("closeSignInModal");
        window.dispatchEvent(event);

        // Redirect if a path was specified, otherwise stay on current page
        if (redirectPath) {
          // Navigate to the redirect path
          router.push(redirectPath);

          // Remove the redirect parameter from URL (do this after redirect to prevent flicker)
          setTimeout(() => {
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete("redirect");
            window.history.replaceState({}, "", newUrl.toString());
          }, 100);
        } else {
          // If no redirect path, just clean up the URL but stay on current page
          const newUrl = new URL(window.location.href);
          if (newUrl.searchParams.has("redirect")) {
            newUrl.searchParams.delete("redirect");
            window.history.replaceState({}, "", newUrl.toString());
          }
        }
      } catch (error) {
        console.error("Development login error:", error);
        toast.error("Login failed");
      } finally {
        setLoading(false);
      }

      return;
    }

    // Regular authentication flow for production
    signIn("credentials", { ...loginData, redirect: false })
      .then((callback) => {
        if (callback?.error) {
          toast.error(callback?.error);
          console.log(callback?.error);
          setLoading(false);
          return;
        }

        if (callback?.ok && !callback?.error) {
          toast.success("Login successful");

          // Get user info from the input
          const userData = {
            name: loginData.email.split("@")[0],
            email: loginData.email,
            role: "user",
          };

          // Store in context/localStorage
          login(callback.url || "fake-token", userData);

          // Close the modal
          const event = new CustomEvent("closeSignInModal");
          window.dispatchEvent(event);

          // Redirect if a path was specified, otherwise stay on current page
          if (redirectPath) {
            router.push(redirectPath);

            // Remove the redirect parameter from URL
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete("redirect");
            window.history.replaceState({}, "", newUrl.toString());
          }
        }
      })
      .catch((err) => {
        console.log(err.message);
        toast.error(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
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
            onChange={(e) => {
              setLoginData({ ...loginData, email: e.target.value });
              if (errors.email) {
                setErrors({ ...errors, email: false });
              }
            }}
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
            onChange={(e) => {
              setLoginData({ ...loginData, password: e.target.value });
              if (errors.password) {
                setErrors({ ...errors, password: false });
              }
            }}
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
            className="w-full py-3 rounded-lg text-18 text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700"
          >
            Sign In {loading && <Loader />}
          </button>
        </div>
      </form>

      <Link
        href="#"
        className="mb-2 inline-block text-body text-secondary-900 hover:text-brand dark:hover:text-brand"
      >
        Forgot Password?
      </Link>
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
