import { PortfolioAdmin } from "../../AdminDashboard"
import { createBrowserRouter, redirect } from "react-router"
import { Layout } from "./components/Layout"
import { Home } from "./pages/Home"
import { ProjectDetail } from "./pages/ProjectDetail"
import { Resume } from "./pages/Resume"
import { MoreWorks } from "./pages/MoreWorks"
import { Privacy } from "./components/Privacy"
import { Terms } from "./components/Terms"

export const router = createBrowserRouter([
  { path: "/admin", Component: PortfolioAdmin },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "project/:id", Component: ProjectDetail },
      { path: "more-works", Component: MoreWorks },
      { path: "privacy", Component: Privacy },
      { path: "terms", Component: Terms },
      { path: "*", loader: () => redirect("/") },
    ],
  },
  {
    path: "/resume",
    Component: Resume,
  },
  {
    path: "*",
    loader: () => redirect("/"),
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" })
