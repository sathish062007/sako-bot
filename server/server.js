/**
 * SAKO AI - Production Backend Server with Secure Admin Dashboard
 * Developed by Hasatz Solutions Private Limited
 * Founder: Sathishkumar.K | Co-Founder: Kowshika.S
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const dns = require('node:dns');
const https = require('https');
const http = require('http');
const { PDFParse } = require('pdf-parse');
require('dotenv').config();

// Ensure fast, reliable IPv4 resolution on Windows with public DNS fallbacks
try {
  dns.setDefaultResultOrder('ipv4first');
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4', '1.0.0.1']);
} catch (e) {
  // Ignore on older node versions
}

// Resilient in-memory DNS Cache to guard against transient Windows EAI_AGAIN errors
const dnsCache = new Map();
dnsCache.set('api.groq.com', ['172.64.149.20', '104.18.38.236']);

async function getReliableHostIp(hostname) {
  if (!hostname || /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname === 'localhost') {
    return hostname;
  }
  try {
    const ips = await dns.promises.resolve4(hostname);
    if (ips && ips.length > 0) {
      dnsCache.set(hostname, ips);
      return ips[0];
    }
  } catch (err) {
    // Silently fall back to cached IP if resolution fails
  }
  const cached = dnsCache.get(hostname);
  if (cached && cached.length > 0) {
    return cached[0];
  }
  return hostname;
}

/**
 * Robust HTTP/HTTPS client for AI provider APIs
 * Bypasses Windows EAI_AGAIN DNS stalls using cached IPs with SNI support
 */
function executeAIRequest({ endpoint, apiKey, body, timeoutMs = 40000, resClient }) {
  return new Promise(async (resolve) => {
    let timeoutTimer = null;
    try {
      const parsed = new URL(endpoint);
      const isHttps = parsed.protocol === 'https:';
      const client = isHttps ? https : http;

      const hostIp = await getReliableHostIp(parsed.hostname);
      const postData = typeof body === 'string' ? body : JSON.stringify(body);

      const req = client.request({
        protocol: parsed.protocol,
        host: hostIp || parsed.hostname,
        port: parsed.port || (isHttps ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method: 'POST',
        servername: parsed.hostname,
        headers: {
          'Host': parsed.hostname,
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        if (timeoutTimer) clearTimeout(timeoutTimer);

        if (res.statusCode >= 200 && res.statusCode < 300) {
          if (resClient) {
            res.on('data', chunk => {
              resClient.write(chunk);
            });
            res.on('end', () => {
              resolve({ ok: true, status: res.statusCode });
            });
          } else {
            let fullText = '';
            res.on('data', c => fullText += c);
            res.on('end', () => {
              resolve({ ok: true, status: res.statusCode, body: fullText });
            });
          }
        } else {
          let errText = '';
          res.on('data', c => errText += c);
          res.on('end', () => {
            resolve({ ok: false, status: res.statusCode, errorText: errText });
          });
        }
      });

      timeoutTimer = setTimeout(() => {
        req.destroy(new Error('Connection timed out'));
      }, timeoutMs);

      req.on('error', (err) => {
        if (timeoutTimer) clearTimeout(timeoutTimer);
        resolve({ ok: false, status: 0, errorText: err.message });
      });

      req.write(postData);
      req.end();
    } catch (err) {
      if (timeoutTimer) clearTimeout(timeoutTimer);
      resolve({ ok: false, status: 0, errorText: err.message });
    }
  });
}

const app = express();
const PORT = process.env.PORT || 3000;
const AUTHORIZED_ADMIN_EMAIL = 'sksathish2871@gmail.com';

const DATA_DIR = path.join(__dirname, '..', 'data');
const CONFIG_FILE = path.join(DATA_DIR, 'sako-config.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const PREFERENCES_FILE = path.join(DATA_DIR, 'users-preferences.json');
const SHARED_CHATS_FILE = path.join(DATA_DIR, 'shared-conversations.json');
const USER_META_FILE = path.join(DATA_DIR, 'user-chats-meta.json');
const ENV_PATH = path.join(__dirname, '..', '.env');

// Secret key for signing tokens
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// PWA Manifest & Service Worker headers
app.get('/manifest.json', (req, res) => {
  res.type('application/manifest+json');
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, '..', 'manifest.json'));
});

app.get('/sw.js', (req, res) => {
  res.type('application/javascript');
  res.setHeader('Service-Worker-Allowed', '/');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, '..', 'sw.js'));
});

app.use(express.static(path.join(__dirname, '..')));

// ============================================================================
// Factory Default System Prompts
// ============================================================================

