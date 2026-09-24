
// di ko pa nattry gamitin mwehe, ayusin ko nalang pag may mali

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
    universityIds: [1, 2, 3, 4, 5],
    recommendationCount: 2
  },

  {
    id: 2,
    name: "BS Computer Science",
    careers: [
      "Software Developer",
      "AI Engineer",
      "Cybersecurity Analyst",
      "Data Analyst",
      "Systems Analyst"
    ],
    universityIds: [1, 2, 6, 7, 8],
    recommendationCount: 3
  },

  {
    id: 3,
    name: "BS Business Administration - Marketing",
    careers: [
      "Marketing Specialist",
      "Business Consultant",
      "Business Manager",
      "Marketing Manager",
      "Chief Executive Officer"
    ],
    universityIds: [2, 3, 8, 9, 10],
    recommendationCount: 1
  },

  {
    id: 4,
    name: "BS Multimedia Arts",
    careers: [
      "Graphic Designer",
      "Photographer",
      "Video Editor",
      "UI/UX Designer",
      "Animator"
    ],
    universityIds: [3, 4, 10, 11, 12],
    recommendationCount: 4
  },

  {
    id: 5,
    name: "BS Nursing",
    careers: [
      "Registered Nurse",
      "Health Educator",
      "Health Coach",
      "Insurance Specialist",
      "Pharmaceutical Sales Representative"
    ],
    universityIds: [3, 5, 11, 12, 13],
    recommendationCount: 2
  },

  {
    id: 6,
    name: "BS Accountancy",
    careers: [
      "Accountant",
      "Auditor",
      "Financial Analyst",
      "Tax Consultant",
      "Management Accountant"
    ],
    universityIds: [2, 6, 8, 12, 13],
    recommendationCount: 3
  },

  {
    id: 7,
    name: "BS Psychology",
    careers: [
      "Psychometrician",
      "Human Resources Specialist",
      "Guidance Counselor",
      "Behavioral Researcher",
      "Psychology Assistant"
    ],
    universityIds: [4, 7, 9, 13, 14],
    recommendationCount: 1
  },

  {
    id: 8,
    name: "BS Civil Engineering",
    careers: [
      "Civil Engineer",
      "Structural Engineer",
      "Construction Engineer",
      "Project Engineer",
      "Transportation Engineer"
    ],
    universityIds: [1, 5, 8, 14, 13],
    recommendationCount: 2
  },

  {
    id: 9,
    name: "BS Mechanical Engineering",
    careers: [
      "Mechanical Engineer",
      "Manufacturing Engineer",
      "Automotive Engineer",
      "Maintenance Engineer",
      "Design Engineer"
    ],
    universityIds: [5, 9, 12, 15],
    recommendationCount: 3
  },

  {
    id: 10,
    name: "BS Electrical Engineering",
    careers: [
      "Electrical Engineer",
      "Power Systems Engineer",
      "Electronics Engineer",
      "Control Engineer",
      "Electrical Design Engineer"
    ],
    universityIds: [1, 6, 10, 14],
    recommendationCount: 1
  },

  {
    id: 11,
    name: "BS Hospitality Management",
    careers: [
      "Hotel Manager",
      "Event Coordinator",
      "Restaurant Manager",
      "Guest Relations Officer",
      "Travel Coordinator"
    ],
    universityIds: [3, 7, 11, 13],
    recommendationCount: 2
  },

  {
    id: 12,
    name: "BS Tourism Management",
    careers: [
      "Tourism Officer",
      "Travel Consultant",
      "Tour Coordinator",
      "Flight Attendant",
      "Tour Guide"
    ],
    universityIds: [4, 8, 11, 15],
    recommendationCount: 3
  },

  {
    id: 13,
    name: "BS Education",
    careers: [
      "Elementary Teacher",
      "Secondary Teacher",
      "School Coordinator",
      "Education Specialist",
      "Academic Adviser"
    ],
    universityIds: [2, 6, 10, 13],
    recommendationCount: 1
  },

  {
    id: 14,
    name: "BS Communication",
    careers: [
      "Public Relations Specialist",
      "Content Writer",
      "Media Specialist",
      "Communications Officer",
      "Broadcasting Specialist"
    ],
    universityIds: [7, 9, 12, 14],
    recommendationCount: 2
  },

  {
    id: 15,
    name: "BS Data Science",
    careers: [
      "Data Scientist",
      "Data Analyst",
      "Machine Learning Engineer",
      "Business Intelligence Analyst",
      "Data Engineer"
    ],
    universityIds: [1, 6, 10, 15],
    recommendationCount: 3
  }
];


// UNIVERSITIES

