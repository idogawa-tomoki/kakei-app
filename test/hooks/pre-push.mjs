// pre-pushフックのテスト。一時フォルダのGitリポジトリに、偽のnpmを使ってpushする
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";

const hooksPath = path.resolve(import.meta.dirname, "../../.githooks");
let dir, repo, remote, calls;

function run(cmd, args, extraEnv = {}) {
  // フックの中から実行されると、GIT_DIRなどが本物のリポジトリを指すため取り除く
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
  );
  return spawnSync(cmd, args, {
    cwd: repo,
    encoding: "utf8",
    env: {
      ...env,
      PATH: `${path.join(dir, "bin")}${path.delimiter}${env.PATH}`,
      GIT_CONFIG_GLOBAL: os.devNull,
      GIT_CONFIG_NOSYSTEM: "1",
      ...extraEnv,
    },
  });
}

function git(...args) {
  const result = run("git", args);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

const push = (args, checkResult = "0") =>
  run("git", ["push", "origin", ...args], { CHECK_RESULT: checkResult });
const pushed = () => git("ls-remote", "origin");
const checkCount = () =>
  fs.existsSync(calls) ? fs.readFileSync(calls, "utf8").trim().split("\n").length : 0;

function commit(name) {
  fs.writeFileSync(path.join(repo, name), name);
  git("add", name);
  git("commit", "-q", "-m", name);
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "pre-push-"));
  repo = path.join(dir, "repo");
  remote = path.join(dir, "remote.git");
  calls = path.join(dir, "calls.txt");
  fs.mkdirSync(repo);
  fs.mkdirSync(path.join(dir, "bin"));
  fs.writeFileSync(
    path.join(dir, "bin", "npm"),
    `#!/bin/sh\necho "$*" >> "${calls}"\nexit "$CHECK_RESULT"\n`,
    { mode: 0o755 },
  );
  git("init", "-q", "-b", "work");
  git("init", "-q", "--bare", remote);
  git("remote", "add", "origin", remote);
  git("config", "user.name", "test");
  git("config", "user.email", "test@example.com");
  git("config", "core.hooksPath", hooksPath);
  commit("first.txt");
});

afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

test("検証が成功したらpushする", () => {
  assert.equal(push(["work"]).status, 0);
  assert.match(pushed(), /refs\/heads\/work/);
  assert.equal(fs.readFileSync(calls, "utf8"), "run check\n");
});

test("検証が失敗したらpushを止める", () => {
  assert.notEqual(push(["work"], "1").status, 0);
  assert.equal(pushed(), "");
  assert.equal(checkCount(), 1);
});

test("コミットしていない変更があればpushを止める", () => {
  fs.writeFileSync(path.join(repo, "forgotten.txt"), "");
  const result = push(["work"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /forgotten\.txt/);
  assert.equal(pushed(), "");
});

test("開いていないブランチのpushを止める", () => {
  git("switch", "-q", "-c", "other");
  commit("second.txt");
  assert.notEqual(push(["work"]).status, 0);
  assert.equal(pushed(), "");
});

test("ブランチの削除では検証しない", () => {
  assert.equal(push(["work"]).status, 0);
  assert.equal(push(["--delete", "work"], "1").status, 0);
  assert.equal(pushed(), "");
  assert.equal(checkCount(), 1);
});
