export default function (eleventyConfig) {
  eleventyConfig.setUseGitIgnore(false);
  eleventyConfig.ignores.add("node_modules/**");
  eleventyConfig.ignores.add(".git/**");
  eleventyConfig.ignores.add("_site/**");
  eleventyConfig.ignores.add(".opencode/**");
  eleventyConfig.ignores.add("package.json");
  eleventyConfig.ignores.add("package-lock.json");
  eleventyConfig.ignores.add("tools/**");
  eleventyConfig.ignores.add("README.md");
  eleventyConfig.ignores.add("AGENTS.md");

  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("favicon_io");
  eleventyConfig.addPassthroughCopy("index.html");
  eleventyConfig.addGlobalData("buildId", () =>
    (process.env.GITHUB_SHA || Date.now().toString(36)).slice(0, 8)
  );

  return {
    dir: {
      input: ".",
      output: "_site"
    },
    templateFormats: ["njk"]
  };
}
