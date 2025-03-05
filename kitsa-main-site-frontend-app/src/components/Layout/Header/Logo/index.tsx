import Image from 'next/image';
import Link from 'next/link';

const Logo: React.FC = () => {
  return (
    <Link href="/" className='flex items-center text-black dark:text-white text-2xl font-semibold gap-4'>
      <div className="w-auto h-auto">
        <Image
          src="/images/Logo/logo.png"
          alt="logo"
          width={160}
          height={50}
          className="w-[80px] sm:w-[160px]"
          style={{ height: 'auto' }}
          quality={100}
          priority
        />
      </div>
    </Link>
  );
};

export default Logo;