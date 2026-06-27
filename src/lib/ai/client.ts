import OpenAI from "openai";
import { serverEnv } from "@/lib/env";

let _client: OpenAI | null = null;

export function openai() {
  if (!_client) _client = new OpenAI({ apiKey: serverEnv().OPENAI_API_KEY });
  return _client;
}

export const models = {
  get vision() {
    return serverEnv().OPENAI_VISION_MODEL;
  },
  get text() {
    return serverEnv().OPENAI_TEXT_MODEL;
  },
};
