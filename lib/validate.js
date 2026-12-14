function validateInput(raw) {
  const errors = {};
  const values = {};

  if (!raw.subtotal || String(raw.subtotal).trim() === '') {
    errors.subtotal = 'Subtotal is required';
  } else if (isNaN(Number(raw.subtotal)) || Number(raw.subtotal) <= 0) {
    errors.subtotal = 'Subtotal must be a positive number';
  } else {
    values.subtotal = Number(raw.subtotal);
  }

  if (raw.distance === undefined || String(raw.distance).trim() === '') {
    errors.distance = 'Distance is required';
  } else if (isNaN(Number(raw.distance)) || Number(raw.distance) < 0) {
    errors.distance = 'Distance must be 0 or greater';
  } else {
    values.distance = Number(raw.distance);
  }

  if (raw.rushHour !== 'yes' && raw.rushHour !== 'no') {
    errors.rushHour = 'Rush hour must be yes or no';
  } else {
    values.rushHour = raw.rushHour;
  }

  if (raw.tip === undefined || String(raw.tip).trim() === '') {
    errors.tip = 'Tip is required';
  } else if (isNaN(Number(raw.tip)) || Number(raw.tip) < 0 || Number(raw.tip) > 100) {
    errors.tip = 'Tip must be between 0 and 100';
  } else {
    values.tip = Number(raw.tip);
  }

  values.promoCode = String(raw.promoCode || '').trim();

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors
  };
}

module.exports = { validateInput };