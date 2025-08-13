import {
  OpenAICompatibleChatLanguageModel, // kept for lmstudio adapter
} from "@ai-sdk/openai-compatible";
import { createOpenRouter } from '@openrouter/ai-sdk-provider';

import { generateObject, generateText} from "ai";
import AI from "@aibrow/web";
import type z4 from "zod/v4";
import * as z from "zod/v4"
export type AiModel = {
  prompt: (
    input: string,
  ) => Promise<string>;

  structuredOutput:<T extends z4.core.$ZodType>(
    input: string,
    props: { responseConstraint: T }
  ) => Promise<z.infer<T>>;
};

type AIModelAdapter = () => Promise<AiModel>;

export const aiSDKAdapter: AIModelAdapter = async ()=>{
    // const baseURL = import.meta.env.VITE_LMSTUDIO_BASE_URL || "http://localhost:1234/v1";
    const modelId = import.meta.env.VITE_LMSTUDIO_MODEL || "openai/gpt-oss-20b";
    // const apiKey = import.meta.env.VITE_LMSTUDIO_API_KEY as string | undefined;

    // const lmstudio = createOpenAICompatible({ name: "lmstudio", baseURL });
    const model = new OpenAICompatibleChatLanguageModel(modelId,{
        provider: `lmstudio.chat`,
    url: ({ path }:{path:string}) => {
      const url = new URL(`http://localhost:1234/v1${path}`)
      return url.toString()
    },
    headers: () => ({}),
    supportsStructuredOutputs: true,
    })
    // const model = lmstudio(modelId);
  return {
    prompt: async (input: string) => {
      return (await generateText({model,prompt: input})).text;
    },
    structuredOutput : async <T extends z4.core.$ZodType>(input:string, props: { responseConstraint:  T })=>{
      // @ts-expect-error shut up Meg
      return (await generateObject({
        model,
        prompt: input,
        mode: "json",
        schema: (props.responseConstraint)
      })).object as z.infer<T>;
    }
  }
}

export const aiBrowAdapter: AIModelAdapter = async ()=>{
  const model = await AI.AIBrowWeb.LanguageModel.create()
  return {
    prompt: async (input: string) => {
      return await model.prompt(input);
    },
    structuredOutput : async <T extends z4.core.$ZodType>(input:string, props:{responseConstraint: T})=>{
      return JSON.parse(await model.prompt(input,{
        responseConstraint: z.toJSONSchema(props.responseConstraint)
      })) as z.infer<T>;
    }
  }
}

// OpenRouter (cloud) adapter
// NOTE: Using this directly from the browser will expose your API key in the bundle.
// For production you should proxy requests through a lightweight backend.
export const openRouterAdapter: AIModelAdapter = async () => {
  const modelId = import.meta.env.VITE_OPENROUTER_MODEL || "google/gemini-2.5-flash";
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY as string | undefined;
  if (!apiKey) throw new Error("VITE_OPENROUTER_API_KEY is required for openRouterAdapter");

  // Vercel AI SDK OpenAI helper pointed at OpenRouter base URL
  const openrouter = createOpenRouter({
    apiKey,
  });

  const model = openrouter.chat(modelId);

  return {
    prompt: async (input: string) => (await generateText({ model, prompt: input })).text,
    structuredOutput: async <T extends z4.core.$ZodType>(input: string, props: { responseConstraint: T }) => {
      // @ts-expect-error zod v4 (generateObject expects zod 3 types; works at runtime)
      return (await generateObject({ model, prompt: input, mode: "json", schema: props.responseConstraint })).object as z.infer<T>;
    },
  };
};