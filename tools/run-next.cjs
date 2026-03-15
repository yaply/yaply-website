const { spawn } = require("child_process");
const path = require("path");

const [mode, ...args] = process.argv.slice(2);

if (!mode) {
  console.error("Missing Next.js mode. Expected dev, build, or start.");
  process.exit(1);
}

const nextBin = require.resolve("next/dist/bin/next");
const env = {
  ...process.env,
  NEXT_DIST_DIR: mode === "dev" ? ".next-dev" : ".next",
};

const child = spawn(process.execPath, [nextBin, mode, ...args], {
  cwd: path.resolve(__dirname, ".."),
  env,
  stdio: "inherit",
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
