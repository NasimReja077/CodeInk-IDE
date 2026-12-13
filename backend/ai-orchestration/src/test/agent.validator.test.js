import assert from "node:assert/strict";
import { test } from "node:test";
import { invokeSchema } from "../validators/agent.validator.js";

test("accepts projectId and normalizes it to sandboxId", () => {
    const result = invokeSchema.safeParse({
        message: " Build a page ",
        projectId: "sandbox-123",
    });

    assert.equal(result.success, true);
    assert.deepEqual(result.data, {
        message: "Build a page",
        sandboxId: "sandbox-123",
    });
});

test("rejects missing sandbox identifiers", () => {
    const result = invokeSchema.safeParse({ message: "Build a page" });

    assert.equal(result.success, false);
    assert.equal(result.error.issues[0].path[0], "sandboxId");
});

test("rejects invalid sandbox identifiers", () => {
    const result = invokeSchema.safeParse({
        message: "Build a page",
        sandboxId: "invalid_id",
    });

    assert.equal(result.success, false);
    assert.equal(result.error.issues[0].path[0], "sandboxId");
});
