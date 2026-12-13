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
  return { ok: Object.keys(errors).length === 0, values, errors };
}