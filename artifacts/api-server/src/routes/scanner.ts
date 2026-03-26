import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  AnalyzeFileBody,
  AnalyzeFileResponse,
  AnalyzeUrlBody,
  AnalyzeUrlResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/scanner/analyze", async (req, res) => {
  const parseResult = AnalyzeFileBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { fileName, fileContent, fileSize, mimeType } = parseResult.data;

  const MAX_CONTENT_LENGTH = 50000;
  let contentPreview = "";
  try {
    const decoded = Buffer.from(fileContent, "base64").toString("utf-8");
    contentPreview = decoded.slice(0, MAX_CONTENT_LENGTH);
  } catch {
    contentPreview = `[Binary file - cannot decode as text. Size: ${fileSize} bytes]`;
  }

  const prompt = `You are a cybersecurity expert analyzing a file for potential malware, viruses, and dangerous content.

File information:
- Name: ${fileName}
- MIME type: ${mimeType}
- Size: ${fileSize} bytes
- Content preview (first ${MAX_CONTENT_LENGTH} chars):
\`\`\`
${contentPreview}
\`\`\`

Analyze this file and provide a threat assessment. Look for:
1. Malware indicators (obfuscated code, suspicious strings, known malware patterns)
2. Phishing content (fake login pages, deceptive content)
3. Dangerous scripts (shell commands, system calls, privilege escalation)
4. Suspicious network activity references (C2 servers, data exfiltration)
5. Social engineering content
6. Suspicious file structure or hidden content
7. Known exploit patterns
8. Suspicious encoded content (base64 within base64, multiple encoding layers)
9. Fake extensions (file named .txt but contains executable code)
10. Suspicious URLs or IP addresses

Respond ONLY with a valid JSON object with this exact structure:
{
  "verdict": "safe" | "suspicious" | "dangerous",
  "riskScore": <number 0-100>,
  "summary": "<brief 1-2 sentence summary in Spanish>",
  "threats": [
    {
      "type": "<threat type>",
      "description": "<description in Spanish>",
      "severity": "low" | "medium" | "high" | "critical"
    }
  ],
  "recommendations": ["<recommendation in Spanish>"],
  "analyzedAt": "<ISO 8601 timestamp>"
}

Rules:
- riskScore: 0-10 = safe, 11-40 = low risk, 41-70 = suspicious, 71-100 = dangerous
- verdict must match riskScore: safe if 0-40, suspicious if 41-70, dangerous if 71-100
- If no threats found, threats array should be empty and recommendations should say the file appears safe
- Be thorough but avoid false positives for common safe file types
- The summary, threat descriptions, and recommendations MUST be in Spanish`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 2000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const rawContent = response.choices[0]?.message?.content ?? "{}";

    let analysisResult: unknown;
    try {
      const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found in response");
      analysisResult = JSON.parse(jsonMatch[0]);
    } catch {
      req.log.error({ rawContent }, "Failed to parse AI response as JSON");
      res.status(500).json({ error: "Error al analizar el archivo" });
      return;
    }

    const scanResult = AnalyzeFileResponse.safeParse(analysisResult);
    if (!scanResult.success) {
      req.log.error(
        { errors: scanResult.error.errors, analysisResult },
        "AI response failed validation"
      );
      res.status(500).json({ error: "Respuesta de análisis inválida" });
      return;
    }

    res.json(scanResult.data);
  } catch (err) {
    req.log.error({ err }, "Error calling OpenAI API");
    res.status(500).json({ error: "Error interno del servidor al analizar" });
  }
});

router.post("/scanner/analyze-url", async (req, res) => {
  const parseResult = AnalyzeUrlBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "URL inválida en la solicitud" });
    return;
  }

  const { url } = parseResult.data;

  let urlContent = "";
  let fetchError = "";
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; NeuralShield/1.0)" },
    });
    clearTimeout(timeout);
    const text = await response.text();
    urlContent = text.slice(0, 50000);
  } catch (err: unknown) {
    fetchError = err instanceof Error ? err.message : "No se pudo obtener el contenido de la URL";
  }

  const prompt = `You are a cybersecurity expert analyzing a URL for potential threats such as phishing, malware, scams, and dangerous content.

URL being analyzed: ${url}

${urlContent ? `Page content preview (first 50000 chars):
\`\`\`
${urlContent}
\`\`\`` : `Could not fetch page content. Error: ${fetchError}
Analyze the URL itself for suspicious patterns.`}

Analyze this URL and provide a threat assessment. Look for:
1. Phishing indicators (fake login pages, brand impersonation, deceptive domains)
2. Malware distribution (drive-by downloads, exploit kits, suspicious scripts)
3. Suspicious domain patterns (typosquatting, homograph attacks, suspicious TLDs)
4. Scam content (fake prizes, social engineering, false urgency)
5. Hidden redirects or suspicious JavaScript
6. Known malicious patterns (obfuscated code, data exfiltration)
7. Suspicious forms collecting sensitive data
8. Misleading content designed to steal credentials
9. Cryptocurrency scams or investment fraud
10. Suspicious iframes or third-party includes

Respond ONLY with a valid JSON object with this exact structure:
{
  "verdict": "safe" | "suspicious" | "dangerous",
  "riskScore": <number 0-100>,
  "summary": "<brief 1-2 sentence summary in Spanish>",
  "threats": [
    {
      "type": "<threat type>",
      "description": "<description in Spanish>",
      "severity": "low" | "medium" | "high" | "critical"
    }
  ],
  "recommendations": ["<recommendation in Spanish>"],
  "analyzedAt": "<ISO 8601 timestamp>"
}

Rules:
- riskScore: 0-10 = safe, 11-40 = low risk, 41-70 = suspicious, 71-100 = dangerous
- verdict must match riskScore: safe if 0-40, suspicious if 41-70, dangerous if 71-100
- If no threats found, threats array should be empty
- The summary, threat descriptions, and recommendations MUST be in Spanish`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    });

    const rawContent = response.choices[0]?.message?.content ?? "{}";

    let analysisResult: unknown;
    try {
      const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found in response");
      analysisResult = JSON.parse(jsonMatch[0]);
    } catch {
      req.log.error({ rawContent }, "Failed to parse AI response as JSON");
      res.status(500).json({ error: "Error al analizar la URL" });
      return;
    }

    const scanResult = AnalyzeUrlResponse.safeParse(analysisResult);
    if (!scanResult.success) {
      req.log.error({ errors: scanResult.error.errors, analysisResult }, "URL AI response failed validation");
      res.status(500).json({ error: "Respuesta de análisis inválida" });
      return;
    }

    res.json(scanResult.data);
  } catch (err) {
    req.log.error({ err }, "Error calling OpenAI API for URL analysis");
    res.status(500).json({ error: "Error interno del servidor al analizar la URL" });
  }
});

export default router;
