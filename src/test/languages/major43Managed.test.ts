import { it, expect } from "vitest";
import { project } from "./project";
import { inventory } from "../../core/technologies/inventory";
it("keeps JVM usage and explicit declarations shared across Java and Kotlin files", async () => {
  const g = await project({
    "api/pom.xml":
      "<project><!-- <dependency><groupId>org.hibernate</groupId><artifactId>hibernate-core</artifactId></dependency> --><dependency><groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>5.11</version></dependency></project>",
    "api/Test.java": "import org.junit.jupiter.api.Test;\nclass Case { @Test void demo() {} }",
    "api/Spec.kt": "import org.junit.jupiter.api.Test as Check\n@Check fun works() {}",
    "api/Noise.java": "import org.junitish.Test;\n@Test class Demo {}",
    "api/Fake.cs": "using XunitExample;\n[Fact] class Sample {}",
    "api/build.gradle": "// implementation 'io.ktor:ktor-client-core:1.0'\nplugins {}",
  });
  const groups = inventory(g.nodes);
  expect(groups).toHaveLength(1);
  expect([...groups[0].files].sort()).toEqual(["api/Spec.kt", "api/Test.java", "api/pom.xml"]);
  expect([...groups[0].versions]).toEqual(["5.11"]);
  expect(groups[0].evidence.filter((e) => e.fact.rule === "decorator")).toHaveLength(2);
});
it("requires matching .NET context for implicit WebApplication", async () => {
  const source = "var app = WebApplication.CreateBuilder(args);";
  const g = await project({
    "web/App.csproj": '<Project Sdk="Microsoft.NET.Sdk.Web"/>',
    "web/Main.cs": source,
    "tool/Main.cs": source,
  });
  expect(
    inventory(g.nodes)
      .flatMap((g) => [...g.files])
      .sort(),
  ).toEqual(["web/App.csproj", "web/Main.cs"]);
});
