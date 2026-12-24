import { describe, it, expect } from "vitest";

import {
  createEmptyProfile,
  validateProfileInput,
  normaliseProfileInput,
} from "../src/models/profile.js";

// ==========================================
// PROFILE MODEL TESTS
// ==========================================

describe("Profile Model", () => {
  it("should create a profile with the correct owner UID", () => {
    const profile = createEmptyProfile("user123");

    expect(profile.ownerUid).toBe("user123");
  });

  it("should set safe default values", () => {
    const profile = createEmptyProfile("user123");

    expect(profile.label).toBe("");
    expect(profile.name).toBe("");
    expect(profile.bloodGroup).toBe("Unknown");
    expect(profile.organDonor).toBe("unspecified");

    expect(profile.active).toBe(false);
    expect(profile.publicToken).toBe(null);
  });

  it("should create empty medical information lists", () => {
    const profile = createEmptyProfile("user123");

    expect(profile.allergies).toEqual([]);
    expect(profile.conditions).toEqual([]);
    expect(profile.medicines).toEqual([]);
    expect(profile.contacts).toEqual([]);
  });

  it("should create empty doctor information", () => {
    const profile = createEmptyProfile("user123");

    expect(profile.doctor).toEqual({
      name: "",
      phone: "",
    });
  });

  it("should make all fields private by default", () => {
    const profile = createEmptyProfile("user123");

    expect(Object.keys(profile.visibility)).toHaveLength(8);

    Object.values(profile.visibility).forEach((value) => {
      expect(value).toBe(false);
    });
  });

  it("should create independent profile objects", () => {
    const first = createEmptyProfile("user123");
    const second = createEmptyProfile("user456");

    first.allergies.push("Peanuts");
    first.doctor.name = "Dr. Smith";
    first.visibility.name = true;

    expect(second.allergies).toEqual([]);
    expect(second.doctor.name).toBe("");
    expect(second.visibility.name).toBe(false);
  });
});

// ==========================================
// PROFILE VALIDATION TESTS
// ==========================================

describe("Profile Validation", () => {
  function validProfile() {
    return {
      ...createEmptyProfile("user123"),
      name: "Rahul",
    };
  }

  it("should reject an empty name", () => {
    const profile = validProfile();

    profile.name = "";

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
  });

  it("should reject a whitespace-only name", () => {
    const profile = validProfile();

    profile.name = "   ";

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
  });

  it("should reject a name longer than 100 characters", () => {
    const profile = validProfile();

    profile.name = "A".repeat(101);

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
  });

  it("should reject a label longer than 30 characters", () => {
    const profile = validProfile();

    profile.label = "A".repeat(31);

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.label).toBeDefined();
  });

  it("should reject an invalid blood group", () => {
    const profile = validProfile();

    profile.bloodGroup = "XYZ";

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.bloodGroup).toBeDefined();
  });

  it("should accept all valid blood groups", () => {
    const validGroups = [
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

    validGroups.forEach((group) => {
      const profile = validProfile();

      profile.bloodGroup = group;

      expect(validateProfileInput(profile).valid).toBe(true);
    });
  });

  it("should reject more than 5 contacts", () => {
    const profile = validProfile();

    profile.contacts = Array.from({ length: 6 }, () => ({
      name: "John",
      relation: "Brother",
      phone: "9876543210",
    }));

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.contacts).toBeDefined();
  });

  it("should accept exactly 5 valid contacts", () => {
    const profile = validProfile();

    profile.contacts = Array.from({ length: 5 }, () => ({
      name: "John",
      relation: "Brother",
      phone: "9876543210",
    }));

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(true);
  });

  it("should reject a contact phone containing letters", () => {
    const profile = validProfile();

    profile.contacts = [
      {
        name: "Amit",
        relation: "Brother",
        phone: "98765abc10",
      },
    ];

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.contacts).toBeDefined();
  });

  it("should reject a doctor phone containing letters", () => {
    const profile = validProfile();

    profile.doctor.phone = "98765abc10";

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.doctor).toBeDefined();
  });

  it("should accept phone numbers with allowed formatting", () => {
    const profile = validProfile();

    profile.doctor.phone = "+91 (98765) 43210";

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(true);
  });

  it("should reject phone numbers shorter than 6 characters", () => {
    const profile = validProfile();

    profile.doctor.phone = "12345";

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.doctor).toBeDefined();
  });

  it("should reject lists containing more than 20 items", () => {
    const profile = validProfile();

    profile.allergies = Array(21).fill("Peanuts");

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.allergies).toBeDefined();
  });

  it("should accept exactly 20 list items", () => {
    const profile = validProfile();

    profile.allergies = Array(20).fill("Peanuts");

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(true);
  });

  it("should reject list items longer than 100 characters", () => {
    const profile = validProfile();

    profile.allergies = ["A".repeat(101)];

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.allergies).toBeDefined();
  });

  it("should reject an invalid organ donor value", () => {
    const profile = validProfile();

    profile.organDonor = "maybe";

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(false);
    expect(result.errors.organDonor).toBeDefined();
  });

  it("should accept all valid organ donor values", () => {
    const values = ["yes", "no", "unspecified"];

    values.forEach((value) => {
      const profile = validProfile();

      profile.organDonor = value;

      expect(validateProfileInput(profile).valid).toBe(true);
    });
  });

  it("should accept a valid profile", () => {
    const profile = validProfile();

    profile.label = "Me";
    profile.bloodGroup = "O+";

    profile.contacts = [
      {
        name: "Amit",
        relation: "Brother",
        phone: "9876543210",
      },
    ];

    const result = validateProfileInput(profile);

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });
});

