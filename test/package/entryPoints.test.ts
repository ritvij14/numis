import { execFileSync } from "child_process";
import { mkdtempSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join, resolve } from "path";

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
    return execFileSync(command, args, { cwd, encoding: "utf8", stdio: "pipe" });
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
});
