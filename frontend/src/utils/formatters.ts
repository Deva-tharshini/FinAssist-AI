const inrFullFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

/**
 * Formats an integer rupee amount using Indian numbering (lakhs/crores).
 * Example: 48250000 -> "₹4,82,50,000"
 */
export function formatINR(amount: number): string {
  return inrFullFormatter.format(amount);
}

/**
 * Formats an INR value in concise Indian units for tight UI contexts and chart axes.
 * Example: 48250000 -> "₹4.83 Cr", 1250000 -> "₹12.5 L"
 */
export function formatINRCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (abs >= 1_00_00_000) {
    return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (abs >= 1_00_000) {
    return `${sign}₹${(abs / 1_00_000).toFixed(1)} L`;
  }
  if (abs >= 1_000) {
    return `${sign}₹${(abs / 1_000).toFixed(0)} K`;
  }
  return `${sign}₹${inrNumberFormatter.format(abs)}`;
}

export function formatIndianNumber(value: number): string {
  return inrNumberFormatter.format(value);
}

export function formatTimeShort(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getGreetingByHour(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
