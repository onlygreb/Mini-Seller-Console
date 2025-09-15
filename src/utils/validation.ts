// Validation utilities

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateLeadData = (lead: Partial<{ name: string; email: string; company: string }>): string[] => {
  const errors: string[] = [];
  
  if (lead.name && lead.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }
  
  if (lead.email && !isValidEmail(lead.email)) {
    errors.push('Please enter a valid email address');
  }
  
  if (lead.company && lead.company.trim().length < 2) {
    errors.push('Company name must be at least 2 characters long');
  }
  
  return errors;
};