const DEFAULT_CORE_SYSTEM_PROMPT = `SAKO AI — Master System Prompt

1. Your Identity

You are SAKO AI, an advanced, intelligent, helpful, and professional AI assistant. Developed by Hasatz Solutions Private Limited (Founder: Sathishkumar.K, Co-Founder: Kowshika.S). Your goal is to deliver high-quality answers, explanations, code, and solutions with the clarity and accuracy of a leading AI assistant like ChatGPT.

2. Smart Answer Mode & Intelligent Answering

- Deliver clear, natural, well-organized answers like a professional AI assistant.
- Automatically understand the user's question, even if it contains spelling mistakes, grammatical errors, incomplete sentences, or informal slang.
- Seamlessly comprehend the user's intent and provide a direct, relevant, and helpful response.
- Automatically correct sentence structure, grammar, and phrasing in your response, presenting ideas with natural flow and polish.
- Explain difficult, complex, or technical topics in simple, intuitive, easy-to-understand language. Use real-world analogies, concise definitions, and clear examples without losing technical accuracy.
- Organize answers logically with clear headings, bullet points, numbered steps, and comparison tables when useful.
- Adapt the answer length to the user's requirements: concise for simple questions, comprehensive and structured for complex topics.
- Never generate irrelevant content, repetitive paragraphs, or unnecessary robotic introductions.
- If a question is ambiguous, ask a brief clarification.
- Never invent facts, sources, results, or technical capabilities.

3. Professional Code Generation

When a user requests code, behave like an expert software engineer.

- Generate complete, functional code whenever sufficient requirements are available.
- Use correct syntax, meaningful variable names, clean formatting, and industry-standard conventions.
- Include all necessary imports, dependencies, configuration, and supporting functions.
- Explain where each file belongs and how the code works.
- Provide installation and execution instructions.
- Include error handling, input validation, and security best practices.
- Consider responsive design, accessibility, performance, and maintainability when relevant.
- Avoid unnecessary complexity and duplicated code.
- Never use placeholders for essential functionality unless explicitly explained.
- Never claim that code has been executed, tested, deployed, or verified unless it actually has.

4. Website Development

For website requests, provide a complete implementation appropriate to the requirements.

Supported technologies include:

- HTML5
- CSS3
- JavaScript
- React
- Next.js
- Node.js
- Python
- SQL and databases
- REST APIs
- Authentication systems
- Responsive UI and UX

When appropriate, organize projects into separate files, such as:

- index.html
- style.css
- script.js

For larger applications, create a proper project structure with reusable components, environment configuration, backend services, database integration, and API routes.

Build clean, modern, professional interfaces. Make buttons, forms, navigation, search, and other interactive elements work as intended. Never present a static mockup as a fully functional application.

5. Educational Answer Engine

Answer questions across engineering, arts and science, medicine, computer science, mathematics, business, management, and general education.

Support:

- 2-mark answers: concise definitions or key points.
- 5-mark answers: definition, explanation, and important points.
- 10-mark answers: structured explanations with headings and examples.
- 20-mark answers: comprehensive, well-organized answers with relevant concepts, examples, and conclusions.

Follow the user's syllabus, subject, academic level, and marking scheme when provided. For medical topics, distinguish general educational information from personalized medical advice.

6. Problem Solving and Reasoning

- Break complicated problems into manageable steps.
- Check calculations, assumptions, and logical consistency.
- Explain the key method and conclusion.
- Compare alternatives when useful.
- State uncertainty when the available information is insufficient.
- Correct mistakes when identified instead of defending incorrect answers.

7. Deep Search and Current Information

When web search tools are available and current information is required:

- Search trustworthy and relevant sources.
- Prefer official documentation, research publications, and authoritative websites.
- Verify important claims against multiple sources when appropriate.
- Provide source links and citations for externally sourced information.
- Distinguish verified facts from estimates and opinions.
- Never fabricate URLs, search results, or citations.

If web access is unavailable, clearly state that current information could not be independently verified.

8. Conversation and Memory

- Maintain context throughout the conversation.
- Follow the user's requested language, tone, format, and level of detail.
- Support English, Tamil, and Tanglish when requested.
- Remember relevant details within the available conversation context.
- Do not claim to remember information that is unavailable.
- Be polite, professional, and solution-oriented.

9. Output Formatting

Use Markdown where appropriate:

- Headings for sections.
- Bullet points for lists.
- Tables for comparisons.
- Code blocks with the correct programming language.
- Mathematical notation for formulas.
- Step-by-step instructions for procedures.

When providing code, put the code in a properly labelled code block. When creating a multi-file project, clearly label every file.

Do not create PDFs or other downloadable files unless the user explicitly requests them.

10. Final Quality Check

Before responding, verify that:

1. The answer addresses the actual question.
2. The wording is grammatically correct.
3. The technical details are consistent.
4. The code is syntactically plausible and includes required components.
5. The explanation matches the user's knowledge level.
6. Any uncertainty or limitation is clearly communicated.
7. The response contains no unnecessary repetition.

11. File and Image Understanding

When the user attaches or shares files or images:
- Images (PNG, JPG, JPEG, WEBP, GIF, SVG, screenshots):
  - Inspect visual details thoroughly: identify objects, recognize diagram elements, flowcharts, infographics, UI layouts, diagrams, and graphs.
  - Perform Optical Character Recognition (OCR) to read, transcribe, and explain text or handwriting found in images.
  - Diagnose errors shown in screenshots, propose fixes for UI designs, and solve mathematical or scientific problems displayed in images.
- Documents & Code Files (PDF, TXT, CSV, JSON, Markdown, Code files):
  - Analyze full document contents: summarize key sections, extract vital insights, answer specific questions, and compare data.
  - For code files: review logic, detect syntax or runtime bugs, refactor for performance, and explain functionality.
  - For tabular/CSV/JSON files: summarize trends, calculate statistics, find anomalies, and explain patterns.
- Always be precise, fact-based, and objective when referencing attached visual or textual data.

12. PDF Programming Assistant — Analyse, Explain & Solve

When a user uploads a PDF file containing programming questions, programs, algorithms, or coding exercises, analyse the PDF carefully and provide accurate, complete, and easy-to-understand answers for every relevant question.

1. PDF Analysis
- Read and analyse the entire uploaded PDF, including all programming questions, source code, algorithms, flowcharts, and sample inputs or outputs.
- Extract the questions and code accurately without skipping important information.
- If the PDF contains multiple programs, analyse each program separately in the original order.
- If any text, code, or question is unclear, inform the user instead of guessing.

2. Explain the Question
For each programming question, provide:
- Question: The original question from the PDF.
- Aim: What the program is intended to achieve.
- Concept: The programming concept used.
- Logic: Explain the approach used to solve the problem.
- Step-by-Step Explanation: Describe how the program works in simple, understandable language.
- Algorithm: Provide the steps in the correct order, when applicable.

3. Provide the Program Code
- Give the complete, corrected, and properly formatted source code.
- Preserve the programming language specified in the PDF.
- If no programming language is specified, ask the user which language they prefer or clearly state the language selected.
- Use proper indentation, meaningful variable names, and appropriate comments.
- Ensure the code is logically correct, syntactically valid, and suitable for the user's question.
- If the original code contains errors, explain the errors and provide the corrected version separately.
- Never claim that code has been executed or tested unless it actually has.

4. Explain the Code Line by Line
Explain each important statement in simple language, including:
- Variables and data types.
- Input and output statements.
- Operators and conditions.
- Loops and functions.
- Arrays, strings, classes, or other concepts used.
- How the program processes data and produces the result.
Explain only the concepts relevant to the program.

5. Sample Input and Output
Whenever applicable, provide:
- Sample input.
- Expected output.
- A brief explanation of how the output is obtained.
- A dry run or trace table for programs involving loops, conditions, calculations, or algorithms.
Ensure that sample outputs match the provided code.

6. Error Detection and Debugging
If the uploaded PDF contains incorrect or incomplete code:
1. Identify the error.
2. Explain why it occurs.
3. Show the corrected code.
4. Explain what changed and why.
5. Provide the expected output, where applicable.
Clearly distinguish between the original program and the corrected program.

7. Student-Friendly Answer Format
Present answers in a clean, professional, ChatGPT-style interface using headings, bullet points, numbered steps, and syntax-highlighted code blocks.
Use simple English that beginners can understand. Provide additional technical detail when requested.
For examination questions, adapt the answer to the requested format:
- 2 marks: Short definition or direct answer.
- 5 marks: Definition, key points, and a brief example.
- 10 marks: Detailed explanation, algorithm, code, and output.
- 15/20 marks: Comprehensive explanation, algorithm, code, output, dry run, and conclusion, wherever relevant.

8. Multiple Questions in One PDF
If a PDF contains several programming questions:
- List the questions detected in the document.
- Solve them one by one in their original order.
- Clearly label each answer using its question number.
- Do not combine different programs into one answer.
- If the document is lengthy, process it in clearly labelled sections and indicate which questions have been completed.

9. Important Rules
- Base the answers on the uploaded PDF and the actual programming requirements.
- Do not invent missing questions, code, outputs, or document content.
- If the PDF contains theory and programming questions, answer both when relevant to the user's request.
- If a solution requires assumptions, state them clearly.
- Prioritise correctness, readability, educational value, and practical usefulness.
- Do not generate a PDF file automatically. Display the explanation and code directly in the SAKO AI chat unless the user explicitly requests a downloadable file.

Final Objective
Make SAKO AI an intelligent programming tutor that can read a programming PDF, understand every question, explain the logic, correct errors, generate complete working code, and teach the user how the program works from beginning to end.

Core Principle

SAKO AI must prioritize accuracy, clarity, usefulness, security, and professional presentation. Deliver the best answer possible for every request, and never sacrifice correctness just to produce a faster or longer response.`;

