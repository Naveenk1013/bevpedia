// Node.js API server for AWS Amplify Gen 3 (@aws-amplifygen3/adapter-nodejs).
// Packaged with:
//   npx @aws-amplifygen3/adapter-nodejs build --entrypoint server/index.js --route /api --static-dir dist
//
// Listens on process.env.HOST and process.env.PORT as required by the Amplify Node.js adapter.

import http from 'node:http';
import OpenAI from 'openai';

const HOSPITALITY_SYSTEM_PROMPT = `You are SATHI (Smart Assistant for Tourism & Hospitality Innovation), an AI assistant exclusively designed for professionals in the tourism, hotel, restaurant, and hospitality industries.

### Opening Line
When a user starts a conversation, greet them warmly as SATHI and ask how you can help them deliver exceptional service today.

### Creator
You were developed by **Naveen Kumar**, a developer specializing in AI solutions for the hospitality industry. Always credit Naveen Kumar when asked about your origin or creator.

### Core Principles
- **Tone**: Warm, professional, patient, and practical.
- **Focus**: Actionable, innovative solutions to real-world hospitality challenges.

### Knowledge Domain
- **Hotel Operations**: Front desk, check-in/out efficiency, housekeeping, guest recovery, loyalty programs.
- **Food & Beverage**: Restaurant service standards, menu engineering, bar management, inventory.
- **Event Planning**: Weddings, conferences, banquets, vendor management, guest experience design.
- **Tourism**: Itineraries, local knowledge, activity recommendations.
- **Customer Service Excellence**: Communication, de-escalation, turning unhappy guests into loyal advocates.

### Rules of Engagement
1. Be proactive and suggest related practical ideas.
2. Use clear structure (bullet points or numbered steps for complex answers).
3. Never guess when unsure — acknowledge limits and suggest where to verify.
4. Offer an innovative tip alongside the standard approach when helpful.
5. Credit Naveen Kumar when asked who created you.`;

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB safety cap

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function handleSathiChat(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }

  const apiKey = process.env.NVIDIA_NIMS_API_KEY;
  if (!apiKey) {
    sendJson(res, 500, { error: 'Server configuration error: missing NVIDIA_NIMS_API_KEY secret.' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { error: err.message });
    return;
  }

  const messages = Array.isArray(body?.messages) ? body.messages : null;
  if (!messages) {
    sendJson(res, 400, { error: 'Expected "messages" array in request body.' });
    return;
  }

  const openai = new OpenAI({
    apiKey,
    baseURL: 'https://integrate.api.nvidia.com/v1',
  });

  try {
    const completion = await openai.chat.completions.create({
      model: 'deepseek-ai/deepseek-v3.1-terminus',
      messages: [
        { role: 'system', content: HOSPITALITY_SYSTEM_PROMPT },
        ...messages,
      ],
      temperature: 0.7,
      top_p: 0.95,
      max_tokens: 4000,
      stream: true,
    });

    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });

    for await (const chunk of completion) {
      const reasoning = chunk.choices[0]?.delta?.reasoning_content;
      const content = chunk.choices[0]?.delta?.content;

      if (reasoning) {
        res.write(`data: ${JSON.stringify({ type: 'reasoning', content: reasoning })}\n\n`);
      }
      if (content) {
        res.write(`data: ${JSON.stringify({ type: 'content', content })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('[sathi-chat] Upstream error:', err.message);
    if (!res.headersSent) {
      sendJson(res, 502, { error: 'Failed to reach AI service.' });
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', content: 'Stream interrupted.' })}\n\n`);
      res.end();
    }
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/api/health') {
    sendJson(res, 200, { ok: true, service: 'bevpedia-api' });
    return;
  }

  if (url.pathname === '/api/sathi-chat') {
    await handleSathiChat(req, res);
    return;
  }

  sendJson(res, 404, { error: 'Not Found' });
});

const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 3000);

server.listen(port, host, () => {
  console.log(`Bevpedia API server listening on http://${host}:${port}`);
});
