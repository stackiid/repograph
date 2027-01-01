export const identity = {
  base: "https://stackiid.github.io/repograph/",
  repository: "https://github.com/stackiid/repograph",
  portfolio: "https://stackiid.github.io/portfolio/",
  contactEndpoint: "https://formspree.io/f/xnpvdnrj",
  email: "iubaidahmad303@gmail.com",
};
export const entries = {
  home: [
    "RepoGraph | Interactive codebase maps",
    "Map code dependencies, inspect imports and trace the source line behind a connection. Analyze local ZIP files in your browser.",
  ],
  coverage: [
    "Language, framework and library coverage | RepoGraph",
    "Explore 70 languages and 120 frameworks and libraries in RepoGraph. Check supported packages, imports, API examples and analysis limits.",
  ],
  guide: [
    "Start a code map | RepoGraph guide",
    "Open a local ZIP, a local folder or a saved RepoGraph snapshot. Find files, follow imports and recover from errors.",
  ],
  "how-it-works": [
    "How RepoGraph works",
    "Follow a project from ZIP checks and browser workers to static import resolution, dependency maps, source previews and exports.",
  ],
  story: [
    "What if those dots were files? | RepoGraph",
    "Ubaid Ahmad shares how the linked notes in Obsidian led him to build a visual explorer for code.",
  ],
  about: [
    "About Ubaid Ahmad | RepoGraph",
    "Meet the developer and designer behind RepoGraph, explore his portfolio and see the tools that support the project.",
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
  "favicon.ico": "src/shared/brand/assets/favicon.ico",
  "favicon.svg": "src/shared/brand/assets/favicon.svg",
  "assets/logo.svg": "src/shared/brand/assets/master.svg",
  "assets/apple-touch-icon.png": "src/shared/brand/assets/apple-touch-icon.png",
  "assets/social.png": "site/assets/social.png",
  "assets/inter.woff2": "src/shared/theme/fonts/inter.woff2",
  "assets/jetbrains-mono.woff2": "src/shared/theme/fonts/jetbrains-mono.woff2",
  "notices/inter.txt": "src/shared/theme/fonts/inter-OFL.txt",
  "notices/jetbrains-mono.txt": "src/shared/theme/fonts/jetbrains-mono-OFL.txt",
  "notices/fontawesome.txt": "node_modules/@fortawesome/free-solid-svg-icons/LICENSE.txt",
};
