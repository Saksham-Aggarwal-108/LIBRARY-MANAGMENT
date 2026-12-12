export const isRequired = (value) => Boolean(value && String(value).trim() !== '');

export const isValidEmail = (email) => {
  const re =
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email || '').toLowerCase());
};

export const isValidPhone = (phone) => {
  const re = /^\+?[0-9]{10,14}$/;
  return re.test(String(phone || '').replace(/[\s\-()]/g, ''));
};

export function evaluatePasswordStrength(pwd) {
  const str = String(pwd || '');
  let strength = 0;

  if (str.length >= 6) strength += 1;
  if (str.length >= 10) strength += 1;
  if (/[a-z]/.test(str) && /[A-Z]/.test(str)) strength += 1;
  if (/[0-9]/.test(str)) strength += 1;
  if (/[^A-Za-z0-9]/.test(str)) strength += 1;

  if (str.length === 0) {
    return { strength: 0, width: '0%', color: '#ef4444', text: '' };
  }
  if (strength <= 1) {
    return { strength, width: '25%', color: '#ef4444', text: 'Weak' };
  }
  if (strength === 2 || strength === 3) {
    return { strength, width: '60%', color: '#f59e0b', text: 'Medium Strength' };
  }
  return { strength, width: '100%', color: '#10b981', text: 'Strong Password' };
}
