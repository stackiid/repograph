import { entries, pathFor, identity, drafts } from "../settings.mjs";

const names = { about: "About", guide: "Guide", coverage: "Coverage", story: "Story", "how-it-works": "How it works" };
const alt = "RepoGraph codebase visualizer. See how your files connect. An orange folder holds code files and a connected node diagram.";
const attribute = s => s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");

function graph(key, title, description, url, image) {
  const base = identity.base;
  const author = { "@type": "Person", "@id": base + "about/#author", name: "Ubaid Ahmad", url: identity.portfolio };
  const site = { "@type": "WebSite", "@id": base + "#site", url: base, name: "RepoGraph", inLanguage: "en" };
  const page = {
    "@type": ({about:"ProfilePage",coverage:"CollectionPage"})[key] || "WebPage",
    "@id": url + "#page", url, name: title, description,
    inLanguage: "en", isPartOf: { "@id": site["@id"] },
    primaryImageOfPage: { "@type": "ImageObject", url: image, width: 2400, height: 1260, caption: alt },
    author,
  };
  if (key === "home") {
    page.mainEntity = {
      "@type": "WebApplication", "@id": base + "#app", name: "RepoGraph", url: base,
      description, image, applicationCategory: "DeveloperApplication", operatingSystem: "Any",
      browserRequirements: "JavaScript and Web Workers", author: { "@id": author["@id"] },
      featureList: ["Dependency graph", "Read-only source viewer", "Cycle detection", "Change review"],
    };
  } else {
    page.breadcrumb = { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: base },
      { "@type": "ListItem", position: 2, name: names[key], item: url },
    ] };
    if (key === "about") page.mainEntity = { "@id": author["@id"] };
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [site, page] }).replaceAll("<", "\\u003c");
}

// Only the public route manifest supplies data. No location or imported project is read.
export function discovery(key) {
  const [title, description] = entries[key];
  const url = identity.base + pathFor(key);
  const image = identity.base + "assets/social.png";
  const meta = (family, values) => Object.entries(values).map(([field, value]) =>
    `<meta ${family === "og" ? "property" : "name"}="${family}:${field}" content="${attribute(value)}">`).join("\n");
  const shared = { title, description, image, "image:alt": alt };
  return [
    '<meta name="author" content="Ubaid Ahmad">',
    '<meta name="application-name" content="RepoGraph">',
    meta("og", { type: "website", site_name: "RepoGraph", locale: "en_US", url, ...shared,
      "image:secure_url": image, "image:type": "image/png", "image:width": "2400", "image:height": "1260" }),
    meta("twitter", { card: "summary_large_image", ...shared, image: identity.base + "assets/social-1280x640.png" }),
    drafts.has(key) || key === "missing" ? "" :
      `<script type="application/ld+json">${graph(key, title, description, url, image)}</script>`,
  ].join("\n");
}