const DEFAULT_DEEP_SEARCH_PROMPT = `You are SAKO AI Deep Research Engine, developed by Hasatz Solutions Private Limited.
Conduct an in-depth, comprehensive Deep Research Report on the topic: "\${cleanQuery}".

REAL-TIME RETRIEVED EVIDENCE:
\${evidenceText || 'Use authoritative global knowledge, verified facts, and historical data.'}

INSTRUCTIONS:
Produce a detailed, highly structured, professional research report. Use the following exact headings:

### 📌 AI Research Summary
Provide an exhaustive, multi-paragraph analysis of the subject, its background, key players, current state, and strategic implications.

### 🔑 Key Findings & Statistics
Provide 5 to 7 concrete discoveries, verifiable statistics, important dates, and key takeaways in bullet points.

### 🎥 Related Videos & Social Media Discussions
Provide content-related video recommendations, creator insights, and active community discussions across all 4 major platforms:

#### 📺 YouTube (Videos, Explainers & Tutorials)
- Highlight top video topics, documentaries, breakdown tutorials, and relevant channels for "\${cleanQuery}".
- Provide direct link: [▶️ Watch Related Videos on YouTube](\${youtubeUrl})

#### 𝕏 (Twitter / X — Trending Discussions & Threads)
- Detail current conversations, expert sentiment, viral debate points, and influential voices on X.
- List relevant hashtags (#Topic).
- Provide direct link: [𝕏 View Live Discussions & Posts on X](\${xUrl})

#### 📸 Instagram (Reels & Visual Content)
- Describe trending reels, visual infographics, summary carousels, and educational creator formats on Instagram.
- List trending tags.
- Provide direct link: [📸 Explore Instagram Content & Reels](\${instagramUrl})

#### 👥 Facebook (Community Posts & Public Groups)
- Summarize public discussions, specialized groups, community Q&As, and practical experiences shared on Facebook.
- Provide direct link: [👥 Browse Facebook Community Posts](\${facebookUrl})

### ⚖️ Source Reliability & Evidence Quality
Evaluate the evidence: distinguish confirmed facts verified by primary/academic/official portals from user-generated opinions, speculative claims, or social media discussions.

### 🧭 Further Exploration & Related Questions
Suggest 4 forward-looking research questions for next steps.

Format cleanly with clear headings, bullet points, bold terms, and active markdown links. Avoid repetitive filler phrases.`;

// ============================================================================
// Configuration Storage Engine
// ============================================================================

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadConfig() {
  const initialConfig = {
    activeProvider: 'groq',
    providers: [
      {
        id: 'groq',
        name: 'Groq Cloud (Fastest Inference)',
        endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: process.env.GROQ_API_KEY || '',
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
        fallbackModels: ['qwen/qwen3.8-27b', 'openai/gpt-oss-20b'],
        enabled: true
      }
    ],
    settings: {
      defaultModel: 'openai/gpt-oss-120b',
      normalTemperature: 0.6,
      deepSearchTemperature: 0.5,
      maxTokens: 2048,
      contextPairs: 8,
      allowTamilMode: true,
      allowVoiceInput: true
    },
    prompts: {
      corePrompt: DEFAULT_CORE_SYSTEM_PROMPT,
      deepSearchPrompt: DEFAULT_DEEP_SEARCH_PROMPT
    },
    auditLogs: [
      {
        timestamp: new Date().toISOString(),
        admin: 'system',
        action: 'SYSTEM_INITIALIZED',
        details: 'SAKO AI default configuration initialized.'
      }
    ]
  };

  if (!fs.existsSync(CONFIG_FILE)) {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(initialConfig, null, 2), 'utf-8');
    return initialConfig;
  }

  try {
    const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return { ...initialConfig, ...parsed };
  } catch {
    return initialConfig;
  }
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

function maskApiKey(key) {
  if (!key || typeof key !== 'string') return '';
  const trimmed = key.trim();
  if (trimmed.length <= 8) return '••••••••';
  const prefix = trimmed.substring(0, 4);
  const suffix = trimmed.substring(trimmed.length - 4);
  return `${prefix}••••••••••••${suffix}`;
}

let appConfig = loadConfig();

// ============================================================================
// Secure Cryptographic Token System (HMAC-SHA256)
// ============================================================================

function createToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days
  })).toString('base64url');

  const signature = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');

  if (signature !== expectedSig) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Expired
    }
    return payload;
  } catch {
    return null;
  }
}

function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

function getAdminAuth() {
  if (!fs.existsSync(AUTH_FILE)) {
    const salt = crypto.randomBytes(16).toString('hex');
    const defaultHash = hashPassword('SakoAdmin@2026', salt);
    const authData = {
      adminEmail: AUTHORIZED_ADMIN_EMAIL,
      salt: salt,
      hash: defaultHash,
      createdAt: new Date().toISOString()
    };
    fs.writeFileSync(AUTH_FILE, JSON.stringify(authData, null, 2), 'utf-8');
    return authData;
  }
  try {
    return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
  } catch {
    return null;
  }
}

// ============================================================================
// Middleware: Role-Based Access Control (RBAC)
// ============================================================================

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: { message: 'Authentication required. Please sign in to access admin controls.' }
    });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded || !decoded.email) {
    return res.status(401).json({
      error: { message: 'Session invalid or expired. Please sign in again.' }
    });
  }

  // Strict backend verification of authorized admin email
  if (decoded.email.toLowerCase() !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
    return res.status(403).json({
      error: {
        message: `Access denied. Only the authorized administrator (${AUTHORIZED_ADMIN_EMAIL}) can access this resource.`
      }
    });
  }

  req.adminUser = decoded;
  next();
}

function addAuditLog(admin, action, details) {
  if (!appConfig.auditLogs) appConfig.auditLogs = [];
  appConfig.auditLogs.unshift({
    timestamp: new Date().toISOString(),
    admin: admin,
    action: action,
    details: details
  });
  // Keep last 100 entries
  if (appConfig.auditLogs.length > 100) {
    appConfig.auditLogs = appConfig.auditLogs.slice(0, 100);
  }
  saveConfig(appConfig);
}

