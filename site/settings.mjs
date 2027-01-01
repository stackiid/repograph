export function publicBase(value) {
  if (value === undefined || value === "") return "https://repographio.vercel.app/";
  if (!/^https:\/\/[a-z0-9.-]+(?:\/[a-z0-9_-]+)*\/?$/i.test(value))
    throw new Error("REPOGRAPH_PUBLIC_URL requires an HTTPS origin and optional directory.");
  const url = new URL(value);
  return url.href.endsWith("/") ? url.href : url.href + "/";
}
export const identity = {
  base: publicBase(process.env.REPOGRAPH_PUBLIC_URL),
  repository: "https://github.com/stackiid/repograph",
  portfolio: "https://stackiid.github.io/portfolio/",
  contactEndpoint: "https://formspree.io/f/xnpvdnrj",
  email: "iubaidahmad303@gmail.com",
};
export const entries = {
  home: [
    "RepoGraph | Codebase visualizer and dependency graph",
    "Map a codebase in your browser. Trace imports to the lines that explain them, find cycles and check which files depend on the code you plan to change.",
  ],
  coverage: [
    "Language, framework and library coverage | RepoGraph",
    "Explore 70 languages and 120 frameworks and libraries in RepoGraph. Check supported packages, imports, API examples and analysis limits.",
  ],
  guide: [
    "Visualize a repository from a folder or ZIP | RepoGraph",
    "Start with a demo, folder, ZIP or public GitHub repository. Follow your first dependency, check missing links and save a map in your browser.",
  ],
  "how-it-works": [
    "How RepoGraph builds a dependency graph",
    "Follow a project from ZIP checks and browser workers to static import resolution, dependency maps, source previews and exports.",
  ],
  story: [
    "From linked notes to code maps | The RepoGraph story",
    "Ubaid Ahmad explains how the graph in Obsidian and the workspace in Visual Studio Code inspired a way to explore unfamiliar repositories.",
  ],
  about: [
    "Ubaid Ahmad | Developer of RepoGraph",
    "Meet Ubaid Ahmad, the developer behind RepoGraph. Explore his browser tools for reading chat exports, designing gradients and generating passwords.",
  ],
  contact: [
    "Contact Ubaid | RepoGraph",
    "Get support, ask a question, suggest a feature, report an issue or request permission to reuse original RepoGraph materials.",
  ],
  privacy: [
    "Privacy | RepoGraph",
    "Learn what stays in your browser, when network requests occur, what an export can contain and how to remove local data.",
  ],
  terms: [
    "Terms and conditions | RepoGraph",
    "Review appropriate use, analysis limits, responsibility for source code and the terms for using RepoGraph.",
  ],
  permissions: [
    "Permissions | RepoGraph",
    "Read the reuse policy for original code, design and branding, and find out how to request written permission from Ubaid Ahmad.",
  ],
  missing: [
    "Page not found | RepoGraph",
    "Return to RepoGraph Home or open the importer to continue working on a code map.",
  ],
};
export const pathFor = (key) => (key === "home" ? "" : key === "missing" ? "404.html" : key + "/");
export const fileFor = (key) => (key === "missing" ? "404.html" : pathFor(key) + "index.html");
export const drafts = new Set(["privacy", "terms", "permissions", "contact"]);
export const assets = {
  "favicon.ico": "public/favicon.ico",
  "favicon.svg": "src/shared/brand/assets/favicon.svg",
  "assets/logo.svg": "src/shared/brand/assets/master.svg",
  "assets/apple-touch-icon.png": "public/assets/apple-touch-icon.png",
  "assets/social.png": "public/assets/social.png",
  "assets/social-1280x640.png": "public/assets/social-1280x640.png",
  "assets/social-1000x658.webp": "public/assets/social-1000x658.webp",
  "assets/inter.woff2": "src/shared/theme/fonts/inter.woff2",
  "assets/jetbrains-mono.woff2": "src/shared/theme/fonts/jetbrains-mono.woff2",
  "notices/inter.txt": "src/shared/theme/fonts/inter-OFL.txt",
  "notices/jetbrains-mono.txt": "src/shared/theme/fonts/jetbrains-mono-OFL.txt",
  "notices/fontawesome.txt": "node_modules/@fortawesome/free-solid-svg-icons/LICENSE.txt",
};
