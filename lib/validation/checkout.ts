export interface AddressInput {
  fullName: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CheckoutInput {
  email: string;
  phone: string;
  shipping: AddressInput;
  billingSameAsShipping: boolean;
  billing: AddressInput;
  shippingMethodId: string;
}

export type CheckoutErrors = Record<string, string>;

export const emptyAddress = (): AddressInput => ({
  fullName: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "US",
});

function validateAddress(prefix: string, a: AddressInput, errors: CheckoutErrors) {
  if (!a.fullName.trim()) errors[`${prefix}.fullName`] = "Full name is required.";
  if (!a.line1.trim()) errors[`${prefix}.line1`] = "Street address is required.";
  if (!a.city.trim()) errors[`${prefix}.city`] = "City is required.";
  if (!a.state.trim()) errors[`${prefix}.state`] = "State is required.";
  if (!/^\d{5}(-\d{4})?$/.test(a.postalCode.trim()))
    errors[`${prefix}.postalCode`] = "Enter a valid ZIP code (e.g. 94107).";
}

export function validateCheckout(input: CheckoutInput): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()))
    errors.email = "Enter a valid email address.";
  if (input.phone.trim() && !/^[\d\s()+.-]{7,20}$/.test(input.phone.trim()))
    errors.phone = "Enter a valid phone number.";
  validateAddress("shipping", input.shipping, errors);
  if (!input.billingSameAsShipping) validateAddress("billing", input.billing, errors);
  if (!input.shippingMethodId) errors.shippingMethodId = "Choose a shipping method.";
  return errors;
}