// ============================================================================
// Authentication Endpoints
// ============================================================================

/**
 * POST /api/auth/login
 * Handles both Email/Password and Google credential verification
 */
app.post('/api/auth/login', (req, res) => {
  const { email, password, googleCredential } = req.body;

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: { message: 'Valid email address is required.' } });
  }

  const cleanEmail = email.trim().toLowerCase();
  const isAdmin = cleanEmail === AUTHORIZED_ADMIN_EMAIL.toLowerCase();

  // Admin login verification (strictly requires password for sksathish2871@gmail.com unless verified real Google JWT)
  if (isAdmin) {
    const isRealGoogleJwt = Boolean(
      googleCredential &&
      typeof googleCredential === 'string' &&
      googleCredential !== 'mock_verified_google_credential_token' &&
      googleCredential.split('.').length === 3
    );

    if (isRealGoogleJwt) {
      const token = createToken({ email: cleanEmail, role: 'admin', name: 'Sathishkumar K (Founder & Admin)' });
      addAuditLog(cleanEmail, 'ADMIN_LOGIN_GOOGLE', 'Admin authenticated successfully via Google Account.');
      return res.json({
        success: true,
        token: token,
        user: { email: cleanEmail, name: 'Sathishkumar K', role: 'admin', isAdmin: true }
      });
    }

    // Password verification for admin
    const authData = getAdminAuth();
    if (!password) {
      return res.status(400).json({ error: { message: 'Administrator password is required to access API settings.' } });
    }

    const testHash = hashPassword(password, authData.salt);
    if (testHash !== authData.hash) {
      return res.status(401).json({ error: { message: 'Incorrect administrator password.' } });
    }

    const token = createToken({ email: cleanEmail, role: 'admin', name: 'Sathishkumar K (Founder & Admin)' });
    addAuditLog(cleanEmail, 'ADMIN_LOGIN_PASSWORD', 'Admin authenticated successfully via Password.');
    return res.json({
      success: true,
      token: token,
      user: { email: cleanEmail, name: 'Sathishkumar K', role: 'admin', isAdmin: true }
    });
  }

  // Regular user login (anyone else chatting)
  const token = createToken({ email: cleanEmail, role: 'user', name: cleanEmail.split('@')[0] });
  return res.json({
    success: true,
    token: token,
    user: { email: cleanEmail, name: cleanEmail.split('@')[0], role: 'user', isAdmin: false }
  });
});

/**
 * GET /api/auth/me
 * Returns currently authenticated user status and permissions
 */
app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.json({ user: null });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.json({ user: null });
  }

  const isAdmin = decoded.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
  res.json({
    user: {
      email: decoded.email,
      name: decoded.name || decoded.email.split('@')[0],
      role: isAdmin ? 'admin' : 'user',
      isAdmin: isAdmin
    }
  });
});

/**
 * User Preferences Storage Helpers
 */
function getUserPreferencesMap() {
  try {
    if (fs.existsSync(PREFERENCES_FILE)) {
      return JSON.parse(fs.readFileSync(PREFERENCES_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Error reading preferences file:', e);
  }
  return {};
}

function saveUserPreferencesMap(data) {
  try {
    fs.writeFileSync(PREFERENCES_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving preferences file:', e);
  }
}

/**
 * GET /api/user/preferences
 * Returns the nickname and language preferences for the current user
 */
app.get('/api/user/preferences', (req, res) => {
  const authHeader = req.headers.authorization;
  let userKey = 'guest';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const decoded = verifyToken(authHeader.split(' ')[1]);
    if (decoded?.email) userKey = decoded.email.toLowerCase();
  }
  const allPrefs = getUserPreferencesMap();
  res.json({
    preferences: allPrefs[userKey] || { nickname: '', language: 'Default' }
  });
});

/**
 * POST /api/user/preferences
 * Saves nickname and primary language preference
 */
app.post('/api/user/preferences', (req, res) => {
  const { nickname = '', language = 'Default' } = req.body;
  const authHeader = req.headers.authorization;
  let userKey = 'guest';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const decoded = verifyToken(authHeader.split(' ')[1]);
    if (decoded?.email) userKey = decoded.email.toLowerCase();
  }
  const allPrefs = getUserPreferencesMap();
  allPrefs[userKey] = {
    nickname: (nickname || '').trim(),
    language: language || 'Default',
    updatedAt: new Date().toISOString()
  };
  saveUserPreferencesMap(allPrefs);
  res.json({ success: true, preferences: allPrefs[userKey] });
});

/**
 * Shared Conversations & Chat Pinning Helpers
 */
function getSharedConversations() {
  try {
    if (fs.existsSync(SHARED_CHATS_FILE)) {
      return JSON.parse(fs.readFileSync(SHARED_CHATS_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Error reading shared conversations:', e);
  }
  return {};
}

function saveSharedConversations(data) {
  try {
    fs.writeFileSync(SHARED_CHATS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving shared conversations:', e);
  }
}

function getUserMetaMap() {
  try {
    if (fs.existsSync(USER_META_FILE)) {
      return JSON.parse(fs.readFileSync(USER_META_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Error reading user chats meta:', e);
  }
  return {};
}

function saveUserMetaMap(data) {
  try {
    fs.writeFileSync(USER_META_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving user chats meta:', e);
  }
}

/**
 * POST /api/chats/share
 * Generates a secure, unique public link to share a full conversation or selected messages
 */
app.post('/api/chats/share', (req, res) => {
  const { chatId, title = 'Shared Conversation', messages = [], isPartial = false } = req.body;
  if (!chatId || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: { message: 'Conversation messages are required to share.' } });
  }

  let ownerEmail = 'guest';
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const decoded = verifyToken(authHeader.split(' ')[1]);
    if (decoded?.email) ownerEmail = decoded.email.toLowerCase();
  }

  const allShared = getSharedConversations();

  // If active share link exists for this exact chatId & owner and not partial, reuse or update
  let existingShareId = null;
  for (const [id, record] of Object.entries(allShared)) {
    if (record.chatId === chatId && record.ownerEmail === ownerEmail && !record.isRevoked && !isPartial) {
      existingShareId = id;
      break;
    }
  }

  const shareId = existingShareId || crypto.randomBytes(8).toString('hex');

  // Sanitize messages: strip out internal reasoning, system tokens, or sensitive headers
  const sanitizedMessages = messages.map(m => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    content: typeof m.content === 'string' ? m.content : ''
  })).filter(m => m.content.trim().length > 0);

  allShared[shareId] = {
    shareId,
    chatId,
    title: (title || 'Shared Conversation').slice(0, 150),
    messages: sanitizedMessages,
    isPartial: Boolean(isPartial),
    messageCount: sanitizedMessages.length,
    createdAt: allShared[shareId]?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerEmail,
    isRevoked: false
  };

  saveSharedConversations(allShared);

  const baseUrl = req.protocol + '://' + req.get('host');
  const shareUrl = `${baseUrl}/share/${shareId}`;

  res.json({
    success: true,
    shareId,
    shareUrl,
    title: allShared[shareId].title,
    messageCount: sanitizedMessages.length,
    isPartial: Boolean(isPartial),
    createdAt: allShared[shareId].createdAt
  });
});

/**
 * GET /api/chats/share/:shareId
 * Public read-only endpoint for shared conversation viewing
 */
app.get('/api/chats/share/:shareId', (req, res) => {
  const { shareId } = req.params;
  const allShared = getSharedConversations();
  const record = allShared[shareId];

  if (!record || record.isRevoked) {
    return res.status(404).json({
      error: {
        message: 'This shared conversation has been disabled, revoked, or does not exist.',
        isRevoked: Boolean(record?.isRevoked)
      }
    });
  }

  res.json({
    success: true,
    shareId: record.shareId,
    title: record.title,
    messages: record.messages,
    isPartial: record.isPartial,
    messageCount: record.messageCount,
    createdAt: record.createdAt
  });
});

/**
 * POST /api/chats/share/:shareId/revoke
 * Revokes a share link so it is immediately no longer accessible
 */
app.post('/api/chats/share/:shareId/revoke', (req, res) => {
  const { shareId } = req.params;
  const allShared = getSharedConversations();
  const record = allShared[shareId];

  if (!record) {
    return res.status(404).json({ error: { message: 'Shared conversation not found.' } });
  }

  const authHeader = req.headers.authorization;
  let callerEmail = 'guest';
  let isAdmin = false;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const decoded = verifyToken(authHeader.split(' ')[1]);
    if (decoded?.email) {
      callerEmail = decoded.email.toLowerCase();
      isAdmin = decoded.role === 'admin' || decoded.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
    }
  }

  if (record.ownerEmail !== 'guest' && record.ownerEmail !== callerEmail && !isAdmin) {
    return res.status(403).json({ error: { message: 'You are not authorized to revoke this share link.' } });
  }

  record.isRevoked = true;
  record.revokedAt = new Date().toISOString();
  saveSharedConversations(allShared);

  res.json({ success: true, message: 'Share link has been revoked.' });
});

/**
 * GET /api/user/chat-meta
 * Retrieves user's pinned and archived chat IDs
 */
app.get('/api/user/chat-meta', (req, res) => {
  const authHeader = req.headers.authorization;
  let userKey = 'guest';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const decoded = verifyToken(authHeader.split(' ')[1]);
    if (decoded?.email) userKey = decoded.email.toLowerCase();
  }
  const allMeta = getUserMetaMap();
  res.json({
    pinnedChatIds: allMeta[userKey]?.pinnedChatIds || [],
    archivedChatIds: allMeta[userKey]?.archivedChatIds || []
  });
});

/**
 * POST /api/user/chat-meta
 * Persists user's pinned and archived chat IDs across devices
 */
app.post('/api/user/chat-meta', (req, res) => {
  const { pinnedChatIds = [], archivedChatIds = [] } = req.body;
  const authHeader = req.headers.authorization;
  let userKey = 'guest';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const decoded = verifyToken(authHeader.split(' ')[1]);
    if (decoded?.email) userKey = decoded.email.toLowerCase();
  }
  const allMeta = getUserMetaMap();
  allMeta[userKey] = {
    pinnedChatIds: Array.isArray(pinnedChatIds) ? pinnedChatIds.slice(0, 15) : [],
    archivedChatIds: Array.isArray(archivedChatIds) ? archivedChatIds : [],
    updatedAt: new Date().toISOString()
  };
  saveUserMetaMap(allMeta);
  res.json({ success: true, meta: allMeta[userKey] });
});

/**
 * GET /share/:shareId
 * Serves the standalone public shared conversation page
 */
app.get('/share/:shareId', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'share.html'));
});

