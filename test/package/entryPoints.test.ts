import { execFileSync } from "child_process";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join, resolve } from "path";
import * as srcNumis from "../../src/index";

// These tests install the packed tarball into a throwaway project and load it
// with real `node` and `tsc`, the way a user of the published package would.
// NUMIS_CONSUMER_NODE picks the Node binary that loads the package, so CI can
// check Node versions that are too old to run the build tooling itself.

const consumerNode = process.env.NUMIS_CONSUMER_NODE ?? process.execPath;
const repoRoot = resolve(__dirname, "../..");
const tscBin = join(repoRoot, "node_modules", "typescript", "bin", "tsc");
let consumerDir: string;

function run(command: string, args: string[], cwd: string): string {
  try {
    return execFileSync(command, args, {
      cwd,
      encoding: "utf8",
      stdio: "pipe",
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch (error) {
    const { stdout, stderr, message } = error as Error & { stdout?: string; stderr?: string };
    throw new Error(
      `${command} ${args.join(" ")} failed: ${message}\n${stdout ?? ""}${stderr ?? ""}`,
    );
  }
}

function runNodeFile(fileName: string, source: string): string {
  writeFileSync(join(consumerDir, fileName), source);
  return run(consumerNode, [fileName], consumerDir);
}

function typecheckFile(fileName: string, source: string): string {
  writeFileSync(join(consumerDir, fileName), source);
  const tsconfig = {
    compilerOptions: {
      module: "NodeNext",
      moduleResolution: "NodeNext",
      strict: true,
      noEmit: true,
      skipLibCheck: false,
      types: [],
    },
    files: [fileName],
  };
  writeFileSync(join(consumerDir, "tsconfig.json"), JSON.stringify(tsconfig));
  return run(consumerNode, [tscBin, "-p", "tsconfig.json"], consumerDir);
}

const typedConsumerSource = `import { parseMoney } from "numis";

const amount: number | undefined = parseMoney("$100").amount;
// @ts-expect-error amount is typed as a number, so real types reject this
const notAString: string = parseMoney("$100").amount;
console.log(amount, notAString);
`;

// Runs both here against src/ and inside each installed build, so the shipped
// builds can be compared with the source the rest of the suite tests.
const parityCheckBody = `
  function attempt(call) {
    try {
      return call();
    } catch (error) {
      return { error: error.name, isMoneyParseError: error instanceof numis.MoneyParseError };
    }
  }
  return {
    exports: Object.keys(numis).sort(),
    results: prompts.map((text) => ({
      text,
      parseMoney: attempt(() => numis.parseMoney(text)),
      parseAll: attempt(() => numis.parseAll(text)),
    })),
    invalidDefaultCurrency: attempt(() => numis.parseMoney("$5", { defaultCurrency: "NOPE" })),
  };
`;

function parityScript(loadNumis: string): string {
  return `${loadNumis}
const check = (numis, prompts) => {${parityCheckBody}};
console.log(JSON.stringify(check(numis, ${JSON.stringify(examplePrompts)})));
`;
}

// Like a browser <script> tag: the bundle runs with no module system and sets a global.
const loadUmdBundle = `const fs = require("fs");
const vm = require("vm");
const page = vm.createContext({});
vm.runInContext(fs.readFileSync("node_modules/numis/dist/umd/numis.min.js", "utf8"), page);
const numis = page.numis;`;

let examplePrompts: string[];

beforeAll(() => {
  consumerDir = mkdtempSync(join(tmpdir(), "numis-consumer-"));
  run("npm", ["run", "build"], repoRoot);
  const packOutput = run(
    "npm",
    ["pack", "--ignore-scripts", "--json", "--pack-destination", consumerDir],
    repoRoot,
  );
  const tarball = join(consumerDir, JSON.parse(packOutput)[0].filename);
  writeFileSync(
    join(consumerDir, "package.json"),
    JSON.stringify({ name: "numis-consumer", private: true }),
  );
  run(
    "npm",
    ["install", "--no-audit", "--no-fund", "--prefer-offline", tarball],
    consumerDir,
  );

  copyFileSync(
    join(repoRoot, "demo", "src", "examplePromptsData.js"),
    join(consumerDir, "examplePrompts.mjs"),
  );
  examplePrompts = JSON.parse(
    run(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        'import { examplePrompts } from "./examplePrompts.mjs"; console.log(JSON.stringify(examplePrompts));',
      ],
      consumerDir,
    ),
  );
}, 180_000);

afterAll(() => {
  if (consumerDir) rmSync(consumerDir, { recursive: true, force: true });
});

describe("published package", () => {
  it("parses money when loaded with require()", () => {
    const output = runNodeFile(
      "app.cjs",
      `const { parseMoney } = require("numis");
console.log(JSON.stringify(parseMoney("$100")));
`,
    );

    expect(JSON.parse(output)).toMatchObject({ amount: 100, currency: "USD" });
  });

  it("gives a CommonJS TypeScript project real types", () => {
    expect(() => typecheckFile("consumer.cts", typedConsumerSource)).not.toThrow();
  }, 60_000);

  it("parses money when loaded with import", () => {
    const output = runNodeFile(
      "app.mjs",
      `import { parseMoney } from "numis";
console.log(JSON.stringify(parseMoney("$100")));
`,
    );

    expect(JSON.parse(output)).toMatchObject({ amount: 100, currency: "USD" });
  });

  it("gives an ES module TypeScript project real types", () => {
    expect(() => typecheckFile("consumer.mts", typedConsumerSource)).not.toThrow();
  }, 60_000);

  it.each([
    ["import", "parity.mjs", `import * as numis from "numis";`],
    ["require()", "parity.cjs", `const numis = require("numis");`],
    ["a <script> tag (UMD)", "parity-umd.cjs", loadUmdBundle],
  ])(
    "matches src/ on every demo example when loaded with %s",
    (_loadedWith, fileName, loadNumis) => {
      const check = new Function("numis", "prompts", parityCheckBody);
      const expected = JSON.parse(JSON.stringify(check(srcNumis, examplePrompts)));
      expect(expected.results.length).toBeGreaterThan(100);

      const actual = JSON.parse(runNodeFile(fileName, parityScript(loadNumis)));

      expect(actual).toEqual(expected);
    },
    60_000,
  );
});