export const universities = [
  {
    id: 1,
    name: "Polytechnic University of the Philippines - Biñan",
    address: "Address",
    barangay: "Barangay",
    city: "Biñan",
    minTuition: 0,
    maxTuition: 20000,
    admissionPeriod: "January - May",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: true,
    programIds: [1, 2, 8, 10, 15]
  },

  {
    id: 2,
    name: "Malayan Colleges of Laguna",
    address: "Address",
    barangay: "Barangay",
    city: "Cabuyao",
    minTuition: 30000,
    maxTuition: 46113,
    admissionPeriod: "May - August",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: true,
    programIds: [1, 2, 3, 6, 13]
  },

  {
    id: 3,
    name: "University of Cabuyao",
    address: "Address",
    barangay: "Barangay",
    city: "Cabuyao",
    minTuition: 0,
    maxTuition: 7000,
    admissionPeriod: "March - July",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],
    scholarshipAvailable: false,
    programIds: [1, 3, 4, 5, 11]
  },

  {
    id: 4,
    name: "Polytechnic University of the Philippines - Santa Rosa",
    address: "Address",
    barangay: "Barangay",
    city: "Santa Rosa",
    minTuition: 0,
    maxTuition:0,
    admissionPeriod: "March - July",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],
    scholarshipAvailable: false,
    programIds: [1, 4, 7, 12]
  },

  {
    id: 5,
    name: "St. Vincent College of Cabuyao",
    address: "Address",
    barangay: "Barangay",
    city: "Calamba",
    minTuition: 15000,
    maxTuition: 35000,
    admissionPeriod: "April - July",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: true,
    programIds: [1, 5, 8, 9]
  },

  {
    id: 6,
    name: "STI College",
    address: "Address",
    barangay: "Barangay",
    city: "Biñan",
    minTuition: 30000,
    maxTuition: 42000,
    admissionPeriod: "May - August",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],
    scholarshipAvailable: true,
    programIds: [2, 6, 10, 13, 15]
  },

  {
    id: 7,
    name: "Our Lady of Fatima University",
    address: "Address",
    barangay: "Barangay",
    city: "Santa Rosa",
    minTuition: 30000,
    maxTuition: 38000,
    admissionPeriod: "April - August",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: true,
    programIds: [2, 7, 11, 12, 14]
  },

  {
    id: 8,
    name: "Trimex Colleges",
    address: "Address",
    barangay: "Barangay",
    city: "Cabuyao",
    minTuition: 30000,
    maxTuition: 30000,
    admissionPeriod: "May - August",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],
    scholarshipAvailable: false,
    programIds: [3, 6, 8, 12]
  },

  {
    id: 9,
    name: "De La Salle University",
    address: "Address",
    barangay: "Barangay",
    city: "Calamba",
    minTuition: 30000,
    maxTuition: 45000,
    admissionPeriod: "June - August",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: true,
    programIds: [3, 7, 9, 14]
  },

  {
    id: 10,
    name: "University of the Philippines",
    address: "Address",
    barangay: "Barangay",
    city: "Biñan",
    minTuition: 28000,
    maxTuition: 30000,
    admissionPeriod: "March - July",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],
    scholarshipAvailable: true,
    programIds: [4, 10, 13, 15]
  },

  {
    id: 11,
    name: "Audrey University",
    address: "Address",
    barangay: "Barangay",
    city: "Santa Rosa",
    minTuition: 30000,
    maxTuition: 32000,
    admissionPeriod: "April - July",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],
    scholarshipAvailable: false,
    programIds: [5, 11, 12]
  },

  {
    id: 12,
    name: "Kyla University",
    address: "ddress",
    barangay: "Barangay",
    city: "Calamba",
    minTuition: 30000,
    maxTuition: 50000,
    admissionPeriod: "May - August",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: true,
    programIds: [6, 9, 14]
  },

  {
    id: 13,
    name: "Jeysi University",
    address: "Address",
    barangay: "Barangay",
    city: "Cabuyao",
    minTuition: 27000,
    maxTuition: 30000,
    admissionPeriod: "March - June",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID"
    ],
    scholarshipAvailable: true,
    programIds: [7, 11, 13]
  },

  {
    id: 14,
    name: "Chella University",
    address: "Address",
    barangay: "Barangay",
    city: "Santa Rosa",
    minTuition: 30000,
    maxTuition: 47000,
    admissionPeriod: "April - August",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: false,
    programIds: [8, 10, 12, 14]
  },

  {
    id: 15,
    name: "Charmy University",
    address: "Address",
    barangay: "Barangay",
    city: "Calamba",
    minTuition: 30000,
    maxTuition: 55000,
    admissionPeriod: "May - September",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: true,
    programIds: [9, 12, 15]
  }
];


// SUBMISSIONS


