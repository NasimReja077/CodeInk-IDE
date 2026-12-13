import assert from "node:assert/strict";
import { test } from "node:test";
import {
    createProjectSchema,
    projectParamsSchema,
} from "../src/validators/project.validator.js";

test("defaults project title", () => {
    const result = createProjectSchema.safeParse({});
    assert.equal(result.success, true);
    assert.equal(result.data.title, "Untitled Project");
});

test("rejects invalid project ids", () => {
    assert.equal(projectParamsSchema.safeParse({ id: "bad" }).success, false);
});

test("accepts MongoDB object ids", () => {
    assert.equal(
        projectParamsSchema.safeParse({ id: "507f1f77bcf86cd799439011" }).success,
        true
    );
});
