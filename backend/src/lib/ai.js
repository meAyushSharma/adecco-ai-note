const { pipeline } = require("@xenova/transformers");

let summarizer = null;

async function loadModel() {
  try {
    console.log("[AI] Starting model load...");

    summarizer = await pipeline(
      "summarization",
      "Xenova/distilbart-cnn-6-6",
      {
        progress_callback: (progress) => {
          if (!progress) return;

          const { status, file, loaded, total } = progress;

          if (status === "downloading" && total) {
            const percent = ((loaded / total) * 100).toFixed(2);
            process.stdout.write(
              `\r[AI] Downloading ${file} — ${percent}%`
            );
          }

          if (status === "ready") {
            console.log("\n[AI] Model files ready.");
          }
        },
      }
    );

    console.log("\n[AI] Model loaded successfully.");
  } catch (err) {
    console.error("\n[AI] Model loading failed:", err);
    process.exit(1);
  }
}

async function summarize(text) {
  if (!summarizer) {
    throw new Error("Model not initialized.");
  }

  if (!text || typeof text !== "string") {
    throw new Error("Invalid text input for summarization.");
  }

  const output = await summarizer(text, {
    max_length: 80,
    min_length: 30,
  });

  return output[0].summary_text;
}

module.exports = {
  loadModel,
  summarize,
};
