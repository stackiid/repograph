import { article } from "../shared/article.mjs";
export default (link) =>
  article(
    "Terms / Draft for review",
    "Terms and conditions",
    "This draft covers the RepoGraph service operated by Ubaid Ahmad in Pakistan for users worldwide. Final terms, effective date and jurisdiction-specific provisions are pending review.",
    [
      [
        "use",
        "Using RepoGraph",
        `<p>Only analyze material you own or are authorized to use. Respect confidentiality, repository terms and applicable law. Do not attempt to bypass access restrictions, submit malicious content to other users or disrupt the service.</p>`,
      ],
      [
        "limits",
        "What the map can tell you",
        `<p>RepoGraph performs static analysis. Results may be incomplete or inaccurate. Review the relevant source, test changes and use independent checks before making decisions. The preview masks some patterns but can miss sensitive material.</p>`,
      ],
      [
        "backup",
        "Data and backups",
        `<p>Clearing browser data, running out of storage or losing access to a device can remove saved work. Keep your original files and independent backups. Review exported content before you share it.</p>`,
      ],
      [
        "rights",
        "Ownership and services",
        `<p>Your project remains subject to its existing rights. Review <a href="${link("permissions")}">permissions</a> before reusing original RepoGraph material. Third-party hosting, repositories and software have their own terms. Read the <a href="${link("privacy")}">privacy policy</a> for data handling.</p>`,
      ],
      [
        "updates",
        "Reports and changes",
        `<p>Use <a href="${link("contact")}#issue">Contact</a> to report a problem. Do not include credentials or source code. Updated terms will be dated here when approved. Mandatory protections under applicable law are preserved.</p>`,
      ],
    ],
  );
