import { BadgeCheck } from 'lucide-react';

export default function VerifiedBadge({ size = 14 }) {
  return (
    <BadgeCheck
      size={size}
      fill="#0095f6"
      color="#ffffff"
      title="Verified @gla.ac.in account"
      style={{ flexShrink: 0 }}
    />
  );
}
