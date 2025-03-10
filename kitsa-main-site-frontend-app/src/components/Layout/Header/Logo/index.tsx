// src/components/Layout/Logo.tsx
import { Link } from "react-router-dom";
import { useNavigation } from "@/context/NavigationContext";

const Logo: React.FC = () => {
  const { setIsNavigating } = useNavigation();

  const handleClick = () => {
    setIsNavigating(true);
  };

  return (
    <Link
      to="/"
      className="flex items-center text-black dark:text-white text-2xl font-semibold gap-4"
      onClick={handleClick}
    >
      <div className="w-auto h-auto">
        <img
          src="/images/Logo/logo.png"
          alt="logo"
          className="w-[80px] h-auto sm:w-[100px] md:w-[120px] lg:w-[140px]"
          style={{ objectFit: "contain" }}
        />
      </div>
    </Link>
  );
};

export default Logo;
