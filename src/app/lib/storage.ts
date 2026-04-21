import { Slide, AppSettings, BrandSettings, Project } from "../types";

const SLIDES_KEY = "slides";
const SETTINGS_KEY = "app_settings";
const PROJECTS_KEY = "projects";

// Projects管理
export const getProjects = (): Project[] => {
  try {
    const stored = localStorage.getItem(PROJECTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const saveProjects = (projects: Project[]): void => {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
};

export const getProject = (id: string): Project | undefined => {
  return getProjects().find((p) => p.id === id);
};

export const addProject = (project: Project): void => {
  const projects = getProjects();
  projects.push(project);
  saveProjects(projects);
};

export const updateProject = (id: string, updates: Partial<Project>): void => {
  const projects = getProjects();
  const index = projects.findIndex((p) => p.id === id);
  if (index !== -1) {
    projects[index] = { ...projects[index], ...updates, updatedAt: Date.now() };
    saveProjects(projects);
  }
};

export const deleteProject = (id: string): void => {
  const projects = getProjects().filter((p) => p.id !== id);
  saveProjects(projects);
  // プロジェクトに紐づくスライドも削除
  const slides = getSlides().filter((s) => s.projectId !== id);
  saveSlides(slides);
};

// Slides管理
export const getSlides = (): Slide[] => {
  try {
    const stored = localStorage.getItem(SLIDES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const saveSlides = (slides: Slide[]): void => {
  localStorage.setItem(SLIDES_KEY, JSON.stringify(slides));
};

export const addSlide = (slide: Slide): void => {
  const slides = getSlides();
  slides.push(slide);
  saveSlides(slides);
};

export const updateSlide = (id: string, updates: Partial<Slide>): void => {
  const slides = getSlides();
  const index = slides.findIndex((s) => s.id === id);
  if (index !== -1) {
    slides[index] = { ...slides[index], ...updates };
    saveSlides(slides);
  }
};

export const deleteSlide = (id: string): void => {
  const slides = getSlides().filter((s) => s.id !== id);
  saveSlides(slides);
};

export const reorderSlides = (reorderedSlides: Slide[]): void => {
  const updatedSlides = reorderedSlides.map((slide, index) => ({
    ...slide,
    order: index,
  }));
  saveSlides(updatedSlides);
};

// Settings管理
export const getSettings = (): AppSettings => {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored
      ? JSON.parse(stored)
      : {
          brandSettings: {
            primaryColor: "#3B82F6",
            secondaryColor: "#10B981",
          },
        };
  } catch {
    return {
      brandSettings: {
        primaryColor: "#3B82F6",
        secondaryColor: "#10B981",
      },
    };
  }
};

export const saveSettings = (settings: AppSettings): void => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

export const updateBrandSettings = (
  brandSettings: Partial<BrandSettings>
): void => {
  const settings = getSettings();
  settings.brandSettings = { ...settings.brandSettings, ...brandSettings };
  saveSettings(settings);
};

export const setOpenAIKey = (apiKey: string): void => {
  const settings = getSettings();
  settings.openaiApiKey = apiKey;
  saveSettings(settings);
};