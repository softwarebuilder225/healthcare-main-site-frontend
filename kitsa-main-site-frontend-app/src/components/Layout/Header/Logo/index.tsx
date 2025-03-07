import Image from "next/image";
import NextLink from "next/link";

const Logo: React.FC = () => {
  return (
    <NextLink
      href="/"
      className="flex items-center text-black dark:text-white text-2xl font-semibold gap-4"
    >
      <div className="w-auto h-auto">
        <Image
          src="/images/Logo/logo.png"
          alt="logo"
          width={160}
          height={50}
          className="w-[80px] h-auto sm:w-[100px] md:w-[120px] lg:w-[160px]"
          style={{ objectFit: "contain" }}
          quality={100}
          priority
        />
      </div>
    </NextLink>
  );
};

export default Logo;
