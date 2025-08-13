// AI model sourcing is encapsulated in a helper to avoid coupling app code to '@aibrow/web'
import z from "zod/v4";
import { type AiModel, aiSDKAdapter, openRouterAdapter } from "../../lib/ai-model";
import { sensitiveDetectionPrompt } from "./prompts/sensitive-detection.ts";
import { sensitiveReplacementPrompt } from "./prompts/sensitive-replacements.ts";
/**
 * Process nodes end-to-end: for each leaf node, run detection then replacement immediately if sensitive.
 * Keeps detection and replacement as two distinct LLM calls per node.
 */
const detectThenReplacePerNode = async (aiModel: AiModel) => {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>("p, span, div")
  ).sort(() => Math.random() - 0.5);

  let detectedCount = 0;
  let replacedCount = 0;

  for (const node of nodes) {
    if (node.children.length > 0) continue; // Skip nodes with child nodes
    const original = (node.textContent || "").trim();
    if (!original) continue;

    // 1) Detection (LLM call #1 per node)
    const detectPrompt = sensitiveDetectionPrompt(original);
    console.log("LLM Detect -> input", {
      text: original,
    });
    const detectReply = await aiModel.structuredOutput(detectPrompt, {
      responseConstraint: z.object({
        isSensitive: z.boolean(),
      })
    });

    if (!detectReply.isSensitive) {
      // Optional trace for non-sensitive
      // console.log("Node not sensitive:", { text: original, detectReply });
      continue;
    }

    // Mark as detected immediately
    detectedCount += 1;
    node.style.outline = "2px solid crimson";
    node.style.outlineOffset = "2px";
    node.dataset.sensitiveDetected = "true";
    node.title = (node.title ? node.title + " | " : "") + "Sensitive data detected";

    // 2) Replacement (LLM call #2 per node)
    const replacePrompt = sensitiveReplacementPrompt(original);
    console.log("LLM Replace -> input", {
      text: original,
    });
    const replaceReply = await aiModel.structuredOutput(replacePrompt, {
      responseConstraint: z.object({
        value: z.string()
      }) 
    });
    const updated = (replaceReply.value ?? "").trim();
    if (updated && updated !== original) {
      node.textContent = updated;
      node.title = (node.title ? node.title + " | " : "") + "Sensitive data masked";
      replacedCount += 1;
    }
  }

  return { detectedCount, replacedCount };
};
const handleClick = async () => {
  console.log("Mask Sensitive Data clicked");
  // const aiModel = await aiSDKAdapter()
  const aiModel = await openRouterAdapter()
  try {
  const { detectedCount, replacedCount } = await detectThenReplacePerNode(aiModel);
  console.log(`Detected ${detectedCount} sensitive node(s).`);
  console.log(`Replaced ${replacedCount} node(s).`);
  } catch (e) {
  console.error("Failed to identify sensitive nodes", e);
  }
};
export const VaatunDevtools = () => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
      }}
    >
      <h2>Vaatun Devtools</h2>
      <p>Some information about Vaatun Devtools</p>
  <button onClick={handleClick}>Mask Sensitive Data</button>
    </div>
  );
};
