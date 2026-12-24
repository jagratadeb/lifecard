import { defaultVisibility, PUBLIC_FIELDS } from "./visibility.js";

// ==========================================
// PROFILE LIMITS
// ==========================================

export const PROFILE_LIMITS = {
  label: 30,
  name: 100,
  listItem: 100,
  listCount: 20,
  contacts: 5,
  phone: 20,
};

// ==========================================
// ALLOWED VALUES
// ==========================================

const VALID_BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "Unknown",
];

const VALID_DONOR_VALUES = ["yes", "no", "unspecified"];

const LIST_FIELDS = ["allergies", "conditions", "medicines"];

const PHONE_REGEX = /^[+0-9 ()-]{6,20}$/;

// ==========================================
// CREATE EMPTY PROFILE
// ==========================================

export function createEmptyProfile(ownerUid) {
  return {
    ownerUid,

    label: "",
    name: "",
    bloodGroup: "Unknown",

    allergies: [],
    conditions: [],
    medicines: [],
    contacts: [],

    doctor: {
      name: "",
      phone: "",
    },

    organDonor: "unspecified",

    visibility: defaultVisibility(),

    publicToken: null,
    active: false,
  };
}

// ==========================================
// VALIDATE PROFILE INPUT
// ==========================================

export function validateProfileInput(input) {
  const errors = {};

  // 1. Validate input object
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {
      valid: false,
      errors: {
        profile: "Invalid profile data",
      },
    };
  }

  // 2. Validate name
  if (
    typeof input.name !== "string" ||
    input.name.trim().length < 1 ||
    input.name.length > PROFILE_LIMITS.name
  ) {
    errors.name = "Name must contain 1 to 100 characters";
  }

  // 3. Validate label
  if (
    typeof input.label !== "string" ||
    input.label.length > PROFILE_LIMITS.label
  ) {
    errors.label = "Label must not exceed 30 characters";
  }

  // 4. Validate blood group
  if (!VALID_BLOOD_GROUPS.includes(input.bloodGroup)) {
    errors.bloodGroup = "Invalid blood group";
  }

  // 5. Validate medical lists
  for (const field of LIST_FIELDS) {
    const list = input[field];

    if (
      !Array.isArray(list) ||
      list.length > PROFILE_LIMITS.listCount ||
      list.some(
        (item) =>
          typeof item !== "string" ||
          item.trim() === "" ||
          item.length > PROFILE_LIMITS.listItem,
      )
    ) {
      errors[field] = "Maximum 20 non-empty items, each up to 100 characters";
    }
  }

  // 6. Validate emergency contacts
  if (
    !Array.isArray(input.contacts) ||
    input.contacts.length > PROFILE_LIMITS.contacts
  ) {
    errors.contacts = "Maximum 5 emergency contacts allowed";
  } else {
    for (const contact of input.contacts) {
      if (
        !contact ||
        typeof contact !== "object" ||
        Array.isArray(contact) ||
        typeof contact.name !== "string" ||
        contact.name.trim() === "" ||
        contact.name.length > PROFILE_LIMITS.name ||
        typeof contact.relation !== "string" ||
        contact.relation.trim() === "" ||
        typeof contact.phone !== "string" ||
        !PHONE_REGEX.test(contact.phone)
      ) {
        errors.contacts = "Invalid emergency contact details";
        break;
      }
    }
  }

  // 7. Validate doctor information
  if (
    !input.doctor ||
    typeof input.doctor !== "object" ||
    Array.isArray(input.doctor) ||
    typeof input.doctor.name !== "string" ||
    input.doctor.name.length > PROFILE_LIMITS.name ||
    typeof input.doctor.phone !== "string" ||
    (input.doctor.phone !== "" && !PHONE_REGEX.test(input.doctor.phone))
  ) {
    errors.doctor = "Invalid doctor information";
  }

  // 8. Validate organ donor status
  if (!VALID_DONOR_VALUES.includes(input.organDonor)) {
    errors.organDonor = "Invalid organ donor status";
  }

  // 9. Validate visibility settings
  const visibility = input.visibility;

  if (
    !visibility ||
    typeof visibility !== "object" ||
    Array.isArray(visibility) ||
    Object.keys(visibility).length !== PUBLIC_FIELDS.length ||
    !PUBLIC_FIELDS.every((field) => typeof visibility[field] === "boolean")
  ) {
    errors.visibility = "Invalid visibility settings";
  }

  // 10. Return validation result
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

// ==========================================
// NORMALISE PROFILE INPUT
// ==========================================

export function normaliseProfileInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {};
  }

  // Create a new object to avoid changing the original
  const result = { ...input };

  // 1. Trim and limit text fields
  const textFields = {
    name: PROFILE_LIMITS.name,
    label: PROFILE_LIMITS.label,
  };

  for (const [field, maxLength] of Object.entries(textFields)) {
    if (typeof result[field] === "string") {
      result[field] = result[field].trim().slice(0, maxLength);
    }
  }

  // 2. Clean medical lists
  for (const field of LIST_FIELDS) {
    if (Array.isArray(result[field])) {
      result[field] = result[field]
        .map((item) =>
          typeof item === "string"
            ? item.trim().slice(0, PROFILE_LIMITS.listItem)
            : item,
        )
        .filter((item) => item !== "");
    }
  }

  // 3. Clean emergency contacts
  if (Array.isArray(result.contacts)) {
    result.contacts = result.contacts.map((contact) => {
      if (!contact || typeof contact !== "object" || Array.isArray(contact)) {
        return contact;
      }

      return {
        ...contact,

        name:
          typeof contact.name === "string"
            ? contact.name.trim().slice(0, PROFILE_LIMITS.name)
            : contact.name,

        relation:
          typeof contact.relation === "string"
            ? contact.relation.trim()
            : contact.relation,

        phone:
          typeof contact.phone === "string"
            ? contact.phone.trim()
            : contact.phone,
      };
    });
  }

  // 4. Clean doctor information
  if (
    result.doctor &&
    typeof result.doctor === "object" &&
    !Array.isArray(result.doctor)
  ) {
    result.doctor = {
      ...result.doctor,

      name:
        typeof result.doctor.name === "string"
          ? result.doctor.name.trim().slice(0, PROFILE_LIMITS.name)
          : result.doctor.name,

      phone:
        typeof result.doctor.phone === "string"
          ? result.doctor.phone.trim()
          : result.doctor.phone,
    };
  }

  // 5. Trim blood group and donor status
  if (typeof result.bloodGroup === "string") {
    result.bloodGroup = result.bloodGroup.trim();
  }

  if (typeof result.organDonor === "string") {
    result.organDonor = result.organDonor.trim();
  }

  return result;
}
