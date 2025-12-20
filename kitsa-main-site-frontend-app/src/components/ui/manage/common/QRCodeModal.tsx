import React from "react";
import Image from "next/image";
import { CloseOutlined } from "@ant-design/icons";

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  qrCodeUrl: string;
  alt?: string;
}

const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  qrCodeUrl,
  alt = "QR Code",
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 max-w-md w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Close"
        >
          <CloseOutlined className="text-lg" />
        </button>

        {/* QR Code Image */}
        <div className="flex justify-center items-center">
          <Image
            src={qrCodeUrl}
            alt={alt}
            width={400}
            height={400}
            className="rounded"
            unoptimized
          />
        </div>
      </div>
    </div>
  );
};

export default QRCodeModal;
