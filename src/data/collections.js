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
    { name: "screenshots", label: "Additional screenshots", type: "images" },
    { name: "projectType", label: "Project type", type: "text" },
    { name: "projectStatus", label: "Project status", type: "text" },
    { name: "role", label: "My role", type: "textarea" },
    { name: "architectureDiagram", label: "Architecture diagram URL", type: "image" },
    { name: "engineeringChallenges", label: "Engineering challenges", type: "textarea" },
    { name: "securityConsiderations", label: "Security considerations", type: "textarea" },
    { name: "lessonsLearned", label: "Lessons learned", type: "textarea" },
    { name: "relatedProjects", label: "Related project slugs", type: "list" },
    { name: "relatedArticles", label: "Related article slugs", type: "list" }
  ],
  security_case_studies: [
    { name: "summary", label: "Summary", type: "textarea", required: true },
    { name: "platform", label: "Platform or system", type: "text" },
    { name: "context", label: "Context", type: "textarea" },
    { name: "scope", label: "Assessment scope", type: "textarea" },
    { name: "architecture", label: "Architecture and trust boundaries", type: "textarea" },
    { name: "securityDomains", label: "Security domains", type: "list" },
    { name: "methodology", label: "Methodology", type: "textarea" },
    { name: "controlsAssessed", label: "Controls assessed", type: "list" },
    { name: "contribution", label: "My contribution", type: "textarea" },
    { name: "deliverables", label: "Deliverables", type: "list" },
    { name: "outcomes", label: "Outcomes", type: "textarea" },
    { name: "limitations", label: "Limitations and disclosure", type: "textarea" },
    { name: "references", label: "Public references", type: "urls" },
    { name: "relatedProjects", label: "Related project slugs", type: "list" },
    { name: "imageUrl", label: "Cover image URL", type: "image" }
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
    { name: "contentType", label: "Content type", type: "select", options: [{ value: "formal-publication", label: "Formal publication" }, { value: "article", label: "Technical article" }, { value: "research", label: "Research" }, { value: "technical-note", label: "Technical note" }] },
    { name: "summary", label: "Summary / standfirst", type: "textarea", required: true },
    { name: "content", label: "Article body (Markdown)", type: "markdown" },
    { name: "subtitle", label: "Subtitle", type: "text" },
    { name: "category", label: "Category", type: "text" },
    { name: "publicationDate", label: "Publication date", type: "date" },
    { name: "imageUrl", label: "Featured image URL", type: "image" },
    { name: "tags", label: "Tags", type: "list" },
    { name: "links", label: "External links", type: "urls" },
    { name: "references", label: "References (one URL per line)", type: "urls" },
    { name: "relatedProjects", label: "Related project slugs", type: "list" },
    { name: "relatedArticles", label: "Related article slugs", type: "list" },
    { name: "seoTitle", label: "SEO title", type: "text" },
    { name: "seoDescription", label: "SEO description", type: "textarea" }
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
  security_case_studies: "Security case studies",
  experience: "Professional experience",
  education: "Education",
  skills: "Technical skills",
  certifications: "Certifications",
  publications: "Publications and research",
  achievements: "Achievements and activities"
};

module.exports = { collectionFields, collectionLabels };
