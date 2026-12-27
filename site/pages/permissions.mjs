import { identity } from "../settings.mjs";
import { article, cta } from "../shared/article.mjs";
export default (link) =>
  article(
    "Permissions / Draft for review",
    "Using RepoGraph materials",
    "RepoGraph is source-available. Copying or duplicating original RepoGraph code, interface designs, artwork, branding or the logo without prior written permission from Ubaid Ahmad is strictly prohibited, except where existing rights or applicable law permit it.",
    [
      [
        "scope",
        "What needs permission",
        `<p>This includes copying code into another project, distributing a modified version, recreating the interface or republishing original design assets and screenshots. No new open-source license is granted for the engine or the application by this page.</p>`,
      ],
      [
        "exceptions",
        "Existing rights",
        `<p>Existing licenses, third-party notices, applicable law and platform rights continue to apply. For example, GitHub allows users to view and fork public repositories under its terms. See <a href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository" rel="noreferrer">GitHub’s licensing guide</a>.</p><p>Your own code and project content remain yours or their respective owners’. When sharing a generated report, check the rights to its contents, including any embedded third-party material. Ask before reusing RepoGraph branding separately.</p>`,
      ],
      [
        "request",
        "Ask for written permission",
        `<p>Email <a href="mailto:${identity.email}">${identity.email}</a> with the file, lines or design you want to use, your purpose, where it would appear, its audience, distribution and duration. Only Ubaid can grant permission for his original work. A request by itself is not approval.</p>${cta("Prepare a request", link("contact") + "#permission")}`,
      ],
    ],
  );
