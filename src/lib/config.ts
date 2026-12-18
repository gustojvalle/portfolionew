import siteConfig from '../config/site.json';

// Type definitions for better TypeScript support
export interface SiteConfig {
  site: {
    name: string;
    title: string;
    description: string;
    url: string;
    author: string;
    email: string;
    phone: string;
    location: string;
    timezone: string;
    responseTime: string;
  };
  navigation: {
    brand: string;
    links: Array<{ label: string; href: string }>;
  };
  hero: {
    title: string;
    subtitle: string;
    description: string;
    cta: {
      primary: { text: string; href: string };
      secondary: { text: string; href: string };
    };
  };
  about: {
    title: string;
    subtitle: string;
    description: string;
    skills: Array<{ name: string; level: number }>;
    experience: Array<{
      title: string;
      company: string;
      period: string;
      description: string;
    }>;
  };
  contact: {
    title: string;
    subtitle: string;
    form: {
      title: string;
      fields: {
        [key: string]: {
          label: string;
          placeholder?: string;
          required?: boolean;
          type?: string;
          options?: Array<{ value: string; label: string }>;
        };
      };
      submitButton: string;
    };
    info: {
      title: string;
      items: Array<{ label: string; value: string; type: string }>;
    };
    social: {
      title: string;
      links: Array<{ name: string; url: string }>;
    };
    hours: {
      title: string;
      schedule: Array<{ days: string; hours: string }>;
      timezone: string;
    };
  };
  projects: {
    title: string;
    subtitle: string;
    featured: {
      title: string;
      projectIds: number[];
      maxCount: number;
      fallbackToFeatured: boolean;
    };
    cta: {
      title: string;
      description: string;
      button: { text: string; href: string };
    };
  };
  admin: {
    title: string;
    subtitle: string;
    buttons: {
      [key: string]: string;
    };
    form: {
      title: string;
      fields: {
        [key: string]: {
          label: string;
          placeholder?: string;
          required?: boolean;
          type?: string;
        };
      };
      buttons: {
        [key: string]: string;
      };
    };
  };
  login: {
    title: string;
    subtitle: string;
    form: {
      fields: {
        [key: string]: { label: string; placeholder: string };
      };
      button: string;
      demo: {
        title: string;
        username: string;
        password: string;
      };
      backLink: string;
    };
  };
  footer: {
    copyright: string;
  };
}

// Export the configuration with proper typing
export const config: SiteConfig = siteConfig as SiteConfig;

// Helper functions for common operations
export const getPageConfig = (page: keyof SiteConfig) => {
  return config[page];
};

export const getSiteInfo = () => {
  return config.site;
};

export const getNavigationConfig = () => {
  return config.navigation;
};

export const getContactInfo = () => {
  return config.contact.info;
};

export const getSocialLinks = () => {
  return config.contact.social;
};

// Helper to get form field configuration
export const getFormFieldConfig = (page: 'contact' | 'admin' | 'login', fieldName: string) => {
  if (page === 'contact') {
    return config.contact.form.fields[fieldName];
  } else if (page === 'admin') {
    return config.admin.form.fields[fieldName];
  } else if (page === 'login') {
    return config.login.form.fields[fieldName];
  }
  return null;
};

// Helper to replace placeholders in text (for dynamic content)
export const replacePlaceholders = (text: string, replacements: Record<string, string>) => {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return replacements[key] || match;
  });
};

// Helper to get featured projects based on configuration
export const getFeaturedProjects = async (projectDB: any) => {
  const featuredConfig = config.projects.featured;
  const { projectIds, maxCount, fallbackToFeatured } = featuredConfig;

  // If specific project IDs are configured, get those projects
  if (projectIds.length > 0) {
    const resolved = await Promise.all(projectIds.map((id) => projectDB.getById(id)));
    const projects = resolved
      .filter((project) => project !== null)
      .slice(0, maxCount);

    // If we have enough projects from IDs, return them
    if (projects.length >= maxCount || !fallbackToFeatured) {
      return projects;
    }

    // If we need more projects and fallback is enabled, add featured projects
    const additionalNeeded = maxCount - projects.length;
    const featuredProjects = (await projectDB.getFeatured())
      .filter((project: any) => !projectIds.includes(project.id))
      .slice(0, additionalNeeded);

    return [...projects, ...featuredProjects];
  }

  // If no specific IDs configured, fall back to featured projects
  if (fallbackToFeatured) {
    return (await projectDB.getFeatured()).slice(0, maxCount);
  }

  // If no fallback, return empty array
  return [];
};

export default config; 