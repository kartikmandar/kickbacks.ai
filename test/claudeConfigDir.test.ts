import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { join } from "node:path";

// claudeConfigDir() reads homedir() for the default + ~ expansion — pin it to a
// deterministic value (everything else on node:os stays real).
const h = vi.hoisted(() => ({ home: "/home/tester" }));
vi.mock("node:os", async (importOriginal) => {
  const os = await importOriginal<typeof import("node:os")>();
  return { ...os, homedir: () => h.home };
});

import { claudeConfigDir } from "../src/locate";

beforeEach(() => { h.home = "/home/tester"; delete process.env.CLAUDE_CONFIG_DIR; });
afterEach(() => { delete process.env.CLAUDE_CONFIG_DIR; });

describe("claudeConfigDir", () => {
  it("defaults to ~/.claude when CLAUDE_CONFIG_DIR is unset", () => {
    expect(claudeConfigDir()).toBe(join("/home/tester", ".claude"));
  });
  it("returns an absolute CLAUDE_CONFIG_DIR verbatim", () => {
    process.env.CLAUDE_CONFIG_DIR = "/srv/claude-work";
    expect(claudeConfigDir()).toBe("/srv/claude-work");
  });
  it("expands a leading ~/ against homedir", () => {
    process.env.CLAUDE_CONFIG_DIR = "~/.claude-work";
    expect(claudeConfigDir()).toBe(join("/home/tester", ".claude-work"));
  });
  it("expands a bare ~ to homedir", () => {
    process.env.CLAUDE_CONFIG_DIR = "~";
    expect(claudeConfigDir()).toBe("/home/tester");
  });
  it("trims whitespace; blank falls back to the default", () => {
    process.env.CLAUDE_CONFIG_DIR = "   ";
    expect(claudeConfigDir()).toBe(join("/home/tester", ".claude"));
    process.env.CLAUDE_CONFIG_DIR = "  /srv/cfg  ";
    expect(claudeConfigDir()).toBe("/srv/cfg");
  });
});