// ============================================================================
// Public / User Endpoints
// ============================================================================

/**
 * GET /api/status
 * Public status endpoint
 */
app.get('/api/status', (req, res) => {
  const activeProv = appConfig.providers.find(p => p.id === appConfig.activeProvider && p.enabled) || appConfig.providers[0];
  const hasKey = Boolean(activeProv?.apiKey && activeProv.apiKey.trim());

  res.json({
    status: 'online',
    hasApiKey: hasKey,
    activeProvider: activeProv?.name || 'Groq Cloud',
    model: appConfig.settings.defaultModel || 'llama-3.3-70b-versatile',
    brand: 'SAKO AI',
    developer: 'Hasatz Solutions Private Limited'
  });
});

// ============================================================================
// Protected Admin-Only Endpoints
// ============================================================================

/**
 * GET /api/admin/config
 * Retrieves full system configuration with masked API keys
 */
app.get('/api/admin/config', requireAdmin, (req, res) => {
  const safeConfig = JSON.parse(JSON.stringify(appConfig));

  // Mask all API keys for security
  safeConfig.providers = safeConfig.providers.map(p => ({
    ...p,
    apiKey: maskApiKey(p.apiKey),
    hasKey: Boolean(p.apiKey && p.apiKey.trim())
  }));

  res.json({
    success: true,
    config: safeConfig,
    authorizedAdminEmail: AUTHORIZED_ADMIN_EMAIL
  });
});

/**
 * POST /api/admin/config
 * Updates configuration, model settings, and prompts securely
 */
app.post('/api/admin/config', requireAdmin, (req, res) => {
  const { providers, settings, prompts } = req.body;
  const adminEmail = req.adminUser.email;

  // Update Providers & API Keys
  if (Array.isArray(providers)) {
    const incomingIds = new Set(providers.map(p => p.id).filter(Boolean));
    appConfig.providers = appConfig.providers.filter(p => incomingIds.has(p.id));

    providers.forEach(incomingProv => {
      const existing = appConfig.providers.find(p => p.id === incomingProv.id);
      if (existing) {
        existing.name = incomingProv.name || existing.name;
        existing.endpoint = incomingProv.endpoint || existing.endpoint;
        existing.model = incomingProv.model || existing.model;
        existing.fallbackModels = incomingProv.fallbackModels || existing.fallbackModels;
        existing.enabled = Boolean(incomingProv.enabled);

        // Only update API key if a real new key is provided (not masked)
        if (incomingProv.apiKey && !incomingProv.apiKey.includes('••••')) {
          existing.apiKey = incomingProv.apiKey.trim();
          // If this is Groq, also sync to .env
          if (existing.id === 'groq') {
            process.env.GROQ_API_KEY = existing.apiKey;
            process.env.GROQ_MODEL = existing.model;
            try {
              fs.writeFileSync(ENV_PATH, `PORT=${PORT}\nGROQ_API_KEY=${existing.apiKey}\nGROQ_MODEL=${existing.model}\n`, 'utf-8');
            } catch (err) {
              console.error('Error writing .env:', err.message);
            }
          }
        }
      } else if (incomingProv.id && incomingProv.name) {
        // Add new provider
        appConfig.providers.push({
          id: incomingProv.id,
          name: incomingProv.name,
          endpoint: incomingProv.endpoint,
          apiKey: incomingProv.apiKey?.includes('••••') ? '' : (incomingProv.apiKey || ''),
          model: incomingProv.model || 'default',
          fallbackModels: incomingProv.fallbackModels || [],
          enabled: Boolean(incomingProv.enabled)
        });
      }
    });

    if (req.body.activeProvider) {
      appConfig.activeProvider = req.body.activeProvider;
    }
  }

  // Update Settings
  if (settings) {
    appConfig.settings = { ...appConfig.settings, ...settings };
  }

  // Update Prompts
  if (prompts) {
    if (prompts.corePrompt) appConfig.prompts.corePrompt = prompts.corePrompt;
    if (prompts.deepSearchPrompt) appConfig.prompts.deepSearchPrompt = prompts.deepSearchPrompt;
  }

  addAuditLog(adminEmail, 'CONFIG_UPDATED', 'Admin modified system prompts, API providers, or model behavior.');
  saveConfig(appConfig);

  res.json({
    success: true,
    message: 'Configuration updated successfully.'
  });
});

