import assert from "node:assert/strict";
import { test } from "node:test";
import {
    readSchema,
    updateSchema,
} from "../src/validators/files.validator.js";

test("accepts comma-separated file paths", () => {
    const result = readSchema.safeParse({ files: "src/App.jsx,src/main.jsx" });
    assert.equal(result.success, true);
});

test("rejects empty file update lists", () => {
    const result = updateSchema.safeParse({ updates: [] });
    assert.equal(result.success, false);
});

test("accepts legacy files field in update entries", () => {
    const result = updateSchema.safeParse({
        updates: [{ files: "src/App.jsx", content: "export default App;" }],
    });
    assert.equal(result.success, true);
    assert.equal(result.data.updates[0].file, "src/App.jsx");
});
