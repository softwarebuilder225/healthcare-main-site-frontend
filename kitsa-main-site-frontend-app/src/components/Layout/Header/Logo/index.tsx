// src/components/Layout/Logo.tsx
import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  isClickable?: boolean;
  header?: boolean;
}

const Logo: React.FC<LogoProps> = ({ isClickable = true, header = true }) => {
  const logoContent = (
    <>
      <div className="w-auto h-auto">
        <Image
          src={
            header ? "/images/Logo/logo.png" : "/images/Logo/footer-logo.svg"
          }
          alt="logo"
          width={140}
          height={0}
          className="w-[100px] h-auto sm:w-[75px] md:w-[80px] lg:w-[85px]"
          style={{ objectFit: "contain", height: "auto" }}
          priority
        />
      </div>
    </>
  );

  const sharedClasses =
    "flex flex-col items-start text-[#030405] dark:text-white text-2xl font-semibold mr-5 mb-[4px]";

  if (isClickable) {
    return (
      <Link href="/" className={sharedClasses}>
        {logoContent}
      </Link>
    );
  }

  return <div className={sharedClasses}>{logoContent}</div>;
};

export default Logo;
