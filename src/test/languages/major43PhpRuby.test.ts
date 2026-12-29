import { it, expect } from "vitest";
import { project } from "./project";
it("recognizes renamed facades, qualified references and explicit Ruby constants", async () => {
  const g = await project({
    "demo.php":
      "<?php use Illuminate\\Support\\Facades\\Route as Web;\nWeb::post('/orders', 'Order');",
    "demo.rb": "Rails.application.routes.draw do\nend\nRSpec.describe 'model' do\nend",
    "local/Gemfile": "gem 'rails', path: '../stub'",
    "local/test.rb": "require 'rails/all'\nRails.application",
    "sample.rb": "require_relative 'rails'\ndescribe Foo do\nend",
    "composer.json":
      '{"scripts":{"require":{"laravel/framework":"1"}},"require-dev":{"phpunit/phpunit":"^10"}}',
    Gemfile: "# gem 'rspec'\ngem 'rails-admin'\n",
    "Gemfile.lock": "GEM\n  specs:\n    rspec-core (3.13.0)",
  });
  const facts = (name: string) => g.nodes.find((n) => n.name === name)?.technologies ?? [];
  expect(facts("demo.php").map((t) => t.rule)).toEqual(["alias", "call"]);
  expect(facts("demo.rb").map((t) => t.id)).toEqual(["rails", "rspec"]);
  expect(facts("sample.rb")).toHaveLength(0);
  expect(g.nodes.find((n) => n.path === "local/test.rb")?.technologies).toBeUndefined();
  expect(facts("composer.json").map((t) => t.id)).toEqual(["phpunit"]);
  expect(facts("Gemfile")).toHaveLength(0);
  expect(facts("Gemfile.lock")[0]).toMatchObject({
    id: "rspec",
    rule: "locked",
    version: "3.13.0",
  });
});
