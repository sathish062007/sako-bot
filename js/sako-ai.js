/**
 * SAKO AI Client Engine with Role-Based Admin Integration
 * Developed by Hasatz Solutions Private Limited
 * Founder: Sathishkumar.K | Co-Founder: Kowshika.S
 */

class SakoAIEngine {
  constructor() {
    this.storageKey = 'sako_ai_client_settings';
    this.tokenKey = 'sako_auth_token';
    this.settings = this.loadSettings();
  }

  loadSettings() {
    const defaultSettings = {
      model: 'llama-3.3-70b-versatile',
      normalTemp: 0.6,
      deepSearchTemp: 0.5,
      isDeepSearch: false,
    };

    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  }

  saveSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    localStorage.setItem(this.storageKey, JSON.stringify(this.settings));
  }

  getToken() {
    return localStorage.getItem(this.tokenKey) || '';
  }

  setToken(token) {
    if (token) {
      localStorage.setItem(this.tokenKey, token);
    } else {
      localStorage.removeItem(this.tokenKey);
    }
  }

  getAuthHeaders() {
    const token = this.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  /**
   * Check backend server and active model
   */
  async checkBackendStatus() {
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        return await res.json();
      }
      return { status: 'offline', hasApiKey: false };
    } catch (err) {
      return { status: 'offline', hasApiKey: false, error: err.message };
    }
  }

  /**
   * Sign In (Email/Password or Google credential)
   */
  async login({ email, password, googleCredential }) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, googleCredential })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Login failed');
    }

    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  /**
   * Get User Nickname & Language Preferences
   */
  async getUserPreferences() {
    try {
      const res = await fetch('/api/user/preferences', {
        headers: this.getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        return data.preferences;
      }
    } catch (e) {
      console.warn('Failed to load user preferences from server:', e);
    }
    return null;
  }

  /**
   * Create public share link for a conversation or selected messages
   */
  async createShareLink(chatId, title, messages, isPartial = false) {
    const res = await fetch('/api/chats/share', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders()
      },
      body: JSON.stringify({ chatId, title, messages, isPartial })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Failed to create share link');
    }
    return data;
  }

  /**
   * Fetch public shared conversation
   */
  async getSharedChat(shareId) {
    const res = await fetch(`/api/chats/share/${shareId}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Shared conversation not found or expired');
    }
    return data;
  }

  /**
   * Revoke a shared conversation link
   */
  async revokeShareLink(shareId) {
    const res = await fetch(`/api/chats/share/${shareId}/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders()
      }
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Failed to revoke share link');
    }
    return data;
  }

  /**
   * Fetch user pinned & archived chat metadata
   */
  async getChatMeta() {
    try {
      const res = await fetch('/api/user/chat-meta', {
        headers: this.getAuthHeaders()
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Failed to fetch chat meta from server:', e);
    }
    return { pinnedChatIds: [], archivedChatIds: [] };
  }

  /**
   * Save user pinned & archived chat metadata
   */
  async saveChatMeta(pinnedChatIds = [], archivedChatIds = []) {
    try {
      const res = await fetch('/api/user/chat-meta', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders()
        },
        body: JSON.stringify({ pinnedChatIds, archivedChatIds })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Failed to persist chat meta to server:', e);
    }
    return null;
  }

  /**
   * Save User Nickname & Language Preferences
   */
  async saveUserPreferences({ nickname, language }) {
    try {
      const res = await fetch('/api/user/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders()
        },
        body: JSON.stringify({ nickname, language })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Failed to save user preferences to server:', e);
    }
    return null;
  }

  /**
   * Get Current Authenticated User Status
   */
  async getCurrentUser() {
    const token = this.getToken();
    if (!token) return null;

    try {
      const res = await fetch('/api/auth/me', {
        headers: this.getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        return data.user;
      }
      return null;
    } catch {
      return null;
    }
  }

  logout() {
    this.setToken(null);
  }

  // ============================================================================
  // Admin-Only API Methods
  // ============================================================================

  async getAdminConfig() {
    const res = await fetch('/api/admin/config', {
      headers: this.getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Failed to fetch admin config');
    }
    return data.config;
  }

  async saveAdminConfig(config) {
    const res = await fetch('/api/admin/config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders()
      },
      body: JSON.stringify(config)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Failed to save admin configuration');
    }
    return data;
  }

  async testProvider(providerId, tempApiKey, model, endpoint) {
    const res = await fetch('/api/admin/test-provider', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders()
      },
      body: JSON.stringify({ providerId, tempApiKey, model, endpoint })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || `Ping failed with HTTP ${res.status}`);
    }
    return data;
  }

  async resetPrompts() {
    const res = await fetch('/api/admin/reset-prompts', {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Failed to reset prompts');
    }
    return data;
  }

  async getAuditLogs() {
    const res = await fetch('/api/admin/logs', {
      headers: this.getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Failed to fetch audit logs');
    }
    return data.logs || [];
  }

  // ============================================================================
  // Streaming Chat Completion
  // ============================================================================

  async streamChat(history, prompt, { attachments = [], isDeepSearch = false, isSmartAnswer = false, userLanguage = 'Default', userNickname = '', onChunk, onDone, onError }) {
    const isDeep = isDeepSearch || this.settings.isDeepSearch;

    const contextMessages = [
      ...history,
      { role: 'user', content: prompt }
    ];

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders()
        },
        body: JSON.stringify({
          messages: contextMessages,
          attachments: attachments,
          isDeepSearch: isDeep,
          isSmartAnswer: isSmartAnswer,
          userLanguage: userLanguage,
          userNickname: userNickname
        })
      });

      if (!response.ok) {
        let errMessage = `Error ${response.status}: ${response.statusText}`;
        try {
          const errData = await response.json();
          if (errData?.error?.message) {
            errMessage = errData.error.message;
          }
        } catch {
          // ignore
        }
        throw new Error(errMessage);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let fullContent = '';
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(':')) continue;
          if (trimmed === 'data: [DONE]') continue;

          if (trimmed.startsWith('data: ')) {
            const dataStr = trimmed.slice(6);
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.error) {
                throw new Error(typeof parsed.error === 'string' ? parsed.error : parsed.error.message);
              }
              const delta = parsed.choices?.[0]?.delta?.content || '';
              if (delta) {
                fullContent += delta;
                if (onChunk) onChunk(delta, fullContent);
              }
            } catch (jsonErr) {
              if (jsonErr.message.includes('API') || jsonErr.message.includes('failed')) {
                throw jsonErr;
              }
            }
          }
        }
      }

      if (onDone) onDone(fullContent);

    } catch (err) {
      console.error('SAKO AI Chat Stream Error:', err);
      if (onError) onError(err);
    }
  }
}

window.SakoAIEngine = SakoAIEngine;
