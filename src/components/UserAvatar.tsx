import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';

interface UserAvatarProps {
  user: User | null | undefined;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  size = 'sm',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [user?.photoURL]);

  const sizeClasses =
    size === 'xs'
      ? 'w-6 h-6 text-[10px]'
      : size === 'md'
      ? 'w-9 h-9 text-sm'
      : 'w-7 h-7 text-xs';

  const initial = (user?.displayName || user?.email || 'U')
    .trim()
    .charAt(0)
    .toUpperCase();

  if (user?.photoURL && !imgError) {
    return (
      <img
        src={user.photoURL}
        alt={user.displayName || user.email || 'User'}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClasses} rounded-full object-cover border border-[#00B4D8]/70 bg-[#0B1D2E] shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClasses} rounded-full bg-[#00B4D8] text-[#102A43] font-extrabold inline-flex items-center justify-center border border-white/25 shrink-0 ${className}`}
    >
      {initial}
    </span>
  );
};
