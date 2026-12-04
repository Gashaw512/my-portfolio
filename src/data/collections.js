const collectionFields = {
  projects: [
    { name: "category", label: "Category", type: "text", required: true },
    { name: "shortDescription", label: "Short description", type: "textarea", required: true },
    { name: "overview", label: "Overview", type: "textarea" },
    { name: "problem", label: "Problem addressed", type: "textarea" },
    { name: "solution", label: "Proposed solution", type: "textarea" },
    { name: "features", label: "Key features", type: "list" },
    { name: "architecture", label: "Technical architecture", type: "textarea" },
    { name: "technologies", label: "Technologies and tools", type: "list" },
    { name: "contribution", label: "My contribution", type: "textarea" },
    { name: "outcomes", label: "Outcomes and impact", type: "textarea" },
    { name: "githubUrl", label: "GitHub URL", type: "url" },
    { name: "liveUrl", label: "Live URL", type: "url" },
    { name: "documentationUrl", label: "Documentation URL", type: "url" },
    { name: "imageUrl", label: "Thumbnail URL", type: "image" },
    { name: "screenshots", label: "Additional screenshots", type: "images" }
  ],
  experience: [
    { name: "organization", label: "Organization", type: "text", required: true },
    { name: "position", label: "Position", type: "text", required: true },
    { name: "employmentType", label: "Employment type", type: "text" },
    { name: "location", label: "Location", type: "text" },
    { name: "startDate", label: "Start date", type: "date", required: true },
    { name: "endDate", label: "End date", type: "date" },
    { name: "present", label: "Current role", type: "checkbox" },
    { name: "responsibilities", label: "Responsibilities", type: "list" },
    { name: "achievements", label: "Achievements", type: "list" },
    { name: "technologies", label: "Technologies and tools", type: "list" },
    { name: "links", label: "Supporting links", type: "urls" }
  ],
  education: [
    { name: "institution", label: "Institution", type: "text", required: true },
    { name: "qualification", label: "Qualification", type: "text", required: true },
    { name: "fieldOfStudy", label: "Field of study", type: "text" },
    { name: "startDate", label: "Start date", type: "date" },
    { name: "completionDate", label: "Completion date", type: "date" },
    { name: "achievements", label: "Relevant achievements", type: "list" },
    { name: "details", label: "Additional information", type: "textarea" }
  ],
  skills: [
    { name: "category", label: "Skill category", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "skills", label: "Skills and technologies", type: "list", required: true }
  ],
  certifications: [
    { name: "issuer", label: "Issuing organization", type: "text", required: true },
    { name: "issueDate", label: "Issue date", type: "date" },
    { name: "expirationDate", label: "Expiration date", type: "date" },
    { name: "credentialId", label: "Credential ID", type: "text" },
    { name: "verificationUrl", label: "Verification URL", type: "url" },
    { name: "certificateUrl", label: "Certificate image or PDF", type: "asset" },
    { name: "description", label: "Description", type: "textarea" }
  ],
  publications: [
    { name: "summary", label: "Summary", type: "textarea", required: true },
    { name: "content", label: "Article content", type: "textarea" },
    { name: "category", label: "Category", type: "text" },
    { name: "publicationDate", label: "Publication date", type: "date" },
    { name: "imageUrl", label: "Featured image URL", type: "image" },
    { name: "tags", label: "Tags", type: "list" },
    { name: "links", label: "External links", type: "urls" }
  ],
  achievements: [
    { name: "category", label: "Type (award, conference, community, etc.)", type: "text", required: true },
    { name: "organization", label: "Organization", type: "text" },
    { name: "date", label: "Date", type: "date" },
    { name: "description", label: "Description", type: "textarea", required: true },
    { name: "url", label: "Supporting link", type: "url" }
  ]
};

const collectionLabels = {
  projects: "Projects",
  experience: "Professional experience",
  education: "Education",
  skills: "Technical skills",
  certifications: "Certifications",
  publications: "Publications and research",
  achievements: "Achievements and activities"
};

module.exports = { collectionFields, collectionLabels };
