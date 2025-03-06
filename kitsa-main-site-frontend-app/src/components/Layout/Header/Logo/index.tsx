import Image from 'next/image';
import Link from 'next/link';

const Logo: React.FC = () => {
  return (
    <Link href="/" className='flex items-center text-black dark:text-white text-2xl font-semibold gap-4'>
      <div className="w-auto h-auto">
        <Image
          src="/images/Logo/logo.png"
          alt="logo"
          width={35}
          height={35}
          className="h-[35px] w-auto sm:h-[35px]"
          style={{ width: 'auto' }}
          quality={100}
          priority
        />
      </div>
    </Link>
  );
};

export default Logo;