import { alias, mask, token, type Reader } from "./source";
import { attribute, eachLine, type MetadataReader } from "./declarations";

const jvm: Record<string, string> = {
  "org.springframework.boot": "spring-boot",
  "org.junit": "junit",
  "junit.framework": "junit",
  "org.hibernate": "hibernate",
  "com.fasterxml.jackson": "jackson",
  "tools.jackson": "jackson",
  "androidx.compose": "jetpack-compose",
  "io.ktor": "ktor",
};
const net: Record<string, string> = {
  "Microsoft.AspNetCore": "aspnet-core",
  "Microsoft.EntityFrameworkCore": "ef-core",
  "Newtonsoft.Json": "json-net",
  Xunit: "xunit",
};
const members: Record<string, string[]> = {
  "spring-boot": [
    "SpringApplication",
    "SpringBootApplication",
    "runApplication",
    "SpringBootTest",
    "EnableAutoConfiguration",
    "SpringApplicationBuilder",
  ],
  junit: [
    "Test",
    "BeforeEach",
    "AfterEach",
    "Assertions",
    "Assert",
    "assertEquals",
    "assertTrue",
    "assertThrows",
    "ParameterizedTest",
    "TestCase",
  ],
  hibernate: ["Session", "SessionFactory", "Configuration", "Transaction", "StatelessSession"],
  jackson: [
    "ObjectMapper",
    "JsonMapper",
    "JsonNode",
    "JsonProperty",
    "ObjectReader",
    "ObjectWriter",
    "JsonFactory",
  ],
  "aspnet-core": [
    "WebApplication",
    "WebApplicationBuilder",
    "IApplicationBuilder",
    "ApiController",
    "ControllerBase",
    "HttpGet",
    "HttpPost",
    "IWebHostBuilder",
    "WebHost",
    "IActionResult",
  ],
  "ef-core": [
    "DbContext",
    "DbSet",
    "ModelBuilder",
    "DbContextOptions",
    "EntityTypeBuilder",
    "AddDbContext",
  ],
  "json-net": [
    "JsonConvert",
    "JsonSerializer",
    "JObject",
    "JArray",
    "JToken",
    "JsonProperty",
    "JsonIgnore",
  ],
  xunit: [
    "Fact",
    "Theory",
    "Assert",
    "InlineData",
    "Collection",
    "IClassFixture",
    "FactAttribute",
    "TheoryAttribute",
  ],
  "jetpack-compose": [
    "Composable",
    "remember",
    "mutableStateOf",
    "Column",
    "Row",
    "Text",
    "Button",
    "Modifier",
    "MaterialTheme",
    "LaunchedEffect",
  ],
  ktor: [
    "embeddedServer",
    "HttpClient",
    "routing",
    "get",
    "post",
    "Application",
    "ApplicationCall",
    "respond",
    "ContentNegotiation",
  ],
};
function namespace(name: string, netSource: boolean) {
  const roots = netSource ? net : jvm;
  for (const k of Object.keys(roots)) if (token(name, k)) return roots[k];
  return "";
}
export const managedSource: Reader = ({ code, state, emit, language }) => {
  const cs = language === "csharp";
  const pattern = cs
    ? /\b(?:global\s+)?using\s+(?:static\s+)?(?:(\w+)\s*=\s*)?([\w.]+)\s*;/g
    : /\bimport\s+(?:static\s+)?([\w.]+(?:\*)?)(?:\s+as\s+(\w+))?\s*;?/g;
  for (const m of code.matchAll(pattern)) {
    const path = cs ? m[2] : m[1],
      as = cs ? m[1] : m[2],
      id = namespace(path, cs);
    if (id) {
      emit(id, m.index + m[0].indexOf(path), as ? "alias" : "import", alias(as));
      const key = path.split(".").pop()!;
      if (as) state.set(as, id);
      else if (cs || key === "*") for (const name of members[id]) state.set(name, id);
      else if (members[id].includes(key)) state.set(key, id);
    }
    code = code.slice(0, m.index) + mask(m[0]) + code.slice(m.index + m[0].length);
  }
  for (const m of code.matchAll(/\b[A-Za-z_]\w*(?:\.\w+)*/g)) {
    const word = m[0],
      head = word.split(".", 1)[0];
    if (
      [
        "namespace",
        "package",
        "class",
        "interface",
        "struct",
        "record",
        "object",
        "val",
        "var",
      ].includes(word)
    ) {
      const defined = /^\s+(\w+)/.exec(code.slice(m.index + word.length));
      if (defined) state.delete(defined[1]);
      continue;
    }
    const direct = namespace(word, cs);
    const implicit = cs && word.startsWith("WebApplication.CreateBuilder") && !state.has(head);
    const id = state.get(head) || direct || (implicit ? "aspnet-core" : "");
    if (!id || (direct && !word.split(".").some((x) => members[id].includes(x)))) continue;
    if (direct && /^\s*(?:package|namespace)\b/.test(code)) continue;
    const before = code.slice(Math.max(0, m.index - 30), m.index);
    const after = code.slice(m.index + word.length, m.index + word.length + 30);
    const rule = /[@[]\s*$/.test(before)
      ? "decorator"
      : /(?:extends|:)\s*$/.test(before)
        ? "base"
        : /\bnew\s+$/.test(before)
          ? "construct"
          : /^\s*\(/.test(after)
            ? "call"
            : "member";
    emit(id, m.index, rule, implicit ? { requiresDeclaration: true } : {});
  }
};

function coordinate(group: string, artifact: string) {
  const id = namespace(group, false);
  if (!id) return "";
  if (
    id === "hibernate" &&
    !/^hibernate-(?:core|entitymanager|envers|java8|platform)$/.test(artifact)
  )
    return "";
  if (id === "junit" && !/^junit(?:-|$)/.test(artifact)) return "";
  return id;
}
function element(tag: string, key: string) {
  return (
    new RegExp("<" + key + "\\b[^>]*>\\s*([^<\\s]+)\\s*</" + key + ">", "i").exec(tag)?.[1] ?? ""
  );
}
export const managedManifest: MetadataReader = (name, source, add) => {
  if (name.startsWith("build.gradle")) {
    const text = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, mask);
    eachLine(text, (line, at) => {
      for (const m of line.matchAll(
        /(?:^|[;{])\s*((?:test|androidTest|debug|release)?(?:implementation|api|compileOnly|runtimeOnly|compile|kapt|annotationProcessor))\s*\(?\s*(?:(?:platform|enforcedPlatform)\s*\(\s*)?["']([\w.-]+):([\w.-]+)(?::([^"']+))?["']/gi,
      ))
        add(
          coordinate(m[2], m[3]),
          at + m.index + m[0].indexOf(m[2]),
          m[4],
          /test/i.test(m[1]) ? "development" : "manifest",
        );
    });
    return;
  }
  const text = source.replace(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>/g, mask);
  if (name === "pom.xml") {
    for (const m of text.matchAll(/<dependency\b[^>]*>([\s\S]*?)<\/dependency\s*>/g)) {
      const group = element(m[1], "groupId"),
        artifact = element(m[1], "artifactId");
      if (group && artifact)
        add(
          coordinate(group, artifact),
          m.index + m[0].indexOf(group),
          element(m[1], "version"),
          element(m[1], "scope") === "test" ? "development" : "manifest",
        );
    }
  } else {
    for (const m of text.matchAll(/<(Project|PackageReference|FrameworkReference)\b[^>]*>/gi)) {
      const pkg = attribute(m[0], "Include") ?? attribute(m[0], "Sdk");
      if (!pkg) continue;
      const key = pkg.toLowerCase();
      const id =
        key === "microsoft.net.sdk.web"
          ? "aspnet-core"
          : /^xunit(?:\.v3|\.core|\.v3\.core)?$/.test(key)
            ? "xunit"
            : Object.entries(net).find(([k]) => k !== "Xunit" && token(key, k.toLowerCase()))?.[1];
      if (id) add(id, m.index + m[0].indexOf(pkg), attribute(m[0], "Version"));
    }
  }
};
