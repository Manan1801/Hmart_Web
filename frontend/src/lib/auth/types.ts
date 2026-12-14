export const AUTH_ROLES = {
  admin: "admin",
  buyer: "buyer",
  deliveryPartner: "delivery_partner",
} as const;

export type AuthRole = (typeof AUTH_ROLES)[keyof typeof AUTH_ROLES];

export type AuthActionState = {
  status: "idle" | "success" | "error";
  message: string;
  /** Machine-readable reason, e.g. "email_not_confirmed". */
  code?: string;
  /** Non-secret values to refill the form with after an error. */
  fields?: Record<string, string>;
};

export const initialAuthActionState: AuthActionState = {
  status: "idle",
  message: "",
};
