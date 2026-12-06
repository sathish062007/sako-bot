# 🤖 SAKO AI - Production AI Chatbot & Admin Control Panel

> **Developed by Hasatz Solutions Private Limited**  
> **Founder:** Sathishkumar.K | **Co-Founder:** Kowshika.S  
> **Authorized Administrator:** `sksathish2871@gmail.com`

![SAKO AI Logo](assets/logo.png)

A fast, intelligent, and production-ready conversational assistant with an official ChatGPT-style layout, emerald-and-cyan 3D mascot aesthetics, and a **Role-Based Admin Control & Edit Panel**.

---

## 🛡️ Admin-Only Control & Edit Panel

Access to system prompts, API credentials, and runtime parameters is secured by server-side verification:

* **Authorized Admin Email**: `sksathish2871@gmail.com`
* **Zero Client-Side Reliance**: Admin rights are verified on the backend for every protected route using HMAC-SHA256 signed tokens.
* **Ordinary Users**: Regular users (`user@example.com`, guest accounts) can chat normally, but cannot view admin controls or access `/api/admin/*` (any unauthorized call returns `403 Forbidden`).
* **API Key Masking**: Real API keys are protected on the backend. The dashboard only displays masked tokens (`••••••••••••3a9f`) and never sends keys to the client.

### Admin Panel Capabilities:
1. **API Provider Management**: Add, edit, enable/disable providers (Groq Cloud, OpenAI, Custom endpoints).
2. **Real-Time Connection Test**: Ping any provider endpoint directly with live latency reporting (e.g. `132ms`).
3. **Model & Fallback Routing**: Set default models and configure automatic fallbacks if the primary API fails.
4. **Live System Prompt Editor**: Edit both the **Core System Prompt** and the **Deep Research Engine Prompt** in real time, with a one-click factory reset option.
5. **Audit & Activity Logs**: Full chronological tracking of all administrative actions with timestamps and operator details.

---

## 🔑 Authentication Options

* **Continue with Google**: One-click Google Account sign-in.
* **Email & Password**: Secure sign-in for users and the administrator.
  * **Default Admin Credentials**:
    * **Email**: `sksathish2871@gmail.com`
    * **Default Password**: `SakoAdmin@2026`

---

## 🚀 Quickstart Guide

### 1. Run the Server
```bash
npm start
```
Server runs at `http://localhost:3000`.

### 2. Access the Admin Control Panel
1. Open `http://localhost:3000` in your browser.
2. In the sidebar, click **Sign In / Admin Login**.
3. Choose **Continue with Google** or click **Quick Admin (`sksathish2871@gmail.com`)**.
4. Once verified, the **🛡️ Admin Control Panel** button will appear in your sidebar profile card.
5. Enter your Groq API Key (`gsk_...`) in the **API Providers** tab, test the connection, and save!

---

## 📁 File Structure

```text
sako ai/
├── assets/
│   └── logo.png              # SAKO AI 3D mascot logo
├── css/
│   └── style.css             # ChatGPT layout + Admin Dashboard styles
├── js/
│   ├── app.js                # App UI, chat state & Admin Modal controller
│   └── sako-ai.js            # Core engine, token auth & admin API methods
├── server/
│   └── server.js             # Express SSE streaming server with RBAC & audit logging
├── data/
│   ├── sako-config.json      # Dynamic provider, model, prompt, and audit logs
│   └── admin-auth.json       # Salted hash credentials for admin account
├── index.html                # Main interface with Google Sign-In & Admin Modal
├── package.json              # Node dependencies
├── .env.example              # Environment variables template
└── README.md                 # Documentation
```
