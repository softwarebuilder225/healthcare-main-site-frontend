// src/components/Layout/Logo.tsx
import Link from "next/link";
import Image from "next/image";

const Logo: React.FC = () => {
  return (
    <Link
      href="/"
      className="flex flex-col items-start text-[#030405] dark:text-white text-2xl font-semibold"
    >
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
    </Link>
  );
};

export default Logo;
