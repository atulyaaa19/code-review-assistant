import { openai } from "./openai";
import fs from "fs";

// System prompt to guide the model
const SYSTEM_PROMPT = `
You are a senior code reviewer.
Goals: identify readability issues, poor modularity, potential bugs,
basic security concerns, and performance hotspots.
Respond ONLY in the provided JSON schema.
`;

// Schema to enforce structured JSON output
const REVIEW_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    scores: {
      type: "object",
      properties: {
        readability: { type: "integer", minimum: 0, maximum: 10 },
        modularity: { type: "integer", minimum: 0, maximum: 10 },
        bugs: { type: "integer", minimum: 0, maximum: 10 },
        security: { type: "integer", minimum: 0, maximum: 10 },
        performance: { type: "integer", minimum: 0, maximum: 10 }
      },
      required: ["readability", "modularity", "bugs", "security", "performance"]
    },
    suggestions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          rationale: { type: "string" },
          severity: { type: "string", enum: ["low", "medium", "high"] },
          snippet: { type: "string" },
          fixExample: { type: "string" }
        },
        required: ["title", "rationale", "severity"]
      }
    }
  },
  required: ["summary", "scores", "suggestions"]
} as const;

// Main service function
export async function runCodeReview(params: {
  projectName: string;
  filePaths: string[];
  tags?: string[];
  model?: string;
}) {
  const model = params.model ?? "gpt-4.1-mini";

  // 1) Upload all files to OpenAI
  const uploaded: string[] = [];
  for (const p of params.filePaths) {
    const stream = fs.createReadStream(p);
    const file = await openai.files.create({
      file: stream,
      purpose: "assistants"
    });
    uploaded.push(file.id);
  }

  // 2) Call the Responses API
  const response = await openai.responses.create({
    model,
    input: [
      {
        role: "system",
        content: [{ type: "input_text", text: SYSTEM_PROMPT }]
      },
      {
        role: "user",
        content: [
          { type: "input_text", text: `Review project: ${params.projectName}` },
          ...uploaded.map((id) => ({ type: "input_file" as const, file_id: id }))
        ]
      }
    ],
    // 👇 Workaround: TypeScript types may not yet support response_format
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "CodeReviewReport",
        schema: REVIEW_SCHEMA
      }
    }
  } as any); // 👈 cast to any so TS allows it

  // 3) Parse JSON result
  const report = JSON.parse(response.output_text!);

  return { model, report };
}
