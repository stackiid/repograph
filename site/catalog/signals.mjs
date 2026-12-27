// Keep each example tied to an implemented rule. Package imports alone are not evidence of an API call.
export const signals = [
  [
    "React",
    "react",
    "Imported hooks, JSX component candidates, context providers and useContext. A matching hook name alone is insufficient.",
  ],
  [
    "React Router",
    "react-router · react-router-dom",
    "Literal Route paths, useRoutes and browser, hash or memory router configurations. Computed paths can remain unknown.",
  ],
  [
    "Next.js",
    "next/navigation · next/router",
    "useRouter, redirect and usePathname. With Next.js evidence, conventional app and pages files can suggest routes.",
  ],
  [
    "Vue",
    "vue",
    "defineComponent and provide, plus inject usage in component analysis. Single-file templates have no dedicated parser.",
  ],
  [
    "Vue Router",
    "vue-router",
    "createRouter with a readable routes array. Nested children can contribute literal paths.",
  ],
  [
    "Pinia",
    "pinia",
    "defineStore calls appear as Vue store evidence. Store contents and runtime values stay unknown.",
  ],
  [
    "Angular",
    "@angular/core · @angular/router",
    "Component and Injectable class decorators, plus provideRouter configurations. Template bindings are outside this check.",
  ],
  [
    "Svelte stores",
    "svelte/store",
    "writable, readable and derived calls in scripts. This check does not parse .svelte templates.",
  ],
  [
    "Redux Toolkit",
    "@reduxjs/toolkit",
    "configureStore calls provide Redux store evidence. Middleware and state updates are outside this check.",
  ],
  [
    "React Redux",
    "react-redux",
    "Provider, useSelector, useDispatch, useStore and connect can supply component evidence. Verify the selected store in source.",
  ],
];
export const formats = [
  [
    "Syntax highlighting",
    "HTML · CSS · JSON · Markdown",
    "Read highlighted text in Source when retained. Highlighting alone creates no import edges.",
  ],
  [
    "Resolution hints",
    "tsconfig.json · jsconfig.json · package.json · go.mod",
    "Selected aliases, package entries and local module names can help resolve imports. Build scripts never run.",
  ],
  [
    "Test candidates",
    "*.test.ts · *.spec.js · test_*.py · *_test.go · *Test.java",
    "Naming patterns and local links suggest tests to inspect. RepoGraph does not run tests in the imported project.",
  ],
  [
    "Project input",
    "ZIP · public GitHub",
    "Open a local archive or request public repository files from GitHub. Use a ZIP for a private repository.",
  ],
  [
    "Portable projects",
    "JSON · .repograph",
    "Reopen a validated graph or portable bundle. Source is optional. Import the original files again for a fresh analysis.",
  ],
  [
    "Maps and reports",
    "PNG · SVG · Mermaid · CSV · Markdown · print",
    "Share a diagram, tables or a technical report. Review paths, labels and notes first. Use the print dialog to save PDF where available.",
  ],
];
