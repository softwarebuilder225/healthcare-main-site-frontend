"use client";

import { useEffect, ReactNode, useState } from "react";

interface ModalMessage {
  message: string;
  messageType: 'success' | 'error' | 'info' | '';
}

export default function AuthModalEventHandler({
  children,
  isSignInOpen,
  setIsSignInOpen,
  isSignUpOpen,
  setIsSignUpOpen,
  isForgotPasswordOpen,
  setIsForgotPasswordOpen,
  isResetPasswordOpen,
  setIsResetPasswordOpen,
  setResetPasswordData,
  navbarOpen,
  setNavbarOpen,
  mobileMenuRef,
  accountNavbarOpen,
  setAccountNavbarOpen,
  accountMenuRef,
  signInRef,
  signUpRef,
  forgotPasswordRef,
  resetPasswordRef,
  setSignInMessage
}: {
  children: ReactNode;
  isSignInOpen: boolean;
  setIsSignInOpen: (open: boolean) => void;
  isSignUpOpen: boolean;
  setIsSignUpOpen: (open: boolean) => void;
  isForgotPasswordOpen: boolean;
  setIsForgotPasswordOpen: (open: boolean) => void;
  isResetPasswordOpen: boolean;
  setIsResetPasswordOpen: (open: boolean) => void;
  setResetPasswordData: (data: { token: string; email: string }) => void;
  navbarOpen: boolean;
  setNavbarOpen: (open: boolean) => void;
  mobileMenuRef: React.RefObject<HTMLDivElement>;
  accountNavbarOpen: boolean;
  setAccountNavbarOpen: (open: boolean) => void;
  accountMenuRef: React.RefObject<HTMLDivElement>;
  signInRef: React.RefObject<HTMLDivElement>;
  signUpRef: React.RefObject<HTMLDivElement>;
  forgotPasswordRef: React.RefObject<HTMLDivElement>;
  resetPasswordRef: React.RefObject<HTMLDivElement>;
  setSignInMessage: (message: ModalMessage | null) => void;
}) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("requireAuth") === "true") {
      // Open the sign-in modal
      setIsSignInOpen(true);

      // Clean up the URL
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete("requireAuth");
      window.history.replaceState({}, "", newUrl.toString());
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        signInRef.current &&
        !signInRef.current.contains(event.target as Node)
      ) {
        setIsSignInOpen(false);
      }

      if (
        signUpRef.current &&
        !signUpRef.current.contains(event.target as Node)
      ) {
        setIsSignUpOpen(false);
      }

      if (
        forgotPasswordRef.current &&
        !forgotPasswordRef.current.contains(event.target as Node)
      ) {
        setIsForgotPasswordOpen(false);
      }

      if (
        resetPasswordRef.current &&
        !resetPasswordRef.current.contains(event.target as Node)
      ) {
        setIsResetPasswordOpen(false);
      }

      if (
        navbarOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node)
      ) {
        setNavbarOpen(false);
      }

      if (
        accountNavbarOpen &&
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountNavbarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [
    navbarOpen,
    isSignInOpen,
    isSignUpOpen,
    isForgotPasswordOpen,
    isResetPasswordOpen,
    accountNavbarOpen,
  ]);

  // Listen for modal switch events
  useEffect(() => {
    const handleOpenSignIn = (e: any) => {
      if (e.detail?.closeSignUp) {
        setIsSignUpOpen(false);
      }
      if (e.detail?.closeForgotPassword) {
        setIsForgotPasswordOpen(false);
      }
      if (e.detail?.closeResetPassword) {
        setIsResetPasswordOpen(false);
      }

      // Handle message data from email verification
      if (e.detail?.message) {
        setSignInMessage({
          message: e.detail.message,
          messageType: e.detail.messageType || 'info'
        });
      }

      setIsSignInOpen(true);
    };

    const handleOpenSignUp = (e: any) => {
      if (e.detail?.closeSignIn) {
        setIsSignInOpen(false);
      }
      setIsSignUpOpen(true);
    };

    const handleOpenForgotPassword = (e: any) => {
      if (e.detail?.closeSignIn) {
        setIsSignInOpen(false);
      }
      setIsForgotPasswordOpen(true);
    };

    const handleOpenResetPassword = (e: any) => {
      if (e.detail?.closeForgotPassword) {
        setIsForgotPasswordOpen(false);
      }
      if (e.detail?.token) {
        setResetPasswordData({
          token: e.detail.token,
          email: e.detail.email || ""
        });
      }
      setIsResetPasswordOpen(true);
    };

    const handleCloseSignIn = () => {
      setIsSignInOpen(false);
      // Clear message when modal closes
      setSignInMessage(null);
    };

    const handleCloseSignUp = () => {
      setIsSignUpOpen(false);
    };

    const handleCloseForgotPassword = () => {
      setIsForgotPasswordOpen(false);
    };

    const handleCloseResetPassword = () => {
      setIsResetPasswordOpen(false);
    };

    window.addEventListener("openSignInModal", handleOpenSignIn);
    window.addEventListener("openSignUpModal", handleOpenSignUp);
    window.addEventListener("openForgotPasswordModal", handleOpenForgotPassword);
    window.addEventListener("openResetPasswordModal", handleOpenResetPassword);
    window.addEventListener("closeSignInModal", handleCloseSignIn);
    window.addEventListener("closeSignUpModal", handleCloseSignUp);
    window.addEventListener("closeForgotPasswordModal", handleCloseForgotPassword);
    window.addEventListener("closeResetPasswordModal", handleCloseResetPassword);

    return () => {
      window.removeEventListener("openSignInModal", handleOpenSignIn);
      window.removeEventListener("openSignUpModal", handleOpenSignUp);
      window.removeEventListener("openForgotPasswordModal", handleOpenForgotPassword);
      window.removeEventListener("openResetPasswordModal", handleOpenResetPassword);
      window.removeEventListener("closeSignInModal", handleCloseSignIn);
      window.removeEventListener("closeSignUpModal", handleCloseSignUp);
      window.removeEventListener("closeForgotPasswordModal", handleCloseForgotPassword);
      window.removeEventListener("closeResetPasswordModal", handleCloseResetPassword);
    };
  }, []);

  useEffect(() => {
    if (isSignInOpen || isSignUpOpen || isForgotPasswordOpen || isResetPasswordOpen || navbarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isSignInOpen, isSignUpOpen, isForgotPasswordOpen, isResetPasswordOpen, navbarOpen]);

  return <>{children}</>;
}