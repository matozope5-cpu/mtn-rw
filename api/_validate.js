/* Shared server-side validation for /api/validate-step and /api/apply — Rwanda (RWF) */

const MONTHS_DAYS = (y, m) => new Date(y, m, 0).getDate();

const LIMITS = {
  minAmount: 35800,
  maxAmount: 3576300,
  minIncome: 35800,
  minAge: 18,
  validTerms: [1, 3, 6, 12, 24],
  validEmployments: [
    'Employed full-time', 'Employed part-time', 'Self-employed',
    'Business owner', 'Student', 'Other'
  ]
};

function today(){
  const t = new Date();
  return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() };
}

export function validateLoan(data){
  const errors = {};
  const amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount < LIMITS.minAmount || amount > LIMITS.maxAmount){
    errors.amount = 'Enter an amount between RWF 35,800 and RWF 3,576,300.';
  }
  const term = Number(data.term);
  if (!LIMITS.validTerms.includes(term)){
    errors.term = 'Choose a valid repayment period.';
  }
  if (!data.purpose || typeof data.purpose !== 'string' || !data.purpose.trim()){
    errors.purpose = 'Select a purpose.';
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function validatePersonal(data){
  const errors = {};
  if (!data.fullname || data.fullname.trim().length < 2){
    errors.fullname = 'Enter your full name.';
  }
  const day = Number(data.dobDay), month = Number(data.dobMonth), year = Number(data.dobYear);
  if (!day || !month || !year){
    errors.dobDay = 'Enter your date of birth.';
  } else {
    const valid = day >= 1 && day <= MONTHS_DAYS(year, month);
    if (!valid){
      errors.dobDay = 'Enter a valid date of birth.';
    } else {
      const dob = new Date(year, month - 1, day);
      const t = today();
      let age = t.y - dob.getFullYear();
      const m = (t.m - 1) - dob.getMonth();
      if (m < 0 || (m === 0 && t.d < dob.getDate())) age--;
      if (age < LIMITS.minAge){
        errors.dobYear = 'You must be 18 or older to apply.';
      }
    }
  }
  if (!data.city || data.city.trim().length < 2){
    errors.city = 'Enter your city or town.';
  }
  const p = String(data.phone || '');
  const okPhone =
    /^07[2389]\d{7}$/.test(p) ||     // 078…, 079…, 072…, 073…
    /^\+250[78]\d{8}$/.test(p) ||     // +250 78… / +250 79…
    /^250[78]\d{8}$/.test(p);          // 250 78… / 250 79…
  if (!okPhone){
    errors.phone = 'Enter a valid Rwandan number: 078… or +250 78…';
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){
    errors.email = 'Enter a valid email address.';
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function validateIncome(data){
  const errors = {};
  if (!LIMITS.validEmployments.includes(data.employment)){
    errors.employment = 'Select your employment status.';
  }
  const inc = Number(data.income);
  if (!Number.isFinite(inc) || inc < LIMITS.minIncome){
    errors.income = 'Enter your monthly income (at least RWF 35,800).';
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function validateAgreement(data){
  const errors = {};
  if (data.agree !== true){
    errors.agree = 'You must accept the terms to continue.';
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function validateWholeApplication(body){
  const loan     = validateLoan(body.loan || {});
  const personal = validatePersonal(body.personal || {});
  const income   = validateIncome(body.income || {});
  const errors   = { ...loan.errors, ...personal.errors, ...income.errors };
  return { ok: Object.keys(errors).length === 0, errors };
}