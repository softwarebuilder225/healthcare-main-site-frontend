import { useRef, useState, useCallback, useEffect } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { ModalProps } from "@/types/header-menu";

export const useModalState = () => {
  const [modals, setModals] = useState({
    signIn: false,
    signUp: false,
    forgotPassword: false,
    resetPassword: false,
  });

  const [resetPasswordData, setResetPasswordData] = useState({
    token: "",
    email: "",
  });

  const openModal = useCallback((modalType: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [modalType]: true }));
  }, []);

  const closeModal = useCallback((modalType: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [modalType]: false }));
  }, []);

  const closeAllModals = useCallback(() => {
    setModals({
      signIn: false,
      signUp: false,
      forgotPassword: false,
      resetPassword: false,
    });
  }, []);

  return {
    modals,
    resetPasswordData,
    setResetPasswordData,
    openModal,
    closeModal,
    closeAllModals,
  };
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  ariaLabel,
  backdrop = true,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Handle Escape key press
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen && backdrop) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose, backdrop]);

  // Handle clicking outside the modal
  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    // Only close if the click was on the backdrop itself, not on the modal content
    if (event.target === event.currentTarget && backdrop) {
      onClose();
    }
  };

  // Prevent modal content clicks from closing the modal
  const handleModalClick = (event: React.MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[100]"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="relative mx-auto w-full max-w-md max-h-[80vh] overflow-y-auto rounded-lg px-8 pt-14 pb-8 text-center bg-white dark:bg-gray-600 bg-opacity-90 backdrop-blur-md"
        onClick={handleModalClick}
      >
        <button
          onClick={onClose}
          className="absolute top-0 right-0 mr-8 mt-8 dark:invert"
          aria-label={ariaLabel}
        >
          <Icon
            icon="tabler:currency-xrp"
            className="text-black hover:text-[#0057c2] text-24 inline-block me-2"
          />
        </button>
        {children}
      </div>
    </div>
  );
};