import assert from "node:assert/strict";
import { test } from "node:test";
import {
    OPENAI_COMPATIBLE,
    isTransientError,
    parseModelSpec,
} from "../models/model.js";

test("parses model specs without splitting model ids that contain colons", () => {
    assert.deepEqual(
        parseModelSpec("openrouter:qwen/qwen3.6-plus:free"),
        {
            provider: "openrouter",
            name: "qwen/qwen3.6-plus:free",
        }
    );
});

test("rejects incomplete model specs", () => {
    assert.throws(() => parseModelSpec("gemini"), /Bad MODEL_CHAIN entry/);
    assert.throws(() => parseModelSpec(":model"), /Bad MODEL_CHAIN entry/);
});

test("does not expose the removed DashScope provider", () => {
    assert.equal(OPENAI_COMPATIBLE.qwen, undefined);
});

test("recognizes transient provider errors by status, message, and code", () => {
    assert.equal(isTransientError({ status: 429 }), true);
    assert.equal(isTransientError({ message: "quota exhausted" }), true);
    assert.equal(isTransientError({ code: "ECONNRESET" }), true);
    assert.equal(isTransientError({ status: 401 }), false);
});
