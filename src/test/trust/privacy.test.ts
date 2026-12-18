import { it, expect, vi, afterEach } from "vitest";
import { githubGet } from "../../core/privacy/network";
import { parseGitHubRepoInput } from "../../core/archive/githubFetcher";
afterEach(() => vi.unstubAllGlobals());
it("allows only exact public HTTPS origins and omits identifying headers and credentials", async () => {
  const request = vi.fn().mockResolvedValue(new Response(""));
  vi.stubGlobal("fetch", request);
  for (const host of [
    "http://api.github.com",
    "https://api.github.com.invalid",
    "https://api.github.com:4432",
    "https://user@api.github.com",
  ])
    expect(() => githubGet(host)).toThrow();
  const job = new AbortController();
  job.abort();
  expect(() => githubGet("https://api.github.com", job.signal)).toThrow();
  expect(request).not.toHaveBeenCalled();
  for (const host of ["api.github.com", "raw.githubusercontent.com"]) {
    const url = "https://" + host + "/test";
    await githubGet(url);
    expect(request).toHaveBeenLastCalledWith(
      url,
      expect.objectContaining({
        method: "GET",
        credentials: "omit",
        redirect: "error",
        cache: "no-store",
        referrerPolicy: "no-referrer",
      }),
    );
  }
});
it("refuses embedded credentials, ambiguous paths and invalid repository hosts", () => {
  for (const url of [
    "https://user@github.com/foo/project",
    "../repo",
    "org/..",
    "https://github.com.invalid/foo/test",
    "https://github.com/org/%2Fsecret",
  ])
    expect(parseGitHubRepoInput(url)).toBeNull();
  expect(parseGitHubRepoInput("https://github.com/org/repo/tree/review/branch")).toEqual({
    owner: "org",
    repo: "repo",
    branch: "review/branch",
  });
});
