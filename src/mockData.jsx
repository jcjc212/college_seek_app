
//DRAFT PALANG ITECH, MAY AYUSIN PA

// PROGRAMS
export const programs = [
  {
    id: 1,
    name: "BS Information Technology",
    careers: [
      "IT Support",
      "Software Developer",
      "Cybersecurity Analyst",
      "Data Analyst",
      "Network Administrator"
    ],
    universityIds: [1, 2, 3]
  },

  {
    id: 2,
    name: "BS Computer Science",
    careers: [
      "Software Developer",
      "AI Engineer",
      "Cybersecurity Analyst",
      "Data Analyst",
      "System Analyst"
    ],
    universityIds: [1, 2]
  },

  {
    id: 3,
    name: "BSBA Marketing",
    careers: [
      "Accountant",
      "Actuary",
      "Business Consultant",
      "Business Manager",
      "Chief Executive Officer"
    ],
    universityIds: [2, 3]
  },

  {
    id: 4,
    name: "BS Multimedia",
    careers: [
      "Graphic Designer",
      "Photographer",
      "Video Editor",
      "UI/UX Designer",
      "Animator"
    ],
    universityIds: [3]
  },

  {
    id: 5,
    name: "BS Nursing",
    careers: [
      "Nurse",
      "Health Coach",
      "Insurance Specialist",
      "Health Educator",
      "Pharmaceutical Sales Representative"
    ],
    universityIds: [3]
  }
];

// UNIVERSITIES
//might change the tuition fee to base tuition instead of min and max

export const universities = [
  {
    id: 1,
    name: "Polytechnic University of the Philippines",
    location: "Biñan",
    baseTuition: 0,

    admissionPeriod: "January - May",

    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],

    scholarshipAvailable: true,

    programIds: [1, 2]
  },

  {
    id: 2,
    name: "Malayan Colleges of Laguna",
    location: "Cabuyao",
    baseTuition: 46113,
    

    admissionPeriod: "May - August",

    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],

    scholarshipAvailable: true,

    programIds: [1, 2, 3]
  },

  {
    id: 3,
    name: "University of Cabuyao",
    location: "Cabuyao",
    baseTuition: 0,

    admissionPeriod: "March - July",

    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],

    scholarshipAvailable: false,

    programIds: [1, 3, 4]
  },

    {
    id: 4,
    name: "Polytechnic University of the Philippines",
    location: "Santa Rosa",
    baseTuition: 0,

    admissionPeriod: "March - July",

    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],

    scholarshipAvailable: false,

    programIds: [1, 3, 4]
  }
];


// SUBMISSIONS

export const submissions = [
  {
    id: "RS-0616-001",
    dateSubmitted: "August 20, 2026",
    recommendedProgramIds: [1, 2]
  },

  {
    id: "RS-0616-002",
    dateSubmitted: "August 19, 2026",
    recommendedProgramIds: [3]
  },

  {
    id: "RS-0616-003",
    dateSubmitted: "August 18, 2026",

    recommendedProgramIds: [4]
  }
];