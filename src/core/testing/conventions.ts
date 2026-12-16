export function testConvention(path: string) {
  const base = path.slice(path.lastIndexOf("/") + 1);
  if (/\.d\.[cm]?ts$/i.test(base)) return "";
  if (/\.(?:spec|test)\.(?:[cm]?[tj]s|[tj]sx)$/i.test(base))
    return "JavaScript or TypeScript test suffix";
  if (/^(?:test|test_.+|.+_test)\.py$/.test(base)) return "Python test module";
  if (/^.+_test\.go$/.test(base)) return "Go test suffix";
  if (/^.+(?:Tests?|TestCase)\.java$/.test(base)) return "Java test class filename";
  if (
    /(?:^|\/)__tests__\//i.test(path) &&
    /\.(?:[cm]?[tj]s|[tj]sx)$/i.test(base) &&
    !/(?:^|\/)(?:helpers?|fixtures?|mocks?|__mocks__|setup)(?:\/|[.])/i.test(path)
  )
    return "Test directory convention";
  return "";
}
export function stem(path: string, test = false) {
  const base = path.slice(path.lastIndexOf("/") + 1),
    ext = base.slice(base.lastIndexOf("."));
  const name = base.slice(0, -ext.length);
  if (!test) return name;
  if (ext === ".py") return name.replace(/^test_/, "").replace(/_test$/, "");
  if (ext === ".go") return name.replace(/_test$/, "");
  if (ext === ".java") return name.replace(/(?:Tests?|TestCase)$/, "");
  return name.replace(/\.(?:spec|test)$/i, "");
}
