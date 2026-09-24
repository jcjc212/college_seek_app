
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
    name: "AMA Computer College",
    address: "123",
    barangay: "Canlalay",
    city: "Biñan",
    province: "Laguna",
    email: "mmrzolayvar@amaes.edu.ph;acpatino@amaes.edu.ph",
    phone: "(02) 475-2292",
    website: null,
    minTuition: 200,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2026",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailable: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 2,
    name: "AMA Computer College",
    address: "123",
    barangay: "Halang",
    city: "Calamba",
    province: "Laguna",
    email: null,
    phone: "(049) 863-7000",
    website: null,
    minTuition: 0,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2027",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 3,
    name: "Asia Technological School of Science and Arts (ASIATECH)",
    address: "123",
    barangay: "Aplaya",
    city: "Santa Rosa",
    province: "Laguna",
    email: "asiatechnological@yahoo.com",
    phone: "(049) 530-2717; (049) 302-0468",
    website: null,
    minTuition: 200,
    maxTuition: 60000,
    admissionPeriod: "July 15, 2026 - September 20, 2028",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 4,
    name: "Asian Institute of Technology, Sciences and Arts (AITSA)",
    address: "123",
    barangay: "Mamatid",
    city: "Cabuyao",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 10000,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2029",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 5,
    name: "Calamba Doctors' College",
    address: "123",
    barangay: "Bucal",
    city: "Calamba",
    province: "Laguna",
    email: "cdc.registrar@gmail.com",
    phone: "(049) 545-9921; (049) 502-5808; 0917-8604958",
    website: null,
    minTuition: 6000,
    maxTuition: 70000,
    admissionPeriod: "July 15, 2026 - September 20, 2030",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 6,
    name: "Citi Global College",
    address: "123",
    barangay: "Platero",
    city: "Biñan",
    province: "Laguna",
    email: "cgc.official@citiglobalcollege.edu.ph",
    phone: "(049) 834-3654",
    website: null,
    minTuition: 2000,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2031",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 7,
    name: "Citi Global College-Cabuyao",
    address: "123",
    barangay: "Banay-banay",
    city: "Cabuyao",
    province: "Laguna",
    email: "cgc.official@citiglobalcollege.edu.ph",
    phone: "(049) 534-0068",
    website: "https://www.citiglobalcollege.edu.ph/",
    minTuition: 1300,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2032",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 8,
    name: "CITI Global College-Calamba",
    address: "123",
    barangay: "La Mesa",
    city: "Calamba",
    province: "Laguna",
    email: "cgc.official@citiglobalcollege.edu.ph",
    phone: "049-536-3173",
    website: "http://www.citiglobalcollege.edu.ph/",
    minTuition: 14000,
    maxTuition: 90000,
    admissionPeriod: "July 15, 2026 - September 20, 2033",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 9,
    name: "City College of Calamba",
    address: "123",
    barangay: "Looc",
    city: "Calamba",
    province: "Laguna",
    email: "ccc_regs_office@yahoo.com",
    phone: "(049) 545-0160",
    website: null,
    minTuition: 0,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2034",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 10,
    name: "Colegio De San Juan De Letran Calamba",
    address: "123",
    barangay: "Halang",
    city: "Calamba",
    province: "Laguna",
    email: "registrar@letran-calamba.edu.ph",
    phone: "(049) 545-5453; (049) 545-4363; (049) 545-4751; (049) 545-1803",
    website: "https://www.letran-calamba.edu.ph/",
    minTuition: 20,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2035",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 11,
    name: "Colegio de Sto. Niño de Cabuyao",
    address: "123",
    barangay: "Pulo",
    city: "Cabuyao",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 0,
    maxTuition: 5000,
    admissionPeriod: "July 15, 2026 - September 20, 2036",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 12,
    name: "Colegio San Agustin-Biñan",
    address: "123",
    barangay: "Poblacion",
    city: "Biñan",
    province: "Laguna",
    email: null,
    phone: "(02) 478-0167; (02) 478-0180; (02) 478-0172",
    website: null,
    minTuition: 11000,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2037",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 13,
    name: "De La Salle-Canlubang",
    address: "123",
    barangay: "Timbao",
    city: "Biñan",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 4000,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2038",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 14,
    name: "Dominican College Sta. Rosa",
    address: "123",
    barangay: "Balibago",
    city: "Santa Rosa",
    province: "Laguna",
    email: "dc_sta_rosa@yahoo.com",
    phone: "(049) 534-4589; (049) 534-4591; (049) 534-4592",
    website: null,
    minTuition: 200,
    maxTuition: 6000,
    admissionPeriod: "July 15, 2026 - September 20, 2039",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 15,
    name: "Don Bosco College",
    address: "123",
    barangay: "Bucal",
    city: "Calamba",
    province: "Laguna",
    email: "dbcanlubang@one-bosco.org",
    phone: "(049) 549-2307; (049) 549-2780",
    website: "https://donboscocanlubang.edu.ph/",
    minTuition: 200,
    maxTuition: 3000,
    admissionPeriod: "July 15, 2026 - September 20, 2040",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 16,
    name: "Guardians Bona Fide for Hope Foundation",
    address: "123",
    barangay: "Dela Paz",
    city: "Biñan",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 200,
    maxTuition: 10000,
    admissionPeriod: "July 15, 2026 - September 20, 2041",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 17,
    name: "International Electronics and Technical Institute (Calamba)",
    address: "123",
    barangay: "La Mesa",
    city: "Calamba",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 200,
    maxTuition: 22000,
    admissionPeriod: "July 15, 2026 - September 20, 2042",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 18,
    name: "La Consolacion College Biñan",
    address: "123",
    barangay: "Platero",
    city: "Biñan",
    province: "Laguna",
    email: "lccbinanolc@gmail.com",
    phone: "(049) 512-7120",
    website: null,
    minTuition: 50,
    maxTuition: 1000,
    admissionPeriod: "July 15, 2026 - September 20, 2043",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 19,
    name: "Laguna College of Business and Arts",
    address: "123",
    barangay: "Looc",
    city: "Calamba",
    province: "Laguna",
    email: "lcbaregistrar@yahoo.com",
    phone: "(049) 545-0929; (049) 545-3309; (049) 545-4754",
    website: "https://www.lcba.edu.ph/",
    minTuition: 200,
    maxTuition: 4000,
    admissionPeriod: "July 15, 2026 - September 20, 2044",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 20,
    name: "Lake Shore Educational Institution",
    address: "123",
    barangay: "Timbao",
    city: "Biñan",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 2500,
    maxTuition: 10000,
    admissionPeriod: "July 15, 2026 - September 20, 2045",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 21,
    name: "LNC Corinthian Center",
    address: "123",
    barangay: "Caingin",
    city: "Santa Rosa",
    province: "Laguna",
    email: "lnc_registrar@yahoo.com",
    phone: "(02) 668-2756; (02) 869-0738",
    website: null,
    minTuition: 200,
    maxTuition: 200,
    admissionPeriod: "July 15, 2026 - September 20, 2046",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 22,
    name: "LPU-St. Cabrini School of Health Sciences",
    address: "123",
    barangay: "Halang",
    city: "Calamba",
    province: "Laguna",
    email: null,
    phone: "(049) 502-2048",
    website: "https://www.lpulaguna.edu.ph/",
    minTuition: 200,
    maxTuition: 20000,
    admissionPeriod: "July 15, 2026 - September 20, 2047",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 23,
    name: "Lyceum of the Philippines-Laguna",
    address: "123",
    barangay: "Bucal",
    city: "Calamba",
    province: "Laguna",
    email: null,
    phone: "(049) 502-0975; (049) 502-0973",
    website: "https://www.lpulaguna.edu.ph/",
    minTuition: 200,
    maxTuition: 16000,
    admissionPeriod: "July 15, 2026 - September 20, 2048",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 24,
    name: "Magna Anima Teachers College",
    address: "123",
    barangay: "Dita",
    city: "Santa Rosa",
    province: "Laguna",
    email: "info@magna-anima.com.ph",
    phone: "049-543-5578",
    website: null,
    minTuition: 50,
    maxTuition: 18000,
    admissionPeriod: "July 15, 2026 - September 20, 2049",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 25,
    name: "Manila Montessori College-Biñan",
    address: "123",
    barangay: "Canlalay",
    city: "Biñan",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 200,
    maxTuition: 10000,
    admissionPeriod: "July 15, 2026 - September 20, 2050",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 26,
    name: "Mapua Malayan Colleges Laguna",
    address: "123",
    barangay: "Banlic",
    city: "Cabuyao",
    province: "Laguna",
    email: "info@mcl.edu.ph",
    phone: "(049) 8324061; (02) 520-8975",
    website: "https://mcl.edu.ph/",
    minTuition: 200,
    maxTuition: 25000,
    admissionPeriod: "July 15, 2026 - September 20, 2051",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 27,
    name: "Mary Help of Christian College, Salesian Sisters",
    address: "123",
    barangay: "Looc",
    city: "Calamba",
    province: "Laguna",
    email: "mhccollege_24@yahoo.com",
    phone: "(049) 508-2683; (049) 549-7209",
    website: null,
    minTuition: 200,
    maxTuition: 40000,
    admissionPeriod: "July 15, 2026 - September 20, 2052",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 28,
    name: "Mind and Integrity College",
    address: "123",
    barangay: "San Cristobal",
    city: "Calamba",
    province: "Laguna",
    email: "maicollege@yahoo.com",
    phone: "(049) 531-1604",
    website: null,
    minTuition: 300,
    maxTuition: 15000,
    admissionPeriod: "July 15, 2026 - September 20, 2053",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 29,
    name: "New Sinai School and Colleges Sta. Rosa",
    address: "123",
    barangay: "Dila",
    city: "Santa Rosa",
    province: "Laguna",
    email: "newsinaischool_tesda@yahoo.com",
    phone: "0916-7093948; (049) 508-7799; (02) 925-8046",
    website: null,
    minTuition: 200,
    maxTuition: 12000,
    admissionPeriod: "July 15, 2026 - September 20, 2054",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 30,
    name: "NU Sports Academy",
    address: "123",
    barangay: "Pansol",
    city: "Calamba",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 200,
    maxTuition: 17000,
    admissionPeriod: "July 15, 2026 - September 20, 2055",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 31,
    name: "NYK-TDG Maritime Academy",
    address: "123",
    barangay: "Bunggo",
    city: "Calamba",
    province: "Laguna",
    email: "ntma@ntma.edu.ph",
    phone: "(049) 508-8650 to 51; (049) 508-8653; (02) 584-4255",
    website: "https://ntma.edu.ph/",
    minTuition: 200,
    maxTuition: 30000,
    admissionPeriod: "July 15, 2026 - September 20, 2056",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 32,
    name: "Our Lady of Assumption College-Cabuyao",
    address: "123",
    barangay: "Bigaa",
    city: "Cabuyao",
    province: "Laguna",
    email: "olaccabuyaophase2@yahoo.com.ph",
    phone: null,
    website: "http://ourladyofassumptioncollege.com/",
    minTuition: 500,
    maxTuition: 10000,
    admissionPeriod: "July 15, 2026 - September 20, 2057",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 33,
    name: "Pamantasan ng Cabuyao",
    address: "123",
    barangay: "Marinig",
    city: "Cabuyao",
    province: "Laguna",
    email: "pnc_registrar2003@yahoo.com",
    phone: "(049) 502-5884; (049) 502-5883",
    website: "https://pnc.edu.ph/",
    minTuition: 200,
    maxTuition: 4000,
    admissionPeriod: "July 15, 2026 - September 20, 2058",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 34,
    name: "Polytechnic University of the Philippines-Biñan",
    address: "123",
    barangay: "Dela Paz",
    city: "Biñan",
    province: "Laguna",
    email: "binan@pup.edu.ph",
    phone: "(049) 513-5034 to 35; (049) 513-5038",
    website: "http://www.pup.edu.ph/",
    minTuition: 200,
    maxTuition: 19000,
    admissionPeriod: "July 15, 2026 - September 20, 2059",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 35,
    name: "Polytechnic University of the Philippines-Sta. Rosa",
    address: "123",
    barangay: "Ibaba",
    city: "Santa Rosa",
    province: "Laguna",
    email: "starosa@pup.edu.ph",
    phone: "(049) 534-3590",
    website: "http://www.pup.edu.ph/",
    minTuition: 200,
    maxTuition: 15000,
    admissionPeriod: "July 15, 2026 - September 20, 2060",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 36,
    name: "PWU CDCEC Calamba",
    address: "123",
    barangay: "Barandal",
    city: "Calamba",
    province: "Laguna",
    email: "registrar@pwucalamba.edu.ph",
    phone: "(049) 508-1963; (02) 402-8209",
    website: null,
    minTuition: 10000,
    maxTuition: 70000,
    admissionPeriod: "July 15, 2026 - September 20, 2061",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 37,
    name: "Rizal College of Laguna",
    address: "123",
    barangay: "Looc",
    city: "Calamba",
    province: "Laguna",
    email: "rizal_college.laguna@yahoo.com.ph",
    phone: "(049) 545-1180; (049) 545-0244",
    website: null,
    minTuition: 200,
    maxTuition: 4000,
    admissionPeriod: "July 15, 2026 - September 20, 2062",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 38,
    name: "Saint Benilde International School-Calamba",
    address: "123",
    barangay: "Halang",
    city: "Calamba",
    province: "Laguna",
    email: null,
    phone: "049 542 5139; 049 502 7546",
    website: null,
    minTuition: 200,
    maxTuition: 16000,
    admissionPeriod: "July 15, 2026 - September 20, 2063",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 39,
    name: "Saint Michael's College of Laguna",
    address: "123",
    barangay: "Langkiwa",
    city: "Biñan",
    province: "Laguna",
    email: "mec@smcl.edu.ph",
    phone: "(049) 511-9359; (02) 520-6749; (049) 511-9359",
    website: "https://smcl.edu.ph/",
    minTuition: 200,
    maxTuition: 45000,
    admissionPeriod: "July 15, 2026 - September 20, 2064",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 40,
    name: "Saints John and Paul Educational Foundation",
    address: "123",
    barangay: "Halang",
    city: "Calamba",
    province: "Laguna",
    email: "sjpc_211994.educ@yahoo.com.ph;saintsjohnandpaulcolleges@gmail.com",
    phone: "(049) 304-4046; (049) 834-6733; (049) 304-4055",
    website: null,
    minTuition: 200,
    maxTuition: 30000,
    admissionPeriod: "July 15, 2026 - September 20, 2065",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 41,
    name: "San Sebastian College-Recoletos - Canlubang",
    address: "123",
    barangay: "Bunggo",
    city: "Calamba",
    province: "Laguna",
    email: "webmin@sscrcanlubang.com",
    phone: "(049) 549-0901; (049) 549-0902",
    website: null,
    minTuition: 3000,
    maxTuition: 12000,
    admissionPeriod: "July 15, 2026 - September 20, 2066",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 42,
    name: "St. Ignatius Technical Institute of Business and Arts-Biñan",
    address: "123",
    barangay: "Langkiwa",
    city: "Biñan",
    province: "Laguna",
    email: null,
    phone: null,
    website: null,
    minTuition: 200,
    maxTuition: 5000,
    admissionPeriod: "July 15, 2026 - September 20, 2067",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 43,
    name: "St. Ignatius Technical Institute of Business and Arts-Cabuyao",
    address: "123",
    barangay: "Niugan",
    city: "Cabuyao",
    province: "Laguna",
    email: null,
    phone: "(049) 561-6812; (049) 534-0446",
    website: null,
    minTuition: 200,
    maxTuition: 6000,
    admissionPeriod: "July 15, 2026 - September 20, 2068",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 44,
    name: "St. Ignatius Technical Institute of Business and Arts-Sta. Rosa",
    address: "123",
    barangay: "Kanluran",
    city: "Santa Rosa",
    province: "Laguna",
    email: "stignatiusstarosa@gmail.com",
    phone: "(049) 534-0446",
    website: null,
    minTuition: 200,
    maxTuition: 12000,
    admissionPeriod: "July 15, 2026 - September 20, 2069",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 45,
    name: "St. John Colleges",
    address: "123",
    barangay: "Barandal",
    city: "Calamba",
    province: "Laguna",
    email: "phil_sja_sjc@yahoo.com",
    phone: "(049) 545-1948; (049) 545-3521",
    website: null,
    minTuition: 700,
    maxTuition: 21000,
    admissionPeriod: "July 15, 2026 - September 20, 2070",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 46,
    name: "St. Mary Magdalene Colleges of Laguna",
    address: "123",
    barangay: "Pansol",
    city: "Calamba",
    province: "Laguna",
    email: "magdalenians1992@gmail.com",
    phone: "(049) 576-1003; (049) 834-4488; 0917-6299659",
    website: null,
    minTuition: 200,
    maxTuition: 50000,
    admissionPeriod: "July 15, 2026 - September 20, 2071",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 47,
    name: "St. Vincent College of Cabuyao",
    address: "123",
    barangay: "Mamatid",
    city: "Cabuyao",
    province: "Laguna",
    email: "inquiry_svcc@yahoo.com",
    phone: "(049) 502-2353",
    website: null,
    minTuition: 200,
    maxTuition: 13000,
    admissionPeriod: "July 15, 2026 - September 20, 2072",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 48,
    name: "STI College Calamba",
    address: "123",
    barangay: "San Isidro",
    city: "Calamba",
    province: "Laguna",
    email: "dep.schooladmin@calamba.sti.edu",
    phone: "(049) 502-8225",
    website: "https://www.sti.edu/",
    minTuition: 200,
    maxTuition: 14000,
    admissionPeriod: "July 15, 2026 - September 20, 2073",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 49,
    name: "STI College Santa Rosa",
    address: "123",
    barangay: "Sinalhan",
    city: "Santa Rosa",
    province: "Laguna",
    email: "stisr@santarosa.sti.edu",
    phone: "(049) 837-2595; (02) 668-4784; (049) 837-2595",
    website: null,
    minTuition: 200,
    maxTuition: 3000,
    admissionPeriod: "July 15, 2026 - September 20, 2074",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
  },
  {
    id: 50,
    name: "Trimex Colleges",
    address: "123",
    barangay: "Ganado",
    city: "Biñan",
    province: "Laguna",
    email: "trimexcollegesofficial@gmail.com",
    phone: "(049) 511-9278; 0917-8834426; 0998-5371949",
    website: "http://trimexcolleges.edu.ph/",
    minTuition: 1200,
    maxTuition: 45000,
    admissionPeriod: "July 15, 2026 - September 20, 2075",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [6, 7, 9, 11, 13, 14, 15]
  },
  {
    id: 51,
    name: "University of Perpetual Help System Dalta-Calamba",
    address: "123",
    barangay: "La Mesa",
    city: "Calamba",
    province: "Laguna",
    email: "registrar.calamba@perpetualdalta.edu.ph",
    phone: "(049) 834-1159 local 104; (02) 520-8875; (049) 834-1159",
    website: "https://www.perpetualdalta.edu.ph/",
    minTuition: 15000,
    maxTuition: 92000,
    admissionPeriod: "July 15, 2026 - September 20, 2076",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 2, 6, 7, 9, 10]
  },
  {
    id: 52,
    name: "University of Perpetual Help System-Dr. Jose G. Tamayo Medical University",
    address: "123",
    barangay: "Malaban",
    city: "Biñan",
    province: "Laguna",
    email: "uphl@digitalone.com",
    phone: "(049) 554-5150 Local 3038; (02) 770-5310 Local 3038; (049) 511-9869",
    website: "https://uphsl.edu.ph/",
    minTuition: 200,
    maxTuition: 73000,
    admissionPeriod: "July 15, 2026 - September 20, 2077",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [3, 4, 5, 8, 11, 12]
  },
  {
    id: 53,
    name: "University of Perpetual Help System-Laguna",
    address: "123",
    barangay: "Mamplasan",
    city: "Biñan",
    province: "Laguna",
    email: "registrar@uphsl.edu.ph",
    phone: "(049) 511-9778 loc 3023; (049) 511-8747",
    website: "https://uphsl.edu.ph/",
    minTuition: 200,
    maxTuition: 60000,
    admissionPeriod: "July 15, 2026 - September 20, 2078",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [1, 3, 6, 8, 10, 11]
  },
  {
    id: 54,
    name: "Westbridge Institute of Technology-Cabuyao",
    address: "123",
    barangay: "Pulo",
    city: "Cabuyao",
    province: "Laguna",
    email: "westbridge.educ@yahoo.com",
    phone: "(049) 544-1325",
    website: "https://www.westbridge.edu.ph/",
    minTuition: 200,
    maxTuition: 47000,
    admissionPeriod: "July 15, 2026 - September 20, 2079",
    admissionRequirements: [
      "Senior High School Report Card",
      "PSA Birth Certificate",
      "Valid ID",
      "Admission Application Form"
    ],
    scholarshipAvailability: "Yes",
    programIds: [2, 5, 7, 9, 12, 13, 14]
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