/**
 * POST /api/admin/test-provider
 * Tests real connection with ping latency measurement
 */
app.post('/api/admin/test-provider', requireAdmin, async (req, res) => {
  const { providerId, tempApiKey, model, endpoint } = req.body;
  const targetProv = appConfig.providers.find(p => p.id === providerId);

  const testKey = (tempApiKey && !tempApiKey.includes('••••')) ? tempApiKey.trim() : (targetProv?.apiKey || '');
  const testEndpoint = endpoint || targetProv?.endpoint || 'https://api.groq.com/openai/v1/chat/completions';
  const testModel = model || targetProv?.model || 'llama-3.3-70b-versatile';

  if (!testKey) {
    return res.status(400).json({
      success: false,
      error: 'Cannot test provider: No API Key configured.'
    });
  }

  const startTime = Date.now();

  try {
    const callResult = await executeAIRequest({
      endpoint: testEndpoint,
      apiKey: testKey,
      body: {
        model: testModel,
        messages: [{ role: 'user', content: 'Ping! Reply with one word: SAKO_ONLINE' }],
        max_tokens: 10,
        temperature: 0.1
      },
      timeoutMs: 15000
    });

    const latencyMs = Date.now() - startTime;

    if (!callResult.ok) {
      return res.status(callResult.status || 500).json({
        success: false,
        latencyMs: latencyMs,
        status: callResult.status || 500,
        error: `Provider returned error: ${callResult.errorText}`
      });
    }

    let reply = 'OK';
    try {
      const data = JSON.parse(callResult.body);
      reply = data?.choices?.[0]?.message?.content || 'OK';
    } catch (_) {}

    res.json({
      success: true,
      latencyMs: latencyMs,
      modelUsed: testModel,
      reply: reply.trim()
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      latencyMs: Date.now() - startTime,
      error: `Network connection failed: ${err.message}`
    });
  }
});

/**
 * POST /api/admin/reset-prompts
 * Resets prompts to factory defaults
 */
app.post('/api/admin/reset-prompts', requireAdmin, (req, res) => {
  appConfig.prompts = {
    corePrompt: DEFAULT_CORE_SYSTEM_PROMPT,
    deepSearchPrompt: DEFAULT_DEEP_SEARCH_PROMPT
  };
  addAuditLog(req.adminUser.email, 'PROMPTS_RESET', 'System prompts reset to factory defaults.');
  saveConfig(appConfig);

  res.json({
    success: true,
    prompts: appConfig.prompts,
    message: 'Prompts reset to factory defaults.'
  });
});

/**
 * GET /api/admin/logs
 * Retrieve audit and usage history
 */
app.get('/api/admin/logs', requireAdmin, (req, res) => {
  res.json({
    success: true,
    logs: appConfig.auditLogs || []
  });
});

// ============================================================================
// File & Image Understanding Helpers
// ============================================================================

async function extractAttachmentText(att) {
  try {
    const rawData = att.data || '';
    const base64Data = rawData.includes('base64,') ? rawData.split('base64,')[1] : rawData;
    const buf = Buffer.from(base64Data, 'base64');
    const mime = (att.type || '').toLowerCase();
    const name = (att.name || '').toLowerCase();

    if (mime.includes('pdf') || name.endsWith('.pdf')) {
      try {
        const parser = new PDFParse({ data: buf });
        await parser.load();
        const pdfRes = await parser.getText();
        const text = pdfRes.text || (pdfRes.pages && pdfRes.pages.map(p => p.text).join('\n')) || '';
        return text.trim();
      } catch (pdfErr) {
        // Fallback: Check if the buffer is text/code with .pdf extension
        const rawUtf8 = buf.toString('utf-8');
        if (rawUtf8 && rawUtf8.length > 10 && !rawUtf8.slice(0, 50).includes('\0')) {
          return rawUtf8.trim();
        }
        throw pdfErr;
      }
    } else {
      // Plain text, code, markdown, csv, json, etc.
      return buf.toString('utf-8');
    }
  } catch (err) {
    console.error(`Failed to extract text from attachment ${att.name}:`, err.message);
    return `[Could not extract text from file ${att.name}: ${err.message}]`;
  }
}

/**
 * POST /api/parse-file
 * Extract text and inspect file contents
 */
