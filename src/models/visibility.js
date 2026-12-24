export const PUBLIC_FIELDS = [
  "name",
  "bloodGroup",
  "allergies",
  "conditions",
  "medicines",
  "contacts",
  "doctor",
  "organDonor",
];

export function defaultVisibility() {
  return Object.fromEntries(PUBLIC_FIELDS.map((field) => [field, false]));
}
