interface StatusBadgeProps {
  label: string;
  tone?: 'blue' | 'emerald' | 'amber' | 'red' | 'purple' | 'slate';
}

const TONE_CLASSES: Record<NonNullable<StatusBadgeProps['tone']>, string> = {
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  purple: 'bg-purple-50 text-purple-700 ring-purple-600/20',
  slate: 'bg-slate-100 text-slate-700 ring-slate-500/20',
};

export function StatusBadge({ label, tone = 'slate' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${TONE_CLASSES[tone]}`}
    >
      {label.replace(/_/g, ' ')}
    </span>
  );
}

export function toneForSubscriptionStatus(
  status?: string,
): StatusBadgeProps['tone'] {
  switch ((status || '').toLowerCase()) {
    case 'active':
    case 'subscribed':
    case 'renewed':
      return 'emerald';
    case 'trialing':
    case 'trial_started':
      return 'blue';
    case 'admin_assigned':
      return 'purple';
    case 'cancelled':
    case 'expired':
      return 'red';
    default:
      return 'slate';
  }
}

export function formatEventLabel(event: string): string {
  switch (event.toLowerCase()) {
    case 'trial_started':
      return 'Trial Started';
    case 'subscribed':
      return 'Subscribed';
    case 'renewed':
      return 'Renewed';
    case 'cancelled':
      return 'Cancelled';
    case 'admin_assigned':
      return 'Admin Assigned';
    default:
      return event ? event.replace(/_/g, ' ') : 'Event';
  }
}