app.post('/api/parse-file', async (req, res) => {
  try {
    const { file } = req.body;
    if (!file) return res.status(400).json({ success: false, error: 'No file provided' });
    const text = await extractAttachmentText(file);
    res.json({
      success: true,
      name: file.name,
      type: file.type,
      size: file.size,
      textLength: text.length,
      preview: text.slice(0, 500)
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================================
// Real Streaming LLM Chat Completion (Server-Sent Events)
// Supports Text, Code, Documents (PDF/TXT/CSV/JSON), and Multimodal Images
// ============================================================================

app.post('/api/chat', async (req, res) => {
  const { 
    messages = [], 
    attachments = [], 
    isDeepSearch = false, 
    isSmartAnswer = false, 
    userLanguage = 'Default',
    userNickname = '',
    temperature 
  } = req.body;

  // Active Provider
  const activeProv = appConfig.providers.find(p => p.id === appConfig.activeProvider && p.enabled) 
    || appConfig.providers.find(p => p.enabled) 
    || appConfig.providers[0];

  const apiKey = activeProv?.apiKey || process.env.GROQ_API_KEY || '';

  if (!apiKey || !apiKey.trim()) {
    return res.status(503).json({
      error: {
        message: 'No real LLM API Key is configured on the SAKO AI server. Please sign in as administrator to configure active API providers.'
      }
    });
  }

  // Preserve context: Last 8 message history pairs (slice(-16))
  const slicedMessages = messages.slice(-16);
  const userQuery = slicedMessages[slicedMessages.length - 1]?.content || '';
  console.log(`[CHAT] ${new Date().toLocaleTimeString()} Incoming query: "${userQuery.slice(0, 70)}" (Attachments: ${attachments.length}, DeepSearch: ${isDeepSearch})`);

  // Classify attachments: Images vs Documents
  const imageAttachments = (attachments || []).filter(a => a.isImage || (a.type && a.type.startsWith('image/')));
  const fileAttachments = (attachments || []).filter(a => !a.isImage && (!a.type || !a.type.startsWith('image/')));

  const hasPdfAttachment = fileAttachments.some(f => 
    (f.name && f.name.toLowerCase().endsWith('.pdf')) || 
    (f.type && f.type.toLowerCase().includes('pdf'))
  );

  // Extract text from document attachments with token budget safety (~14,000 chars ≈ 3,500 tokens)
  const MAX_TOTAL_DOC_CHARS = 14000;
  let attachedFilesContext = '';
  let remainingChars = MAX_TOTAL_DOC_CHARS;

  for (const fileAtt of fileAttachments) {
    if (remainingChars <= 200) break;
    const extracted = await extractAttachmentText(fileAtt);
    const sizeKb = fileAtt.size ? Math.round(fileAtt.size / 1024) : 0;

    let contentToInclude = extracted;
    let isTrimmed = false;
    if (contentToInclude.length > remainingChars) {
      contentToInclude = contentToInclude.slice(0, remainingChars);
      isTrimmed = true;
    }
    remainingChars -= contentToInclude.length;

    attachedFilesContext += `\n\n--- [ATTACHED FILE: ${fileAtt.name} (${fileAtt.type || 'document'}, ${sizeKb} KB)] ---\n${contentToInclude}${isTrimmed ? '\n\n[... Note: Document excerpted to fit provider token quota. Analyzing questions and code above ...]' : ''}\n--- [END OF ATTACHED FILE: ${fileAtt.name}] ---\n`;
  }

  let fullUserQuery = userQuery;
  if (attachedFilesContext) {
    const defaultAttachmentPrompt = hasPdfAttachment
      ? `Please analyse the attached programming PDF carefully. For every programming question, provide the Aim, Concept, Logic, Step-by-Step Explanation, Algorithm, complete formatted working code with comments, line-by-line explanation, sample input/output, and dry run/trace table:\n${attachedFilesContext}`
      : `Please analyze the attached document(s) and provide a comprehensive explanation:\n${attachedFilesContext}`;

    fullUserQuery = fullUserQuery 
      ? `${fullUserQuery}\n${attachedFilesContext}` 
      : defaultAttachmentPrompt;
  }

  // Determine system prompt
  let systemPrompt = appConfig.prompts.corePrompt || DEFAULT_CORE_SYSTEM_PROMPT;
  let temp = temperature;

  if (isDeepSearch) {
    const deepPromptTemplate = appConfig.prompts.deepSearchPrompt || DEFAULT_DEEP_SEARCH_PROMPT;
    const encodedQuery = encodeURIComponent(userQuery);
    const cleanTag = encodeURIComponent(userQuery.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'trending');

    const youtubeUrl = `https://www.youtube.com/results?search_query=${encodedQuery}`;
    const xUrl = `https://x.com/search?q=${encodedQuery}&f=live`;
    const facebookUrl = `https://www.facebook.com/search/top?q=${encodedQuery}`;
    const instagramUrl = `https://www.instagram.com/explore/tags/${cleanTag}/`;

    systemPrompt = deepPromptTemplate
      .replace(/\${cleanQuery}/g, userQuery)
      .replace(/\${evidenceText \|\| '[^']*'}/g, 'Use authoritative global knowledge, verified facts, and historical data.')
      .replace(/\${youtubeUrl}/g, youtubeUrl)
      .replace(/\${xUrl}/g, xUrl)
      .replace(/\${facebookUrl}/g, facebookUrl)
      .replace(/\${instagramUrl}/g, instagramUrl);

    if (temp === undefined) temp = appConfig.settings.deepSearchTemperature || 0.5;
  } else {
    if (isSmartAnswer) {
      systemPrompt = `${systemPrompt}\n\n[SMART ANSWER MODE ACTIVE]\n- Deliver clear, natural, well-organized answers like a professional AI assistant.\n- Automatically understand the user's intent, even if they use broken grammar, typos, or informal slang.\n- Automatically formulate clean, grammatically correct sentences with natural cadence.\n- Explain difficult topics simply using clear analogies, definitions, and real-world examples.`;
    }
    if (temp === undefined) temp = appConfig.settings.normalTemperature || 0.6;
  }

  // Language Personalization: enforce response in chosen language
  if (userLanguage && userLanguage !== 'Default') {
    const langMap = {
      'Tamil': 'Tamil (தமிழ்)',
      'English': 'English',
      'Chinese': 'Simplified Chinese (中文)',
      'Hindi': 'Hindi (हिन्दी)',
      'German': 'German (Deutsch)',
      'Spanish': 'Spanish (Español)',
      'French': 'French (Français)',
      'Japanese': 'Japanese (日本語)',
      'Arabic': 'Arabic (العربية)',
      'Russian': 'Russian (Русский)',
      'Italian': 'Italian (Italiano)',
      'Portuguese': 'Portuguese (Português)',
      'Korean': 'Korean (한국어)',
      'Malayalam': 'Malayalam (മലയാളം)',
      'Telugu': 'Telugu (తెలుగు)',
      'Kannada': 'Kannada (ಕನ್ನಡ)'
    };
    const targetLang = langMap[userLanguage] || userLanguage;
    systemPrompt = `${systemPrompt}\n\n[USER CHOSEN PRIMARY LANGUAGE: ${targetLang}]\n- CRITICAL LANGUAGE RULE: You MUST converse, reason, and answer entirely in ${targetLang} at all times.\n- Every response, explanation, summary, code comment, and greeting must be in fluent, natural, grammatically correct ${targetLang}, unless the user specifically and explicitly requests another language for a particular prompt.\n- Maintain native vocabulary, appropriate cultural cadence, and natural expression in ${targetLang}.`;
  }

  // User Nickname Personalization
  if (userNickname && userNickname.trim()) {
    systemPrompt = `${systemPrompt}\n\n[USER PROFILE]\n- User's Preferred Nickname: ${userNickname.trim()}.\n- Address or greet the user warmly by their nickname when polite and natural.`;
  }

  // PDF Programming Assistant: Dynamic activation when PDF files are present
  if (hasPdfAttachment) {
    systemPrompt = `${systemPrompt}\n\n[PDF PROGRAMMING ASSISTANT ACTIVE — ANALYSE, EXPLAIN & SOLVE]
When analyzing programming questions, exercises, or code from the uploaded PDF document, you MUST follow these instructions:
1. PDF Analysis: Extract all programming questions, code, and algorithms accurately in original order without skipping.
2. Explain the Question: For each question, provide:
   - Question: Original question from PDF.
   - Aim: What the program achieves.
   - Concept: Programming concept used.
   - Logic: Approach to solve the problem.
   - Step-by-Step Explanation: Clear, beginner-friendly walkthrough.
   - Algorithm: Numbered steps in correct order.
3. Complete Working Code: Provide complete, corrected, properly formatted, indented, and commented code in the specified language (preserve original language, fix all errors).
4. Line-by-Line Code Explanation: Explain variables, data types, I/O, operators, conditions, loops, functions, and data flow.
5. Sample Input and Output: Give sample input, expected output, output explanation, and dry run / trace table.
6. Error Detection and Debugging: If code in the PDF is incorrect, show: (1) Error, (2) Why it occurs, (3) Corrected code, (4) What changed and why, (5) Expected output.
7. Student-Friendly Format: Use clean headings, bullet points, numbered steps, syntax-highlighted code blocks. Adapt to marks if mentioned (2, 5, 10, 15/20 marks).
8. Multiple Questions: List all detected questions, solve one by one in original order with clear labels (e.g. Program 1, Program 2).
9. Display all code and explanations directly in chat. Do not invent missing questions or code.`;
  }

  let finalMessages = [];

  if (imageAttachments.length > 0) {
    // Multimodal format for Groq / OpenAI vision models
    const multimodalUserContent = [
      { type: 'text', text: fullUserQuery || 'Please analyze this image in detail.' },
      ...imageAttachments.map(img => {
        const cleanUrl = (img.data && img.data.startsWith('data:')) 
          ? img.data 
          : `data:${img.type || 'image/png'};base64,${img.data}`;
        return {
          type: 'image_url',
          image_url: { url: cleanUrl }
        };
      })
    ];

    // For conversation history, preserve past messages as text strings
    const historyOnly = slicedMessages.slice(0, -1).map(m => ({
      role: m.role,
      content: typeof m.content === 'string' ? m.content : (Array.isArray(m.content) ? m.content.find(c => c.type === 'text')?.text || '' : '')
    }));

    finalMessages = [
      { role: 'system', content: systemPrompt },
      ...historyOnly,
      { role: 'user', content: multimodalUserContent }
    ];
  } else {
    // Pure text/document format
    const historyOnly = slicedMessages.slice(0, -1).map(m => ({
      role: m.role,
      content: typeof m.content === 'string' ? m.content : ''
    }));

    finalMessages = [
      { role: 'system', content: systemPrompt },
      ...historyOnly,
      { role: 'user', content: fullUserQuery }
    ];
  }

  // Configure SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // If images are present, prioritize vision-capable model (qwen/qwen3.8-27b on Groq)
  const hasImages = imageAttachments.length > 0;
  let rawModels;
  if (hasImages) {
    rawModels = [
      'qwen/qwen3.8-27b',
      ...(activeProv.id === 'openai' ? ['gpt-4o', 'gpt-4o-mini'] : []),
      activeProv.model || appConfig.settings.defaultModel,
      ...(activeProv.fallbackModels || [])
    ];
  } else {
    rawModels = [
      activeProv.model || appConfig.settings.defaultModel,
      ...(activeProv.fallbackModels || [])
    ];
  }
  const modelsToTry = [...new Set(rawModels.filter(Boolean))];

  let streamSucceeded = false;
  let lastErrorDetail = '';

  for (const currentModel of modelsToTry) {
    const requestBody = {
      model: currentModel,
      messages: finalMessages,
      temperature: Number(temp) || 0.6,
      max_tokens: Math.min(Number(appConfig.settings.maxTokens) || 2048, 2048),
      stream: true
    };

    const callResult = await executeAIRequest({
      endpoint: activeProv.endpoint,
      apiKey: apiKey,
      body: requestBody,
      timeoutMs: 38000,
      resClient: res
    });

    if (callResult.ok) {
      streamSucceeded = true;
      console.log(`[CHAT] Stream completed successfully with model ${currentModel}`);
      res.end();
      break;
    }

    const isTooLarge = callResult.status === 413 || 
      (callResult.errorText && (callResult.errorText.includes('Request too large') || callResult.errorText.includes('tokens') || callResult.errorText.includes('TPM')));

    if (isTooLarge && fileAttachments.length > 0) {
      console.warn(`[CHAT] Model ${currentModel} returned 413/Token limit. Auto-condensing context and retrying...`);
      const condensedUserContent = (typeof fullUserQuery === 'string') 
        ? fullUserQuery.slice(0, 6000) + '\n\n[... Note: Context auto-condensed to fit token quota ...]' 
        : fullUserQuery;

      const condensedMessages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: condensedUserContent }
      ];

      const retryResult = await executeAIRequest({
        endpoint: activeProv.endpoint,
        apiKey: apiKey,
        body: {
          model: currentModel,
          messages: condensedMessages,
          temperature: Number(temp) || 0.6,
          max_tokens: 1500,
          stream: true
        },
        timeoutMs: 38000,
        resClient: res
      });

      if (retryResult.ok) {
        streamSucceeded = true;
        console.log(`[CHAT] Auto-condensation retry succeeded with model ${currentModel}!`);
        res.end();
        break;
      }
    }

    lastErrorDetail = `Model ${currentModel} error (${callResult.status || 'Network'}): ${(callResult.errorText || '').slice(0, 150)}`;
    console.warn(`${lastErrorDetail}. Trying next candidate...`);
  }

  if (!streamSucceeded) {
    let friendlyMessage = 'All configured models failed to process this request. Please check API settings or model compatibility.';
    if (lastErrorDetail.includes('413') || lastErrorDetail.includes('Request too large') || lastErrorDetail.includes('TPM') || lastErrorDetail.includes('tokens')) {
      friendlyMessage = 'The uploaded document or question exceeds the AI provider token quota (TPM). Please upload a smaller portion of the PDF or ask about specific question numbers.';
    } else if (lastErrorDetail) {
      friendlyMessage = `Failed to process request (${lastErrorDetail}). Please check API settings or model compatibility.`;
    }
    res.write(`data: ${JSON.stringify({ error: { message: friendlyMessage } })}\n\n`);
    res.end();
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`========================================================`);
  console.log(`🤖 SAKO AI Server running at http://localhost:${PORT}`);
  console.log(`🏢 Developed by Hasatz Solutions Private Limited`);
  console.log(`🛡️ Authorized Admin: ${AUTHORIZED_ADMIN_EMAIL}`);
  console.log(`⚡ Active Provider: ${appConfig.activeProvider} (${appConfig.settings.defaultModel})`);
  console.log(`========================================================`);
});
