import { createBrowserRouter } from "react-router";
import { RootLayout } from "./components/RootLayout";
import { Dashboard } from "./pages/Dashboard";
import { NewProject } from "./pages/NewProject";
import { PlanSlides } from "./pages/PlanSlides";
import { ProjectSlides } from "./pages/ProjectSlides";
import { CreateSlide } from "./pages/CreateSlide";
import { EditSlide } from "./pages/EditSlide";
import { Settings } from "./pages/Settings";
import { Preview } from "./pages/Preview";
import { NotFound } from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "project/new", Component: NewProject },
      { path: "project/:projectId/plan", Component: PlanSlides },
      { path: "project/:projectId/slides", Component: ProjectSlides },
      { path: "create", Component: CreateSlide },
      { path: "edit/:id", Component: EditSlide },
      { path: "settings", Component: Settings },
      { path: "preview", Component: Preview },
      { path: "*", Component: NotFound },
    ],
  },
]);