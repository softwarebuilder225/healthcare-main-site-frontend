import React from "react";
import Image from "next/image";
import Modal from "@/components/ui/Modal";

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
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      showHeader={false}
      bodyClassName="p-6"
    >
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
    </Modal>
  );
};

export default QRCodeModal;