export const submissions = [
  {
    id: "RS-0820-001",
    dateSubmitted: "August 20, 2026",
    recommendedProgramIds: [1, 2, 3, 4, 5]
  },

  {
    id: "RS-0819-002",
    dateSubmitted: "August 19, 2026",
    recommendedProgramIds: [3, 10, 11, 2, 1]
  },

  {
    id: "RS-0818-003",
    dateSubmitted: "August 18, 2026",
    recommendedProgramIds: [4, 8, 12, 7, 9]
  },

  {
    id: "RS-0817-004",
    dateSubmitted: "August 17, 2026",
    recommendedProgramIds: [5, 10, 15, 11, 3]
  },

  {
    id: "RS-0816-005",
    dateSubmitted: "August 16, 2026",
    recommendedProgramIds: [6, 3, 4, 13, 15]
  },

  {
    id: "RS-0815-006",
    dateSubmitted: "August 15, 2026",
    recommendedProgramIds: [7, 12, 13, 14, 15]
  },

  {
    id: "RS-0814-007",
    dateSubmitted: "August 14, 2026",
    recommendedProgramIds: [8, 9, 2, 1, 4]
  },

  {
    id: "RS-0813-008",
    dateSubmitted: "August 13, 2026",
    recommendedProgramIds: [10, 9, 3, 14, 12]
  },

  {
    id: "RS-0812-009",
    dateSubmitted: "August 12, 2026",
    recommendedProgramIds: [11, 1, 4, 5, 9]
  },

  {
    id: "RS-0811-010",
    dateSubmitted: "August 11, 2026",
    recommendedProgramIds: [12, 3, 7, 9, 10]
  },

  {
    id: "RS-0810-011",
    dateSubmitted: "August 10, 2026",
    recommendedProgramIds: [13, 7, 1, 5, 13]
  },

  {
    id: "RS-0809-012",
    dateSubmitted: "August 9, 2026",
    recommendedProgramIds: [14, 11, 6, 9, 10]
  },

  {
    id: "RS-0808-013",
    dateSubmitted: "August 8, 2026",
    recommendedProgramIds: [15, 2, 5, 8, 9]
  },

  {
    id: "RS-0807-014",
    dateSubmitted: "August 7, 2026",
    recommendedProgramIds: [1, 15, 3, 5, 4]
  },

  {
    id: "RS-0806-015",
    dateSubmitted: "August 6, 2026",
    recommendedProgramIds: [5, 11, 1, 14, 9]
  }
];


export const strand = [
    "Science, Technology, Engineering, and Mathematics (STEM)",
    "Accountancy, Business, and Management (ABM)",
    "Humanities and Social Sciences (HUMSS)",
    "General Academic Strand (GAS)",
    "Information and Communication Technology (ICT) Strand",
    "Arts and Design Strand",
    "Sports Strand",
    "Agriculture, Fisheries, and Natural Resources (AFNR) Strand",
    "Home Economics Strand",
    "Industrial Arts Strand",
];

export const subjectByStrand = {
  "Science, Technology, Engineering, and Mathematics (STEM)": {
    coreSubjects: ["Mathematics", "Science", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Physics", "Chemistry", "Biology", "Calculus", "Statistics"],
    specializedSubjects: ["Engineering Drawing", "Research", "Informatics", "Robotics"]
    },

  "Accountancy, Business, and Management (ABM)": {
    coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Accounting", "Business Management", "Economics", "Marketing"],
    specializedSubjects: ["Entrepreneurship", "Business Ethics", "Financial Management"]
  },

  "Humanities and Social Sciences (HUMSS)": {
    coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Psychology", "Sociology", "Philosophy", "Political Science"],
    specializedSubjects: ["Creative Writing", "Media and Information Literacy", "Arts and Culture"]
  },

  "General Academic Strand (GAS)":{
    coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Physical Education", "Health", "Values Education"],
    specializedSubjects: ["General Average", "Specialized Subjects"]
  },

  "Information and Communication Technology (ICT) Strand": {
    coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Computer Science", "Information Technology", "Digital Media"],
    specializedSubjects: ["General Average", "Specialized Subjects"]
  },

  "Arts and Design Strand":{
    coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Visual Arts", "Performing Arts", "Design", "Media Arts"],
    specializedSubjects: ["General Average", "Specialized Subjects"]
  },

  "Sports Strand": {
    coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Physical Education", "Health", "Values Education"],
    specializedSubjects: ["General Average", "Specialized Subjects"]
  },
  "Agriculture, Fisheries, and Natural Resources (AFNR) Strand": {
    coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Agriculture", "Fisheries", "Natural Resources Management"],
    specializedSubjects: ["General Average", "Specialized Subjects"]
  },

  "Home Economics Strand": {
    coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
    appliedSubjects: ["Home Economics", "Consumer Education", "Family and Consumer Science"],
    specializedSubjects: ["General Average", "Specialized Subjects"]
  },
  
  "Industrial Arts Strand":{
      coreSubjects: ["Mathematics", "English", "Filipino", "Social Studies"],
      appliedSubjects: ["Home Economics", "Consumer Education", "Family and Consumer Science"],
      specializedSubjects: ["General Average", "Specialized Subjects"]
  }
};

export const profileInformation = 
[
  {
    fullName: "Justine Claire Gomez",
    email: "jcgomezn12@gmail.com",
    role: "Guidance Advocate",
    password: "*********"

  }
];