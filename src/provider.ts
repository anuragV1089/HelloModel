type Provider = "gemini" | "openai" | "groq";

type HelloOutput = {
  ok: boolean;
  provider: Provider;
  model: string;
  message: string;
};

type GeminiGenerateContent = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
};

async function helloGemini(): Promise<HelloOutput> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not set");
  }

  const model = "gemini-3.1-flash-lite-preview";
  const url = `
https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: "Say a short hello" }],
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini ${response.status}: ${await response.text()}`);
  }

  const json = (await response.json()) as GeminiGenerateContent;
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;

  return {
    ok: true,
    provider: "gemini",
    model,
    message: String(text).trim(),
  };
}

type OpenAiChatCompletion = {
  choices?: Array<{ message?: { content?: string } }>;
};

async function helloGroq(): Promise<HelloOutput> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set");
  }

  const model = "llama-3.1-8b-instant";
  const url = "https://api.groq.com/openai/v1/chat/completions";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: "Say a short hello" }],
      temperature: 0,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq ${response.status}: ${await response.text()}`);
  }

  const json = (await response.json()) as OpenAiChatCompletion;
  const content = json.choices?.[0]?.message?.content ?? "Hello as default";
  return {
    ok: true,
    provider: "groq",
    model,
    message: String(content).trim(),
  };
}

async function helloOpenai(): Promise<HelloOutput> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  const model = "llama-3.1-8b-instant";
  const url = "https://api.groq.com/v1/chat/completions";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: "Say a short hello" }],
      temperature: 0,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI ${response.status}: ${await response.text()}`);
  }

  const json = (await response.json()) as OpenAiChatCompletion;
  const content = json.choices?.[0]?.message?.content ?? "Hello as default";
  return {
    ok: true,
    provider: "openai",
    model,
    message: String(content).trim(),
  };
}

export async function selectHello(): Promise<HelloOutput> {
  const forced = (process.env.PROVIDER || "").toLocaleLowerCase() as Provider;
  if (forced) {
    switch (forced) {
      case "gemini": {
        try {
          return helloGemini();
        } catch (error) {
          return {
            ok: false,
            provider: forced,
            model: "",
            message: String(error).trim(),
          };
        }
      }

      case "openai": {
        try {
          return helloOpenai();
        } catch (error) {
          return {
            ok: false,
            provider: forced,
            model: "",
            message: String(error).trim(),
          };
        }
      }
      case "groq": {
        try {
          return helloGroq();
        } catch (error) {
          return {
            ok: false,
            provider: forced,
            model: "",
            message: String(error).trim(),
          };
        }
      }
      default:
        throw new Error(
          `Unknown provider: ${forced}. Use OPENAI_API_KEY, GOOGLE_API_KEY or GROQ_API_KEY`,
        );
    }
  }

  return {
    ok: false,
    provider: forced,
    model: "",
    message: "Unknown provider",
  };
}
