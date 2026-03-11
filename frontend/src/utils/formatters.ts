export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A';
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
};

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('en-US').format(value);
};

export const getLocationName = (locationId: string): string => {
  const locations: Record<string, string> = {
    'LOC-001': 'Downtown Pharmacy',
    'LOC-002': 'Westside Health Store',
    'LOC-003': 'North Mall Pharmacy',
  };
  return locations[locationId] || locationId;
};
