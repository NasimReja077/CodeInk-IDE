import assert from "node:assert/strict";
import { test } from "node:test";
import { stripAnsi } from "../src/services/fsSafe.js";

test("stripAnsi handles buffered command output", () => {
    const output = Buffer.from("\u001b[32mInstalled\u001b[0m lucide-react");
    assert.equal(stripAnsi(output), "Installed lucide-react");
});
