function calculatorOrder(input) {
  const subtotal = Number(input.subtotal);
  const distance = Number(input.distance);
  const rushHour = input.rushHour === 'yes';
  const promoCode = String(input.promoCode || '').trim().toUpperCase();
  const tipPercent = Number(input.tip);

  let deliveryFee = 500;
  if (distance > 3) {
    deliveryFee += Math.ceil(distance - 3) * 150;
  }
  if (rushHour) {
    deliveryFee *= 1.5;
  }
  if (subtotal > 15000) {
    deliveryFee = 0;
  }

  let discount = 0;
  if (promoCode === 'STUDENT10') {
    discount = subtotal * 0.10;
  }

  const discountedSubtotal = subtotal - discount;
  const tipAmount = discountedSubtotal * (tipPercent / 100);
  const total = discountedSubtotal + deliveryFee + tipAmount;

  let category = 'Normal';
  if (deliveryFee === 0) category = 'Free Delivery';
  else if (promoCode === 'STUDENT10') category = 'Student Promo';
  else if (rushHour) category = 'Rush Hour';

  return { deliveryFee: Number(deliveryFee.toFixed(2)), 
           discount: Number(discount.toFixed(2)), 
           tip: Number(tipAmount.toFixed(2)), 
           total: Number(total.toFixed(2)), 
           category 
        };

}

module.exports = {calculatorOrder };