import html from "../assets/icons/mono/html5.svg";
import css from "../assets/icons/mono/css.svg";
import javascript from "../assets/icons/mono/javascript.svg";
import react from "../assets/icons/mono/react.svg";
import nextjs from "../assets/icons/mono/nextdotjs.svg";
import n8n from "../assets/icons/mono/n8n.svg";
import zapier from "../assets/icons/mono/zapier.svg";
import claude from "../assets/icons/mono/claude.svg";
import chatgpt from "../assets/icons/mono/openai.svg";
import supabase from "../assets/icons/mono/supabase.svg";
import vercel from "../assets/icons/mono/vercel.svg";
import postgres from "../assets/icons/mono/postgresql.svg";
import nodejs from "../assets/icons/mono/nodedotjs.svg";
import python from "../assets/icons/mono/python.svg";
import docker from "../assets/icons/mono/docker.svg";
import figma from "../assets/icons/mono/figma.svg";
import canva from "../assets/icons/mono/canva.svg";
import vscode from "../assets/icons/mono/visualstudiocode.svg";

/**
 * Every logo is vendored locally as a one-colour SVG (Simple Icons), so the
 * Skills section can paint them all in the theme's ink, like the hero
 * ticker. Nothing waits on a CDN.
 */
export const skillGroups = [
  {
    key: "frontend",
    label: "Front-end",
    blurb: "Building the interface",
    skills: [
      { name: "HTML", level: "Semantic structure", icon: html },
      { name: "CSS", level: "Modern layouts", icon: css },
      { name: "JavaScript", level: "Interactive UI", icon: javascript },
      { name: "React", level: "Component systems", icon: react },
      { name: "Next.js", level: "Routing & rendering", icon: nextjs },
    ],
  },
  {
    key: "automation",
    label: "Automation & AI",
    blurb: "Removing the manual work",
    skills: [
      { name: "n8n", level: "Workflow automation", icon: n8n },
      { name: "Zapier", level: "App integrations", icon: zapier },
      { name: "Claude", level: "AI-assisted builds", icon: claude },
      { name: "ChatGPT", level: "Prompting & drafting", icon: chatgpt },
    ],
  },
  {
    key: "platform",
    label: "Backend & data",
    blurb: "Servers, data & auth",
    skills: [
      { name: "Supabase", level: "Database & auth", icon: supabase },
      { name: "PostgreSQL", level: "SQL & data models", icon: postgres },
      { name: "Node.js", level: "Express APIs & servers", icon: nodejs },
      { name: "Python", level: "FastAPI services", icon: python },
      { name: "Docker", level: "Containerised services", icon: docker },
    ],
  },
  {
    key: "design",
    label: "Design & tooling",
    blurb: "Shaping it, then shipping it",
    skills: [
      { name: "Figma", level: "UI design", icon: figma },
      { name: "Canva", level: "Visual content", icon: canva },
      { name: "VS Code", level: "Daily workspace", icon: vscode },
      { name: "Vercel", level: "Deploys & previews", icon: vercel },
    ],
  },
];
