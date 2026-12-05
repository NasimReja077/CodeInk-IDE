import axios from 'axios';
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { write } from 'fs';
import { tool } from "langchain"
import * as z from "zod";

dotenv.config({
    path: fileURLToPath(new URL("../../.env", import.meta.url)),
    quiet: true,
});


const SANDBOX_AGENT_URL = process.env.SANDBOX_AGENT_URL?.replace(/\/+$/, "") ||
    (process.env.SANDBOX_ID
        // ? `http://${process.env.SANDBOX_ID}.agent.localhost`
        ? `http://sandbox-service-${process.env.SANDBOX_ID}:3000`
        : undefined);

function getSandboxAgentUrl() {
    if (!SANDBOX_AGENT_URL) {
        throw new Error("Set SANDBOX_AGENT_URL or SANDBOX_ID before using sandbox tools.");
    }

    return SANDBOX_AGENT_URL;
}

export const listFiles = tool(
    async ({ }, config) => {
        const write = config.write;
        // const response = await axios.get(`${getSandboxAgentUrl()}/list-files`)
        write("Listing files in project directory...\n");
        const response = await axios.get(`http://sandbox-service-${config.context.projectId}:3000/list-files`)
        write(`Files in project directory:\n${JSON.stringify(response.data.files, null, 2)}\n`);
        return JSON.stringify(response.data.files);
    },
    {
        name: "list_files",
        description: "List all the files in the project directory. This is useful for understanding what files are available to work with.",
        schema: z.object({})
    }
)

export const readFiles = tool(
    async ({ files = [] }, config) => {

        const write = config.write;


        write("Reading files..." + files.join(",") + "\n");

        const response = await axios.get(`http://sandbox-service-${config.context.projectId}:3000/read-files?files=` + files.join(","))

        write("Files read successfully.\n");
        return JSON.stringify(response.data);
    },
    {
        name: "read_files",
        description: "Read the contents of specified files. This is useful for understanding the content of files that are relevant to the task at hand.",
        schema: z.object({
            files: z.array(z.string()).describe("The list of files absolute paths to read. These should be files that were listed using the list_files tool or created later")
        })
    }
)

export const updateFiles = tool(
    async ({ files }, config) => {
        const write = config.write;

        write("Updating files..." + files.map(f => f.file).join(",") + "\n");

        const response = await axios.patch(`http://sandbox-service-${config.context.projectId}:3000/update-files`, {
            updates: files
        })
        write("Files updated successfully.\n");
        console.log("=================================")

        return JSON.stringify(response.data.results);
    },
    {
        name: "update_files",
        description: "Update the contents of specified files. This is useful for making changes to files based on the requirements of the task at hand. this tool can also use to create new files by providing a new file name in the file field and the content to be added in the content field.",
        schema: z.object({
            files: z.array(z.object({
                file: z.string().describe("The absolute path of the file to update"),
                content: z.string().describe("The new content for the file, the content should support json format.")
            })).describe("The list of files to update and their new contents")
        })
    }
)