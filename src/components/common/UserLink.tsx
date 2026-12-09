'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';

interface UserLinkProps {
  /** Mongo id of the user. Without it the name renders as plain text. */
  userId?: string | null;
  name: ReactNode;
  className?: string;
}

/** User name that underlines on hover and opens that user's full profile. */
export function UserLink({ userId, name, className = '' }: UserLinkProps) {
  if (!userId) {
    return <span className={className}>{name}</span>;
  }
  return (
    <Link
      href={`/admin/users/${userId}`}
      title="View user profile"
      className={`underline-offset-4 decoration-1 hover:underline hover:text-blue-700 transition-colors ${className}`}
    >
      {name}
    </Link>
  );
}