// ==========================================
// PROFILE NORMALISATION TESTS
// ==========================================

describe("Profile Normalisation", () => {
  it("should trim spaces from the name", () => {
    const input = {
      name: "   Rahul   ",
    };

    const result = normaliseProfileInput(input);

    expect(result.name).toBe("Rahul");
  });

  it("should trim the profile label", () => {
    const input = {
      label: "   Mother   ",
    };

    const result = normaliseProfileInput(input);

    expect(result.label).toBe("Mother");
  });

  it("should remove blank medical list items", () => {
    const input = {
      allergies: [" Peanuts ", "", "   ", " Dust "],
    };

    const result = normaliseProfileInput(input);

    expect(result.allergies).toEqual(["Peanuts", "Dust"]);
  });

  it("should normalise conditions and medicines", () => {
    const input = {
      conditions: [" Asthma ", "", " Diabetes "],
      medicines: [" Medicine A ", "   ", " Medicine B "],
    };

    const result = normaliseProfileInput(input);

    expect(result.conditions).toEqual(["Asthma", "Diabetes"]);

    expect(result.medicines).toEqual(["Medicine A", "Medicine B"]);
  });

  it("should trim contact details", () => {
    const input = {
      contacts: [
        {
          name: " Amit ",
          relation: " Brother ",
          phone: " 9876543210 ",
        },
      ],
    };

    const result = normaliseProfileInput(input);

    expect(result.contacts[0]).toEqual({
      name: "Amit",
      relation: "Brother",
      phone: "9876543210",
    });
  });

  it("should trim doctor information", () => {
    const input = {
      doctor: {
        name: " Dr. Sharma ",
        phone: " 9876543210 ",
      },
    };

    const result = normaliseProfileInput(input);

    expect(result.doctor).toEqual({
      name: "Dr. Sharma",
      phone: "9876543210",
    });
  });

  it("should not modify the original input", () => {
    const input = {
      name: " Rahul ",
      allergies: [" Peanuts "],
      contacts: [
        {
          name: " Amit ",
          relation: "Brother",
          phone: "9876543210",
        },
      ],
    };

    const result = normaliseProfileInput(input);

    expect(result.name).toBe("Rahul");
    expect(input.name).toBe(" Rahul ");

    expect(result.allergies).toEqual(["Peanuts"]);
    expect(input.allergies).toEqual([" Peanuts "]);

    expect(result.contacts[0].name).toBe("Amit");
    expect(input.contacts[0].name).toBe(" Amit ");
  });

  it("should cap the name at 100 characters", () => {
    const input = {
      name: "A".repeat(150),
    };

    const result = normaliseProfileInput(input);

    expect(result.name).toHaveLength(100);
  });

  it("should cap the label at 30 characters", () => {
    const input = {
      label: "A".repeat(50),
    };

    const result = normaliseProfileInput(input);

    expect(result.label).toHaveLength(30);
  });

  it("should cap medical list items at 100 characters", () => {
    const input = {
      allergies: ["A".repeat(150)],
    };

    const result = normaliseProfileInput(input);

    expect(result.allergies[0]).toHaveLength(100);
  });

  it("should preserve excess contacts for validation", () => {
    const input = {
      contacts: Array.from({ length: 6 }, () => ({
        name: "Amit",
        relation: "Brother",
        phone: "9876543210",
      })),
    };

    const result = normaliseProfileInput(input);

    expect(result.contacts).toHaveLength(6);
  });

  it("should preserve excess medical items for validation", () => {
    const input = {
      allergies: Array(21).fill("Peanuts"),
    };

    const result = normaliseProfileInput(input);

    expect(result.allergies).toHaveLength(21);
  });
});
