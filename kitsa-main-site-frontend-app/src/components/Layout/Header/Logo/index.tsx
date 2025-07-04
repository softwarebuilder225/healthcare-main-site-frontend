// src/components/Layout/Logo.tsx
import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  isClickable?: boolean;
}

const Logo: React.FC<LogoProps> = ({ isClickable = true }) => {
  const logoContent = (
    <>
      <div className="w-auto h-auto">
        <Image
          src="/images/Logo/logo.png"
          alt="logo"
          width={140}
          height={0}
          className="w-[100px] h-auto sm:w-[100px] md:w-[110px] lg:w-[120px]"
          style={{ objectFit: "contain", height: "auto" }}
          priority
        />
      </div>
      <span className="text-xs font-bold tracking-wider text-orange-500 mt-[2px]">
        BETA
      </span>
    </>
  );

  const sharedClasses = "flex flex-col items-start text-[#030405] dark:text-white text-2xl font-semibold";

  if (isClickable) {
    return (
      <Link href="/" className={sharedClasses}>
        {logoContent}
      </Link>
    );
  }

  return (
    <div className={sharedClasses}>
      {logoContent}
    </div>
  );
};

export default Logo;