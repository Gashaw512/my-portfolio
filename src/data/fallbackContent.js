const projects = [
  {
    id: "fallback-globaleaks",
    kind: "projects",
    slug: "globaleaks-rizeon",
    title: "GlobaLeaks Rizeon",
    status: "published",
    featured: true,
    sortOrder: 1,
    payload: {
      category: "Privacy / secure reporting",
      shortDescription: "Work centered on GlobaLeaks, an open-source whistleblowing platform. The project connects with my interest in privacy-conscious systems and clear, secure reporting workflows.",
      githubUrl: "https://github.com/Gashaw512/globaleaks-rizeon"
    }
  },
  {
    id: "fallback-liyugebeta",
    kind: "projects",
    slug: "liyugebeta",
    title: "LiyuGebeta",
    status: "published",
    featured: true,
    sortOrder: 2,
    payload: {
      category: "Web / business software",
      shortDescription: "A public-facing web experience for a multi-industry ERP concept, exploring how business operations across sectors can connect through a shared digital platform.",
      githubUrl: "https://github.com/Gashaw512/LiyuGebeta"
    }
  },
  {
    id: "fallback-key2key",
    kind: "projects",
    slug: "key2key",
    title: "Key2Key",
    status: "published",
    featured: false,
    sortOrder: 3,
    payload: {
      category: "Web / marketplace",
      shortDescription: "A web-based property and vehicle marketplace concept, focused on making listings and discovery more organized and accessible."
    }
  },
  {
    id: "fallback-liyu-pos",
    kind: "projects",
    slug: "liyu-pos",
    title: "Liyu POS",
    status: "published",
    featured: true,
    sortOrder: 4,
    payload: {
      category: "Web / point of sale",
      shortDescription: "Point-of-sale and business operations software shaped around Ethiopian retail and hospitality needs, including inventory, shift reconciliation, reporting, and offline-friendly workflows.",
      technologies: ["Next.js", "TypeScript", "Supabase"],
      githubUrl: "https://github.com/Gashaw512/liyu-pos"
    }
  },
  {
    id: "fallback-efm-fir",
    kind: "projects",
    slug: "efm-fir",
    title: "EFM-FIR",
    status: "published",
    featured: false,
    sortOrder: 5,
    payload: {
      category: "Enterprise / fraud operations",
      shortDescription: "An incident management application focused on structured records, investigation workflows, reporting, and access control. It remains under development and is not presented as an approved production system.",
      technologies: ["FastAPI", "React", "PostgreSQL"],
      githubUrl: "https://github.com/Gashaw512/EFM-FIR"
    }
  },
  {
    id: "fallback-burp-frame",
    kind: "projects",
    slug: "burp-frame",
    title: "burp-frame",
    status: "published",
    featured: true,
    sortOrder: 6,
    payload: {
      category: "Python / Android security",
      shortDescription: "A command-line toolkit that brings recurring Android application assessment workflows together for authorized security testing.",
      technologies: ["Python", "Android tooling"],
      githubUrl: "https://github.com/Gashaw512/burp-frame"
    }
  }
];

const skills = [
  {
    id: "fallback-software",
    kind: "skills",
    slug: "software-development",
    title: "Software development",
    status: "published",
    featured: false,
    sortOrder: 1,
    payload: {
      category: "Software development",
      description: "Building applications and services.",
      skills: ["Python", "JavaScript", "TypeScript", "FastAPI", "React", "Next.js"]
    }
  },
  {
    id: "fallback-platforms",
    kind: "skills",
    slug: "data-and-platforms",
    title: "Data and platforms",
    status: "published",
    featured: false,
    sortOrder: 2,
    payload: {
      category: "Data and platforms",
      description: "Working with information and APIs.",
      skills: ["PostgreSQL", "Oracle", "Supabase", "REST APIs", "Database design"]
    }
  },
  {
    id: "fallback-assessment",
    kind: "skills",
    slug: "security-assessment",
    title: "Security assessment",
    status: "published",
    featured: false,
    sortOrder: 3,
    payload: {
      category: "Security assessment",
      description: "Understanding application behavior.",
      skills: ["Burp Suite", "OWASP ZAP", "Frida", "MobSF", "Nmap", "Nessus", "Wireshark"]
    }
  },
  {
    id: "fallback-operations",
    kind: "skills",
    slug: "systems-and-operations",
    title: "Systems and operations",
    status: "published",
    featured: false,
    sortOrder: 4,
    payload: {
      category: "Systems and operations",
      description: "Working across environments.",
      skills: ["Linux", "Git", "Docker", "Automation", "System administration"]
    }
  }
];

module.exports = { projects, skills };
