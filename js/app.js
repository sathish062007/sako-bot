/**
 * SAKO AI - Main Application Controller with Admin Dashboard
 * Developed by Hasatz Solutions Private Limited
 * Founder: Sathishkumar.K | Co-Founder: Kowshika.S
 */

class SakoChatApp {
  constructor() {
    this.engine = new window.SakoAIEngine();
    this.conversations = this.loadConversations();
    this.currentChatId = null;
    this.currentUser = null;
    this.isGenerating = false;
    this.isDeepSearch = false;
    this.isSmartAnswer = false;
    this.currentAdminConfig = null;

    // Pin, Archive, and Sharing State
    this.MAX_PINNED = 5;
    this.pinnedChatIds = new Set(this.loadPinnedChatIds());
    this.archivedChatIds = new Set(this.loadArchivedChatIds());
    this.isArchivedExpanded = false;
    this.selectedMessageIndices = new Set();
    this.isMessageSelectionMode = false;
    this.activeMenuChatId = null;
    this.currentShareData = null;
    this.renamingChatId = null;
    this.searchQuery = '';

    // DOM Elements - Navigation & Sidebar
    this.sidebar = document.getElementById('sidebar');
    this.btnToggleSidebar = document.getElementById('btnToggleSidebar');
    this.btnSidebarClose = document.getElementById('btnSidebarClose');
    this.sidebarBackdrop = document.getElementById('sidebarBackdrop');
    this.btnNewChat = document.getElementById('btnNewChat');
    this.sidebarSearchInput = document.getElementById('sidebarSearchInput');
    this.historyList = document.getElementById('historyList');
    this.btnClearAllHistory = document.getElementById('btnClearAllHistory');
    this.sidebarProfileSection = document.getElementById('sidebarProfileSection');
    this.welcomeGreetingText = document.getElementById('welcomeGreetingText');

    // Pinned & Archived History Sections
    this.pinnedSection = document.getElementById('pinnedSection');
    this.pinnedCountBadge = document.getElementById('pinnedCountBadge');
    this.pinnedHistoryList = document.getElementById('pinnedHistoryList');
    this.recentSection = document.getElementById('recentSection');
    this.recentCountBadge = document.getElementById('recentCountBadge');
    this.archivedSection = document.getElementById('archivedSection');
    this.archivedCountBadge = document.getElementById('archivedCountBadge');
    this.btnToggleArchived = document.getElementById('btnToggleArchived');
    this.archivedArrow = document.getElementById('archivedArrow');
    this.archivedHistoryList = document.getElementById('archivedHistoryList');

    // Top Navbar Actions
    this.btnShareCurrentChat = document.getElementById('btnShareCurrentChat');
    this.btnActiveChatMenu = document.getElementById('btnActiveChatMenu');

    // Context Dropdown Menu Elements
    this.chatDropdownMenu = document.getElementById('chatDropdownMenu');
    this.menuActionNewChat = document.getElementById('menuActionNewChat');
    this.menuActionRename = document.getElementById('menuActionRename');
    this.menuActionPin = document.getElementById('menuActionPin');
    this.menuActionPinText = document.getElementById('menuActionPinText');
    this.menuActionShare = document.getElementById('menuActionShare');
    this.menuActionSelectMessages = document.getElementById('menuActionSelectMessages');
    this.menuActionCopy = document.getElementById('menuActionCopy');
    this.menuActionArchive = document.getElementById('menuActionArchive');
    this.menuActionArchiveText = document.getElementById('menuActionArchiveText');
    this.menuActionDelete = document.getElementById('menuActionDelete');

    // Share Modal Elements
    this.shareConversationModal = document.getElementById('shareConversationModal');
    this.btnCloseShareModal = document.getElementById('btnCloseShareModal');
    this.shareScopeEntireOption = document.getElementById('shareScopeEntireOption');
    this.shareScopeSelectedOption = document.getElementById('shareScopeSelectedOption');
    this.shareScopeEntireDesc = document.getElementById('shareScopeEntireDesc');
    this.shareScopeSelectedDesc = document.getElementById('shareScopeSelectedDesc');
    this.sharePreviewChatTitle = document.getElementById('sharePreviewChatTitle');
    this.sharePreviewMessageCount = document.getElementById('sharePreviewMessageCount');
    this.sharePreviewMessagesContainer = document.getElementById('sharePreviewMessagesContainer');
    this.shareLinkInitialGroup = document.getElementById('shareLinkInitialGroup');
    this.shareLinkActiveGroup = document.getElementById('shareLinkActiveGroup');
    this.btnGenerateShareLink = document.getElementById('btnGenerateShareLink');
    this.shareUrlDisplay = document.getElementById('shareUrlDisplay');
    this.btnCopyShareUrl = document.getElementById('btnCopyShareUrl');
    this.btnNativeShare = document.getElementById('btnNativeShare');
    this.btnOpenShareUrl = document.getElementById('btnOpenShareUrl');
    this.btnRevokeShareUrl = document.getElementById('btnRevokeShareUrl');

    // Rename Modal Elements
    this.renameChatModal = document.getElementById('renameChatModal');
    this.btnCloseRenameModal = document.getElementById('btnCloseRenameModal');
    this.btnCancelRename = document.getElementById('btnCancelRename');
    this.btnSaveRename = document.getElementById('btnSaveRename');
    this.renameChatInput = document.getElementById('renameChatInput');

    // Message Selection Bar Elements
    this.messageSelectionBar = document.getElementById('messageSelectionBar');
    this.selectionCountBadge = document.getElementById('selectionCountBadge');
    this.btnSelectAllMessages = document.getElementById('btnSelectAllMessages');
    this.btnCopySelectedMessages = document.getElementById('btnCopySelectedMessages');
    this.btnShareSelectedMessages = document.getElementById('btnShareSelectedMessages');
    this.btnCancelMessageSelection = document.getElementById('btnCancelMessageSelection');

    // Chat Area Elements
    this.welcomeHero = document.getElementById('welcomeHero');
    this.messagesWrapper = document.getElementById('messagesWrapper');
    this.chatMessagesContainer = document.getElementById('chatMessagesContainer');
    this.chatInput = document.getElementById('chatInput');
    this.btnSend = document.getElementById('btnSend');
    this.smartAnswerToggle = document.getElementById('smartAnswerToggle');
    this.deepSearchToggle = document.getElementById('deepSearchToggle');
    this.btnVoiceInput = document.getElementById('btnVoiceInput');
    this.activeModelLabel = document.getElementById('activeModelLabel');
    this.apiStatusPill = document.getElementById('apiStatusPill');
    this.apiStatusIndicator = document.getElementById('apiStatusIndicator');
    this.chatMainArea = document.querySelector('.chat-main-area');

    // File & Image Understanding Elements
    this.stagedAttachments = [];
    this.btnAttachFile = document.getElementById('btnAttachFile');
    this.btnAttachImageQuick = document.getElementById('btnAttachImageQuick');
    this.fileAttachmentInput = document.getElementById('fileAttachmentInput');
    this.attachmentPreviewTray = document.getElementById('attachmentPreviewTray');
    this.dragDropOverlay = document.getElementById('dragDropOverlay');
    this.imageLightboxModal = document.getElementById('imageLightboxModal');
    this.lightboxImage = document.getElementById('lightboxImage');
    this.lightboxCaption = document.getElementById('lightboxCaption');
    this.btnCloseLightbox = document.getElementById('btnCloseLightbox');

    // Login Modal Elements
    this.loginModal = document.getElementById('loginModal');
    this.btnCloseLoginModal = document.getElementById('btnCloseLoginModal');
    this.emailLoginForm = document.getElementById('emailLoginForm');
    this.loginEmail = document.getElementById('loginEmail');
    this.loginPassword = document.getElementById('loginPassword');
    this.btnSubmitLogin = document.getElementById('btnSubmitLogin');
    this.btnGoogleSignInAction = document.getElementById('btnGoogleSignInAction');

    // User Preferences (Nickname & Language)
    this.availableLanguages = [
      { id: 'Default', name: 'Default', native: 'Adaptive / English', flag: '🌐' },
      { id: 'Tamil', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
      { id: 'English', name: 'English', native: 'English (US/UK)', flag: '🇬🇧' },
      { id: 'Chinese', name: 'Chinese', native: '中文 (Mandarin)', flag: '🇨🇳' },
      { id: 'Hindi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
      { id: 'German', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
      { id: 'Spanish', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
      { id: 'French', name: 'French', native: 'Français', flag: '🇫🇷' },
      { id: 'Japanese', name: 'Japanese', native: '日本語', flag: '🇯🇵' },
      { id: 'Arabic', name: 'Arabic', native: 'العربية', flag: '🇸🇦' },
      { id: 'Russian', name: 'Russian', native: 'Русский', flag: '🇷🇺' },
      { id: 'Italian', name: 'Italian', native: 'Italiano', flag: '🇮🇹' },
      { id: 'Portuguese', name: 'Portuguese', native: 'Português', flag: '🇵🇹' },
      { id: 'Korean', name: 'Korean', native: '한국어', flag: '🇰🇷' },
      { id: 'Malayalam', name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳' },
      { id: 'Telugu', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
      { id: 'Kannada', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳' }
    ];
    this.userPreferences = this.loadUserPreferences();
    this.pendingSelectedLanguage = this.userPreferences.language || 'Default';

    // User Preferences Modal Elements
    this.userPreferencesModal = document.getElementById('userPreferencesModal');
    this.btnClosePreferencesModal = document.getElementById('btnClosePreferencesModal');
    this.userNicknameInput = document.getElementById('userNicknameInput');
    this.languageGridContainer = document.getElementById('languageGridContainer');
    this.btnSavePreferences = document.getElementById('btnSavePreferences');
    this.btnNavLanguage = document.getElementById('btnNavLanguage');
    this.navLanguageFlag = document.getElementById('navLanguageFlag');
    this.navLanguageLabel = document.getElementById('navLanguageLabel');

    // Admin Dashboard Modal Elements
    this.adminDashboardModal = document.getElementById('adminDashboardModal');
    this.btnCloseAdminModal = document.getElementById('btnCloseAdminModal');
    this.btnCancelAdminChanges = document.getElementById('btnCancelAdminChanges');
    this.btnSaveAdminChanges = document.getElementById('btnSaveAdminChanges');
    this.btnResetPrompts = document.getElementById('btnResetPrompts');
    this.adminSaveStatusText = document.getElementById('adminSaveStatusText');
    this.providerCardsContainer = document.getElementById('providerCardsContainer');
    this.auditLogsTableBody = document.getElementById('auditLogsTableBody');
    this.toastContainer = document.getElementById('toastContainer');

    // PWA App Install & Offline Elements
    this.deferredInstallPrompt = null;
    this.btnInstallApp = document.getElementById('btnInstallApp');
    this.pwaOfflineBanner = document.getElementById('pwaOfflineBanner');
    this.iosInstallModal = document.getElementById('iosInstallModal');
    this.btnCloseIosInstall = document.getElementById('btnCloseIosInstall');

    this.init();
  }

  async init() {
    this.setupMarked();
    this.renderLanguageGrid();
    this.updateLanguageUI();
    this.updateGreetingUI();
    this.bindEvents();
    this.initPWA();
    this.bindMobileSwipeGestures();
    this.renderHistory();

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'new-chat') {
      this.createNewChat();
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (this.conversations.length > 0) {
      this.switchChat(this.conversations[0].id);
    } else {
      this.createNewChat();
    }

    // Check auth status & backend health
    await this.checkAuthStatus();
    await this.refreshBackendStatus();
    await this.syncChatMetaWithServer();
  }

  setupMarked() {
    if (window.marked) {
      marked.setOptions({
        gfm: true,
        breaks: true,
        tables: true,
        highlight: function(code, lang) {
          if (window.hljs && lang && hljs.getLanguage(lang)) {
            try {
              return hljs.highlight(code, { language: lang }).value;
            } catch (e) {
              console.error(e);
            }
          }
          return code;
        }
      });
    }
  }

  showToast(message, type = 'success', customTitle = null) {
    if (!this.toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast cute-toast ${type}`;

    const isSuccess = type === 'success';
    const title = customTitle || (isSuccess ? 'All set!' : 'Heads up');
    const iconSvg = isSuccess
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

    toast.innerHTML = `
      <span class="cute-toast-badge ${type}">${iconSvg}</span>
      <div class="cute-toast-content">
        <span class="cute-toast-title">${title}</span>
        <span class="cute-toast-msg">${message}</span>
      </div>
      <button type="button" class="cute-toast-close" aria-label="Dismiss">&times;</button>
      <div class="cute-toast-progress ${type}"></div>
    `;

    const dismiss = () => {
      toast.classList.add('closing');
      setTimeout(() => toast.remove(), 220);
    };

    toast.querySelector('.cute-toast-close')?.addEventListener('click', dismiss);
    this.toastContainer.appendChild(toast);

    setTimeout(dismiss, 3600);
  }

  showConfirmDialog({ title = 'Are you sure?', message = 'This action cannot be undone.', confirmText = 'Delete', isDanger = true } = {}) {
    return new Promise((resolve) => {
      const modal = document.getElementById('sakoConfirmModal');
      const titleEl = document.getElementById('confirmModalTitle');
      const descEl = document.getElementById('confirmModalDesc');
      const iconWrap = document.getElementById('confirmModalIconWrap');
      const btnCancel = document.getElementById('btnConfirmCancel');
      const btnProceed = document.getElementById('btnConfirmProceed');

      if (!modal || !btnCancel || !btnProceed) {
        resolve(window.confirm(message));
        return;
      }

      if (titleEl) titleEl.textContent = title;
      if (descEl) descEl.textContent = message;
      btnProceed.textContent = confirmText;

      if (iconWrap) {
        iconWrap.className = `cute-confirm-icon-wrap ${isDanger ? 'danger' : 'lime'}`;
        iconWrap.innerHTML = isDanger
          ? `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`
          : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"></path></svg>`;
      }

      btnProceed.className = isDanger ? 'btn-primary cute-confirm-danger-btn' : 'btn-primary';
      modal.style.display = 'flex';

      const cleanup = (result) => {
        modal.style.display = 'none';
        btnCancel.removeEventListener('click', onCancel);
        btnProceed.removeEventListener('click', onProceed);
        modal.removeEventListener('click', onBackdrop);
        resolve(result);
      };

      const onCancel = () => cleanup(false);
      const onProceed = () => cleanup(true);
      const onBackdrop = (e) => {
        if (e.target === modal) cleanup(false);
      };

      btnCancel.addEventListener('click', onCancel);
      btnProceed.addEventListener('click', onProceed);
      modal.addEventListener('click', onBackdrop);
    });
  }

  loadUserPreferences() {
    try {
      const saved = localStorage.getItem('sako_user_preferences');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { nickname: '', language: 'Default' };
  }

  saveUserPreferences(nickname, language, syncServer = true) {
    this.userPreferences = {
      nickname: (nickname || '').trim(),
      language: language || 'Default'
    };
    try {
      localStorage.setItem('sako_user_preferences', JSON.stringify(this.userPreferences));
    } catch (e) {}

    this.updateLanguageUI();
    this.renderProfileSection();

    if (syncServer) {
      this.engine.saveUserPreferences(this.userPreferences).catch(() => {});
    }
  }

  renderLanguageGrid() {
    if (!this.languageGridContainer) return;
    this.languageGridContainer.innerHTML = '';
    const currentLang = this.pendingSelectedLanguage || this.userPreferences.language || 'Default';

    this.availableLanguages.forEach(lang => {
      const card = document.createElement('div');
      card.className = `language-card ${lang.id === currentLang ? 'active' : ''}`;
      card.setAttribute('data-lang', lang.id);
      card.innerHTML = `
        <span class="language-card-flag">${lang.flag}</span>
        <div class="language-card-info">
          <span class="language-card-name">${lang.name}</span>
          <span class="language-card-native">${lang.native}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        document.querySelectorAll('.language-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.pendingSelectedLanguage = lang.id;
      });
      this.languageGridContainer.appendChild(card);
    });
  }

  updateLanguageUI() {
    const currentLang = this.userPreferences.language || 'Default';
    const langObj = this.availableLanguages.find(l => l.id === currentLang) || { name: currentLang, flag: '🌐' };
    if (this.navLanguageFlag) this.navLanguageFlag.textContent = langObj.flag;
    if (this.navLanguageLabel) this.navLanguageLabel.textContent = langObj.name;
    if (this.btnNavLanguage) this.btnNavLanguage.title = `Current Chat Language: ${langObj.name} (${langObj.native || langObj.name}). Click to change.`;
  }

  openPreferencesModal() {
    this.pendingSelectedLanguage = this.userPreferences.language || 'Default';
    if (this.userNicknameInput) {
      this.userNicknameInput.value = this.userPreferences.nickname || (this.currentUser?.name && !this.currentUser.name.includes('@') ? this.currentUser.name : '');
    }
    this.renderLanguageGrid();
    this.userPreferencesModal?.classList.add('open');
    setTimeout(() => this.userNicknameInput?.focus(), 150);
  }

  closePreferencesModal() {
    this.userPreferencesModal?.classList.remove('open');
  }

  async handleSavePreferences() {
    const nickname = (this.userNicknameInput?.value || '').trim();
    const language = this.pendingSelectedLanguage || this.userPreferences.language || 'Default';

    this.saveUserPreferences(nickname, language, true);
    this.closePreferencesModal();

    const langObj = this.availableLanguages.find(l => l.id === language) || { name: language, flag: '🌐' };
    const greetingName = nickname ? `, ${nickname}` : '';
    this.showToast(`Preferences saved! SAKO AI is set to ${langObj.name} ${langObj.flag}${greetingName}.`);
  }

  async checkAuthStatus() {
    this.currentUser = await this.engine.getCurrentUser();
    try {
      const serverPrefs = await this.engine.getUserPreferences();
      if (serverPrefs && (serverPrefs.nickname || serverPrefs.language)) {
        this.userPreferences = {
          nickname: serverPrefs.nickname || this.userPreferences.nickname,
          language: serverPrefs.language || this.userPreferences.language
        };
        this.saveUserPreferences(this.userPreferences.nickname, this.userPreferences.language, false);
      }
    } catch (e) {}
    this.renderProfileSection();
    this.updateLanguageUI();
  }

  updateGreetingUI() {
    if (!this.welcomeGreetingText) return;
    const nickname = (this.userPreferences?.nickname || '').trim();
    const userName = (this.currentUser?.name && !this.currentUser.name.includes('@')) ? this.currentUser.name : '';
    const displayName = nickname || userName;
    this.welcomeGreetingText.textContent = displayName ? `Hello ${displayName}!` : 'Hello there!';
  }

  renderProfileSection() {
    const nickname = this.userPreferences.nickname;

    this.updateGreetingUI();

    const gearSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`;

    if (!this.currentUser) {
      this.sidebarProfileSection.innerHTML = `
        <button class="btn-auth-action" id="btnOpenLoginModal">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
            <polyline points="10 17 15 12 10 7"></polyline>
            <line x1="15" y1="12" x2="3" y2="12"></line>
          </svg>
          <span>Sign in</span>
        </button>
      `;
      document.getElementById('btnOpenLoginModal')?.addEventListener('click', () => this.openLoginModal());
      return;
    }

    const { email, name, role, isAdmin } = this.currentUser;
    const displayName = nickname || name || email;
    const initial = displayName[0].toUpperCase();

    // STRICT ISOLATION: Admin button ONLY renders if backend confirms isAdmin === true
    let adminButtonHtml = '';
    if (isAdmin) {
      adminButtonHtml = `
        <button class="btn-admin-dashboard" id="btnOpenAdminDashboard">
          <span class="settings-lime-circle">${gearSvg}</span>
          <span>Admin Settings</span>
        </button>
      `;
    }

    this.sidebarProfileSection.innerHTML = `
      <div class="profile-card">
        <div class="profile-avatar">${initial}</div>
        <div class="profile-details">
          <span class="profile-name">${displayName}</span>
          <span class="profile-email-sub">${email}</span>
        </div>
      </div>
      ${adminButtonHtml}
      <button class="btn-auth-action btn-signout-subtle" id="btnSignOut">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
        <span>Sign out</span>
      </button>
    `;

    if (isAdmin) {
      document.getElementById('btnOpenAdminDashboard')?.addEventListener('click', () => this.openAdminDashboard());
    }

    document.getElementById('btnSignOut')?.addEventListener('click', () => {
      this.engine.logout();
      this.currentUser = null;
      this.renderProfileSection();
      this.showToast('Signed out.');
      this.refreshBackendStatus();
    });
  }

  async refreshBackendStatus() {
    try {
      const status = await this.engine.checkBackendStatus();
      if (status.status === 'online') {
        if (this.apiStatusPill && this.apiStatusIndicator) {
          if (status.hasApiKey) {
            this.apiStatusPill.className = 'api-status-pill connected';
            this.apiStatusIndicator.textContent = 'Connected';
          } else {
            this.apiStatusPill.className = 'api-status-pill';
            this.apiStatusIndicator.textContent = 'Setup required';
          }
        }
        if (status.model) {
          this.engine.settings.model = status.model;
        }
      } else if (this.apiStatusPill && this.apiStatusIndicator) {
        this.apiStatusPill.className = 'api-status-pill';
        this.apiStatusIndicator.textContent = 'Offline';
      }
      this.updateModelLabel();
    } catch {
      if (this.apiStatusPill && this.apiStatusIndicator) {
        this.apiStatusPill.className = 'api-status-pill';
        this.apiStatusIndicator.textContent = 'Checking...';
      }
    }
  }

  bindEvents() {
    // Sidebar toggle for desktop & mobile
    const toggleSidebar = () => {
      const isMobile = window.innerWidth <= 768;
      if (isMobile) {
        this.sidebar.classList.remove('closed');
        const isOpen = this.sidebar.classList.toggle('open');
        this.sidebarBackdrop?.classList.toggle('active', isOpen);
      } else {
        this.sidebar.classList.remove('open');
        this.sidebarBackdrop?.classList.remove('active');
        this.sidebar.classList.toggle('closed');
      }
    };

    const closeSidebar = () => {
      const isMobile = window.innerWidth <= 768;
      if (isMobile) {
        this.sidebar.classList.remove('open');
        this.sidebarBackdrop?.classList.remove('active');
      } else {
        this.sidebar.classList.add('closed');
      }
    };

    this.btnToggleSidebar?.addEventListener('click', toggleSidebar);
    this.btnSidebarClose?.addEventListener('click', closeSidebar);
    this.sidebarBackdrop?.addEventListener('click', () => {
      this.sidebar.classList.remove('open');
      this.sidebarBackdrop?.classList.remove('active');
    });

    // Clean up sidebar classes across viewport changes
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        this.sidebar.classList.remove('open');
        this.sidebarBackdrop?.classList.remove('active');
      } else {
        this.sidebar.classList.remove('closed');
      }
    });

    // Close mobile sidebar on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && window.innerWidth <= 768 && this.sidebar.classList.contains('open')) {
        this.sidebar.classList.remove('open');
        this.sidebarBackdrop?.classList.remove('active');
      }
    });

    // Mobile Virtual Keyboard Handling
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => {
        this.scrollToBottom();
      });
    }

    this.btnNewChat?.addEventListener('click', () => this.createNewChat());

    this.sidebarSearchInput?.addEventListener('input', (e) => {
      this.searchQuery = (e.target.value || '').trim().toLowerCase();
      this.renderHistory();
    });

    this.btnClearAllHistory.addEventListener('click', async () => {
      const ok = await this.showConfirmDialog({
        title: 'Delete all conversations?',
        message: 'This will clear your entire chat history from this device.',
        confirmText: 'Delete all',
        isDanger: true
      });
      if (ok) {
        this.conversations = [];
        this.pinnedChatIds.clear();
        this.archivedChatIds.clear();
        this.savePinnedAndArchivedChatIds();
        this.saveConversations();
        this.createNewChat();
        this.showToast('All conversations cleared.', 'success', 'Fresh start!');
      }
    });

    // Input Handlers
    this.chatInput.addEventListener('input', () => {
      this.handleInputResize();
      this.updateSendButtonState();
    });

    this.chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    this.btnSend.addEventListener('click', () => this.sendMessage());

    // Smart Answer Toggle
    this.smartAnswerToggle?.addEventListener('click', () => {
      this.isSmartAnswer = !this.isSmartAnswer;
      this.smartAnswerToggle?.classList.toggle('active', this.isSmartAnswer);
      this.updateModelLabel();
    });

    // Deep Search Toggle
    this.deepSearchToggle?.addEventListener('click', () => {
      this.isDeepSearch = !this.isDeepSearch;
      this.deepSearchToggle?.classList.toggle('active', this.isDeepSearch);
      this.updateModelLabel();
    });

    // Suggestion Cards
    document.querySelectorAll('.suggestion-card').forEach(card => {
      card.addEventListener('click', () => {
        const prompt = card.getAttribute('data-prompt');
        const isDeep = card.getAttribute('data-deep') === 'true';
        if (isDeep) {
          this.isDeepSearch = true;
          this.deepSearchToggle?.classList.add('active');
          this.updateModelLabel();
        }
        this.chatInput.value = prompt;
        this.sendMessage();
      });
    });

    // Login Modal Events
    this.btnCloseLoginModal.addEventListener('click', () => this.closeLoginModal());
    this.btnSubmitLogin.addEventListener('click', () => this.handleEmailLogin());
    document.getElementById('btnSkipLogin')?.addEventListener('click', () => this.closeLoginModal());
    document.getElementById('tabLoginGuest')?.addEventListener('click', () => {
      this.closeLoginModal();
      this.openPreferencesModal();
    });
    document.getElementById('btnTogglePasswordVis')?.addEventListener('click', () => {
      if (!this.loginPassword) return;
      const isPass = this.loginPassword.type === 'password';
      this.loginPassword.type = isPass ? 'text' : 'password';
    });
    this.loginModal?.addEventListener('click', (e) => {
      if (e.target === this.loginModal) this.closeLoginModal();
    });

    this.btnGoogleSignInAction.addEventListener('click', () => {
      this.handleGoogleSignInDemo();
    });

    // User Preferences Events (Nickname & Language)
    this.btnNavLanguage?.addEventListener('click', () => this.openPreferencesModal());
    this.btnClosePreferencesModal?.addEventListener('click', () => this.closePreferencesModal());
    this.btnSavePreferences?.addEventListener('click', () => this.handleSavePreferences());
    this.userPreferencesModal?.addEventListener('click', (e) => {
      if (e.target === this.userPreferencesModal) this.closePreferencesModal();
    });

    // Admin Dashboard Events
    this.btnCloseAdminModal.addEventListener('click', () => this.closeAdminDashboard());
    this.btnCancelAdminChanges.addEventListener('click', () => this.closeAdminDashboard());
    this.btnSaveAdminChanges.addEventListener('click', () => this.saveAdminDashboardChanges());
    this.btnResetPrompts.addEventListener('click', () => this.resetAdminPrompts());

    // Admin Navigation Tabs
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.admin-tab-pane').forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const tabId = btn.getAttribute('data-tab');
        document.getElementById(tabId)?.classList.add('active');
      });
    });

    // Temperature Sliders
    document.getElementById('adminNormalTemp')?.addEventListener('input', (e) => {
      document.getElementById('adminNormalTempLabel').textContent = e.target.value;
    });

    document.getElementById('adminDeepTemp')?.addEventListener('input', (e) => {
      document.getElementById('adminDeepTempLabel').textContent = e.target.value;
    });

    // Add New Provider Button
    document.getElementById('btnAddNewProvider')?.addEventListener('click', () => {
      this.promptAddNewProvider();
    });

    // Voice Input (Web Speech API)
    this.setupSpeechRecognition();

    // File & Image Understanding Events
    this.bindAttachmentEvents();

    // Conversation Management & Sharing Events
    this.bindChatFeatureEvents();
  }

  handleInputResize() {
    if (!this.chatInput) return;
    this.chatInput.style.height = 'auto';
    const targetHeight = Math.min(Math.max(this.chatInput.scrollHeight, 28), 130);
    this.chatInput.style.height = `${targetHeight}px`;
  }

  updateSendButtonState() {
    const hasText = this.chatInput.value.trim().length > 0;
    const hasAttachments = this.stagedAttachments && this.stagedAttachments.length > 0;
    this.btnSend.classList.toggle('active', (hasText || hasAttachments) && !this.isGenerating);
  }

  updateModelLabel() {
    if (!this.activeModelLabel) return;
    if (this.isDeepSearch) {
      this.activeModelLabel.textContent = 'SAKO Deep Research';
    } else if (this.isSmartAnswer) {
      this.activeModelLabel.textContent = 'SAKO AI • Smart Answer';
    } else {
      const model = this.engine.settings.model || 'openai/gpt-oss-120b';
      const shortName = model.includes('120b') ? 'SAKO AI 120B' : (model.includes('70b') ? 'SAKO AI 70B' : (model.includes('8b') ? 'SAKO Fast 8B' : 'SAKO AI'));
      this.activeModelLabel.textContent = shortName;
    }
  }

  setupSpeechRecognition() {
    if (!this.btnVoiceInput) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.btnVoiceInput.style.display = 'none';
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    let isRecording = false;

    this.btnVoiceInput.addEventListener('click', () => {
      if (isRecording) {
        recognition.stop();
        return;
      }
      try {
        recognition.start();
        isRecording = true;
        this.btnVoiceInput.style.color = '#00c982';
      } catch (err) {
        console.error('Speech recognition error:', err);
      }
    });

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      this.chatInput.value = (this.chatInput.value + ' ' + transcript).trim();
      this.handleInputResize();
      this.updateSendButtonState();
    };

    recognition.onend = () => {
      isRecording = false;
      this.btnVoiceInput.style.color = '';
    };

    recognition.onerror = () => {
      isRecording = false;
      this.btnVoiceInput.style.color = '';
    };
  }

  // ============================================================================
  // Login & Authentication Controller
  // ============================================================================

  openLoginModal() {
    this.loginModal.classList.add('open');
  }

  closeLoginModal() {
    this.loginModal.classList.remove('open');
  }

  async handleEmailLogin() {
    const email = this.loginEmail.value.trim();
    const password = this.loginPassword.value;

    if (!email) {
      this.showToast('Please enter your email address.', 'error');
      return;
    }

    try {
      this.btnSubmitLogin.disabled = true;
      this.btnSubmitLogin.textContent = 'Verifying...';

      const res = await this.engine.login({ email, password });
      this.currentUser = res.user;
      this.renderProfileSection();
      this.closeLoginModal();
      this.showToast(`Welcome, ${res.user.name}! ${res.user.isAdmin ? '(Admin Verified)' : ''}`);
      await this.refreshBackendStatus();
      // Prompt user with nickname & language setup page right after login
      setTimeout(() => this.openPreferencesModal(), 350);
    } catch (err) {
      this.showToast(err.message, 'error');
    } finally {
      this.btnSubmitLogin.disabled = false;
      this.btnSubmitLogin.innerHTML = `
        <span>Sign in</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      `;
    }
  }

  async handleGoogleSignInDemo() {
    // Allows Google Sign In flow
    const emailPrompt = prompt('Sign in with Google Account:\nEnter your email address:');
    if (!emailPrompt) return;

    const cleanEmail = emailPrompt.trim();
    let adminPassword = '';
    if (cleanEmail.toLowerCase() === 'sksathish2871@gmail.com') {
      adminPassword = prompt('Administrator verification required.\nEnter admin password for sksathish2871@gmail.com:') || '';
      if (!adminPassword) {
        this.showToast('Administrator password is required.', 'error');
        return;
      }
    }

    try {
      const res = await this.engine.login({
        email: cleanEmail,
        ...(adminPassword ? { password: adminPassword } : { googleCredential: 'mock_verified_google_credential_token' })
      });
      this.currentUser = res.user;
      this.renderProfileSection();
      this.closeLoginModal();
      this.showToast(`Welcome, ${res.user.name}! ${res.user.isAdmin ? '(Admin Verified)' : ''}`);
      await this.refreshBackendStatus();
      // Prompt user with nickname & language setup page right after login
      setTimeout(() => this.openPreferencesModal(), 350);
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  // ============================================================================
  // Admin Dashboard Controller
  // ============================================================================

  async openAdminDashboard() {
    if (!this.currentUser || !this.currentUser.isAdmin) {
      this.showToast('Access denied: Administrator privileges required.', 'error');
      return;
    }

    try {
      this.adminSaveStatusText.textContent = 'Loading configuration...';
      const config = await this.engine.getAdminConfig();
      this.currentAdminConfig = config;
      this.populateAdminDashboard(config);
      this.adminDashboardModal.classList.add('open');
      this.adminSaveStatusText.textContent = '';
      await this.loadAuditLogs();
    } catch (err) {
      this.showToast(`Admin access error: ${err.message}`, 'error');
    }
  }

  closeAdminDashboard() {
    this.adminDashboardModal.classList.remove('open');
  }

  populateAdminDashboard(config) {
    // Model & Runtime tab
    document.getElementById('adminDefaultModel').value = config.settings.defaultModel || 'llama-3.3-70b-versatile';
    document.getElementById('adminMaxTokens').value = config.settings.maxTokens || 3000;
    document.getElementById('adminNormalTemp').value = config.settings.normalTemperature || 0.6;
    document.getElementById('adminNormalTempLabel').textContent = config.settings.normalTemperature || 0.6;
    document.getElementById('adminDeepTemp').value = config.settings.deepSearchTemperature || 0.5;
    document.getElementById('adminDeepTempLabel').textContent = config.settings.deepSearchTemperature || 0.5;
    document.getElementById('adminContextPairs').value = config.settings.contextPairs || 8;

    // Prompt Editor tab
    document.getElementById('adminCorePrompt').value = config.prompts.corePrompt || '';
    document.getElementById('adminDeepPrompt').value = config.prompts.deepSearchPrompt || '';

    // Provider Cards
    this.renderProviderCards(config);
  }

  renderProviderCards(config) {
    this.providerCardsContainer.innerHTML = '';

    config.providers.forEach(prov => {
      const isCurrentActive = prov.id === config.activeProvider;
      const card = document.createElement('div');
      card.className = `provider-card ${isCurrentActive ? 'active-provider' : ''}`;
      card.id = `provider_card_${prov.id}`;

      card.innerHTML = `
        <div class="provider-card-header">
          <div class="provider-title-group">
            <span class="provider-title">${prov.name}</span>
            ${isCurrentActive ? '<span class="active-pill">PRIMARY ACTIVE</span>' : ''}
          </div>
          <label style="display: flex; align-items: center; gap: 6px; font-size: 0.8rem; cursor: pointer; color: var(--text-secondary);">
            <input type="checkbox" class="provider-enabled-toggle" data-id="${prov.id}" ${prov.enabled ? 'checked' : ''}>
            <span>Enabled</span>
          </label>
        </div>

        <div class="provider-controls-grid">
          <div class="form-group">
            <label class="form-label">API Endpoint URL</label>
            <input type="text" class="form-input prov-endpoint" data-id="${prov.id}" value="${prov.endpoint || ''}">
          </div>

          <div class="form-group">
            <label class="form-label">Primary Model Name</label>
            <input type="text" class="form-input prov-model" data-id="${prov.id}" value="${prov.model || ''}">
          </div>
        </div>

        <div class="provider-controls-grid">
          <div class="form-group">
            <label class="form-label">
              <span>API Key</span>
              <small style="color: var(--text-green); font-weight: 600;">Protected on Backend</small>
            </label>
            <input 
              type="text" 
              class="form-input prov-key" 
              data-id="${prov.id}" 
              value="${prov.apiKey || ''}" 
              placeholder="Paste new key to replace...">
          </div>

          <div class="form-group">
            <label class="form-label">Fallback Models (comma-separated)</label>
            <input 
              type="text" 
              class="form-input prov-fallbacks" 
              data-id="${prov.id}" 
              value="${(prov.fallbackModels || []).join(', ')}">
          </div>
        </div>

        <div class="provider-actions-row">
          <div style="display: flex; gap: 8px; align-items: center;">
            <button class="btn-test-connection" data-id="${prov.id}">
              <span>⚡</span>
              <span>Test Connection</span>
            </button>
            <span class="ping-result" id="ping_result_${prov.id}"></span>
          </div>

          <div style="display: flex; gap: 8px; align-items: center;">
            ${!isCurrentActive ? `
              <button class="btn-secondary btn-set-active-provider" data-id="${prov.id}" style="font-size: 0.78rem; padding: 5px 10px;">
                Set as Active
              </button>
              <button class="btn-secondary text-danger btn-delete-provider" data-id="${prov.id}" style="font-size: 0.78rem; padding: 5px 10px; color: #ef4444; border-color: rgba(239, 68, 68, 0.3);">
                Delete
              </button>
            ` : ''}
          </div>
        </div>
      `;

      // Bind Test Connection
      card.querySelector('.btn-test-connection').addEventListener('click', () => {
        this.runProviderTest(prov.id);
      });

      // Bind Set Active Provider
      card.querySelector('.btn-set-active-provider')?.addEventListener('click', () => {
        config.activeProvider = prov.id;
        this.renderProviderCards(config);
      });

      // Bind Delete Provider
      card.querySelector('.btn-delete-provider')?.addEventListener('click', async () => {
        const ok = await this.showConfirmDialog({
          title: 'Remove AI provider?',
          message: `Remove "${prov.name}" from the provider list? Click "Save changes" afterward to persist.`,
          confirmText: 'Remove',
          isDanger: true
        });
        if (ok) {
          config.providers = config.providers.filter(p => p.id !== prov.id);
          this.renderProviderCards(config);
          this.showToast(`Provider "${prov.name}" removed.`);
        }
      });

      this.providerCardsContainer.appendChild(card);
    });
  }

  promptAddNewProvider() {
    const id = prompt('Enter a unique provider ID (e.g. anthropic, mistral):');
    if (!id) return;
    const name = prompt('Enter a display name for this provider:', 'New AI Provider');
    if (!name) return;
    const endpoint = prompt('Enter the OpenAI-compatible endpoint URL:', 'https://api.example.com/v1/chat/completions');

    this.currentAdminConfig.providers.push({
      id: id.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      name: name,
      endpoint: endpoint || '',
      apiKey: '',
      model: 'default',
      fallbackModels: [],
      enabled: true
    });

    this.renderProviderCards(this.currentAdminConfig);
    this.showToast(`Provider "${name}" added to list. Click Save to persist.`);
  }

  async runProviderTest(providerId) {
    const card = document.getElementById(`provider_card_${providerId}`);
    const pingBadge = document.getElementById(`ping_result_${providerId}`);
    const keyInput = card.querySelector('.prov-key').value.trim();
    const modelInput = card.querySelector('.prov-model').value.trim();
    const endpointInput = card.querySelector('.prov-endpoint').value.trim();

    pingBadge.className = 'ping-result';
    pingBadge.style.display = 'inline-block';
    pingBadge.textContent = 'Pinging...';

    try {
      const result = await this.engine.testProvider(providerId, keyInput, modelInput, endpointInput);
      pingBadge.className = 'ping-result success';
      pingBadge.textContent = `✓ OK (${result.latencyMs}ms)`;
      this.showToast(`Connection to ${providerId} successful! (${result.latencyMs}ms)`);
    } catch (err) {
      pingBadge.className = 'ping-result error';
      pingBadge.textContent = '✕ Error';
      this.showToast(`Ping failed: ${err.message}`, 'error');
    }
  }

  async saveAdminDashboardChanges() {
    if (!this.currentAdminConfig) return;

    try {
      this.adminSaveStatusText.textContent = 'Saving changes to backend...';

      // Collect Provider Data
      const updatedProviders = this.currentAdminConfig.providers.map(prov => {
        const card = document.getElementById(`provider_card_${prov.id}`);
        if (!card) return prov;

        const enabled = card.querySelector('.provider-enabled-toggle').checked;
        const endpoint = card.querySelector('.prov-endpoint').value.trim();
        const model = card.querySelector('.prov-model').value.trim();
        const apiKey = card.querySelector('.prov-key').value.trim();
        const fallbacksRaw = card.querySelector('.prov-fallbacks').value;
        const fallbackModels = fallbacksRaw.split(',').map(s => s.trim()).filter(Boolean);

        return {
          ...prov,
          enabled,
          endpoint,
          model,
          apiKey,
          fallbackModels
        };
      });

      // Collect Model & Runtime Settings
      const updatedSettings = {
        defaultModel: document.getElementById('adminDefaultModel').value.trim(),
        maxTokens: parseInt(document.getElementById('adminMaxTokens').value, 10) || 3000,
        normalTemperature: parseFloat(document.getElementById('adminNormalTemp').value) || 0.6,
        deepSearchTemperature: parseFloat(document.getElementById('adminDeepTemp').value) || 0.5,
        contextPairs: parseInt(document.getElementById('adminContextPairs').value, 10) || 8,
      };

      // Collect Prompts
      const updatedPrompts = {
        corePrompt: document.getElementById('adminCorePrompt').value,
        deepSearchPrompt: document.getElementById('adminDeepPrompt').value
      };

      const payload = {
        activeProvider: this.currentAdminConfig.activeProvider,
        providers: updatedProviders,
        settings: updatedSettings,
        prompts: updatedPrompts
      };

      await this.engine.saveAdminConfig(payload);
      this.adminSaveStatusText.textContent = '✓ Saved successfully!';
      this.showToast('Admin configuration saved and verified by backend.');
      await this.refreshBackendStatus();
      await this.loadAuditLogs();

      setTimeout(() => {
        this.closeAdminDashboard();
        this.adminSaveStatusText.textContent = '';
      }, 1000);

    } catch (err) {
      this.adminSaveStatusText.textContent = `Error: ${err.message}`;
      this.showToast(`Save failed: ${err.message}`, 'error');
    }
  }

  async resetAdminPrompts() {
    const ok = await this.showConfirmDialog({
      title: 'Reset system prompts?',
      message: 'This restores the core and Deep Research prompts back to factory defaults.',
      confirmText: 'Reset defaults',
      isDanger: true
    });
    if (!ok) return;
    try {
      const res = await this.engine.resetPrompts();
      document.getElementById('adminCorePrompt').value = res.prompts.corePrompt;
      document.getElementById('adminDeepPrompt').value = res.prompts.deepSearchPrompt;
      this.showToast('Prompts reset to factory defaults.');
    } catch (err) {
      this.showToast(`Reset error: ${err.message}`, 'error');
    }
  }

  async loadAuditLogs() {
    try {
      const logs = await this.engine.getAuditLogs();
      this.auditLogsTableBody.innerHTML = '';
      if (!logs || logs.length === 0) {
        this.auditLogsTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No activity recorded yet.</td></tr>';
        return;
      }

      logs.forEach(item => {
        const tr = document.createElement('tr');
        const timeFormatted = new Date(item.timestamp).toLocaleString();
        tr.innerHTML = `
          <td style="color: var(--text-muted); font-size: 0.78rem;">${timeFormatted}</td>
          <td><strong style="color: var(--text-primary); font-size: 0.8rem;">${item.admin}</strong></td>
          <td><span class="audit-action-tag">${item.action}</span></td>
          <td style="color: var(--text-secondary); font-size: 0.8rem;">${item.details}</td>
        `;
        this.auditLogsTableBody.appendChild(tr);
      });
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    }
  }

  // ============================================================================
  // Conversation & Messaging Controller
  // ============================================================================

  loadPinnedChatIds() {
    try {
      const saved = localStorage.getItem('sako_pinned_chats');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  loadArchivedChatIds() {
    try {
      const saved = localStorage.getItem('sako_archived_chats');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  savePinnedAndArchivedChatIds() {
    try {
      localStorage.setItem('sako_pinned_chats', JSON.stringify(Array.from(this.pinnedChatIds)));
      localStorage.setItem('sako_archived_chats', JSON.stringify(Array.from(this.archivedChatIds)));
    } catch (e) {}

    this.engine.saveChatMeta(Array.from(this.pinnedChatIds), Array.from(this.archivedChatIds)).catch(() => {});
  }

  async syncChatMetaWithServer() {
    try {
      const meta = await this.engine.getChatMeta();
      if (meta) {
        let changed = false;
        if (Array.isArray(meta.pinnedChatIds)) {
          meta.pinnedChatIds.forEach(id => {
            if (!this.pinnedChatIds.has(id)) {
              this.pinnedChatIds.add(id);
              changed = true;
            }
          });
        }
        if (Array.isArray(meta.archivedChatIds)) {
          meta.archivedChatIds.forEach(id => {
            if (!this.archivedChatIds.has(id)) {
              this.archivedChatIds.add(id);
              changed = true;
            }
          });
        }
        if (changed) {
          localStorage.setItem('sako_pinned_chats', JSON.stringify(Array.from(this.pinnedChatIds)));
          localStorage.setItem('sako_archived_chats', JSON.stringify(Array.from(this.archivedChatIds)));
          this.renderHistory();
        }
      }
    } catch (e) {
      console.warn('Failed to sync chat metadata from server:', e);
    }
  }

  loadConversations() {
    try {
      const saved = localStorage.getItem('sako_conversations');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  saveConversations() {
    localStorage.setItem('sako_conversations', JSON.stringify(this.conversations));
    this.renderHistory();
  }

  getCurrentChat() {
    return this.conversations.find(c => c.id === this.currentChatId);
  }

  createNewChat() {
    if (this.isMessageSelectionMode) {
      this.cancelMessageSelectionMode();
    }
    const newChat = {
      id: 'chat_' + Date.now(),
      title: 'New Chat',
      createdAt: new Date().toISOString(),
      messages: []
    };
    this.conversations.unshift(newChat);
    this.saveConversations();
    this.switchChat(newChat.id);
  }

  switchChat(chatId) {
    if (this.isMessageSelectionMode) {
      this.cancelMessageSelectionMode();
    }
    this.currentChatId = chatId;
    const chat = this.getCurrentChat();
    if (!chat) return;

    this.renderHistory();
    this.renderMessages(chat.messages);

    if (window.innerWidth <= 768) {
      this.sidebar.classList.remove('open');
      this.sidebarBackdrop?.classList.remove('active');
    }
  }

  deleteChat(chatId, e) {
    if (e) e.stopPropagation();
    this.conversations = this.conversations.filter(c => c.id !== chatId);
    this.pinnedChatIds.delete(chatId);
    this.archivedChatIds.delete(chatId);
    this.savePinnedAndArchivedChatIds();
    this.saveConversations();

    if (this.currentChatId === chatId) {
      if (this.conversations.length > 0) {
        this.switchChat(this.conversations[0].id);
      } else {
        this.createNewChat();
      }
    }
    this.showToast('Conversation deleted.');
  }

  togglePinChat(chatId) {
    if (this.pinnedChatIds.has(chatId)) {
      this.pinnedChatIds.delete(chatId);
      this.showToast('Chat unpinned.');
    } else {
      if (this.pinnedChatIds.size >= this.MAX_PINNED) {
        this.showToast(`Maximum ${this.MAX_PINNED} pinned chats allowed. Please unpin another chat first.`, 'error');
        return false;
      }
      this.pinnedChatIds.add(chatId);
      this.archivedChatIds.delete(chatId);
      this.showToast('Chat pinned to top 📌');
    }
    this.savePinnedAndArchivedChatIds();
    this.renderHistory();
    return true;
  }

  toggleArchiveChat(chatId) {
    if (this.archivedChatIds.has(chatId)) {
      this.archivedChatIds.delete(chatId);
      this.showToast('Chat unarchived 📦');
    } else {
      this.archivedChatIds.add(chatId);
      this.pinnedChatIds.delete(chatId);
      this.showToast('Chat moved to archived 📦');

      // If active chat was archived, switch to an active recent chat if available
      if (this.currentChatId === chatId) {
        const nextChat = this.conversations.find(c => !this.archivedChatIds.has(c.id));
        if (nextChat) {
          this.switchChat(nextChat.id);
        }
      }
    }
    this.savePinnedAndArchivedChatIds();
    this.renderHistory();
  }

  renderHistory() {
    if (!this.historyList) return;

    const query = (this.searchQuery || '').trim().toLowerCase();
    const pinned = [];
    const recent = [];
    const archived = [];

    this.conversations.forEach(chat => {
      if (query) {
        const titleMatch = (chat.title || '').toLowerCase().includes(query);
        const msgMatch = (chat.messages || []).some(m => (m.content || '').toLowerCase().includes(query));
        if (!titleMatch && !msgMatch) return;
      }
      if (this.archivedChatIds.has(chat.id)) {
        archived.push(chat);
      } else if (this.pinnedChatIds.has(chat.id)) {
        pinned.push(chat);
      } else {
        recent.push(chat);
      }
    });

    const createItemNode = (chat, isPinned = false) => {
      const item = document.createElement('div');
      item.className = `history-item ${chat.id === this.currentChatId ? 'active' : ''} ${isPinned ? 'pinned' : ''}`;
      item.setAttribute('data-chat-id', chat.id);

      const leftDiv = document.createElement('div');
      leftDiv.className = 'history-item-left';

      const iconBadge = document.createElement('span');
      iconBadge.className = `history-lime-icon ${isPinned ? 'is-pinned' : ''}`;
      iconBadge.title = isPinned ? 'Pinned conversation' : 'Conversation';
      iconBadge.innerHTML = isPinned
        ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></svg>`
        : `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`;
      leftDiv.appendChild(iconBadge);

      const titleSpan = document.createElement('span');
      titleSpan.className = 'history-item-title';
      titleSpan.textContent = chat.title || 'Conversation';
      titleSpan.title = chat.title || 'Conversation';
      leftDiv.appendChild(titleSpan);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'history-item-actions';

      const menuBtn = document.createElement('button');
      menuBtn.className = 'history-menu-btn';
      menuBtn.setAttribute('type', 'button');
      menuBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="12" r="2"></circle><circle cx="19" cy="12" r="2"></circle></svg>`;
      menuBtn.title = 'Chat options';
      menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openDropdownMenu(chat.id, menuBtn, e);
      });

      actionsDiv.appendChild(menuBtn);
      item.appendChild(leftDiv);
      item.appendChild(actionsDiv);

      item.addEventListener('click', () => {
        this.switchChat(chat.id);
      });

      return item;
    };

    // 1. Pinned Section
    if (this.pinnedSection && this.pinnedHistoryList) {
      this.pinnedHistoryList.innerHTML = '';
      if (pinned.length > 0) {
        this.pinnedSection.style.display = 'block';
        if (this.pinnedCountBadge) this.pinnedCountBadge.textContent = pinned.length;
        pinned.forEach(chat => {
          this.pinnedHistoryList.appendChild(createItemNode(chat, true));
        });
      } else {
        this.pinnedSection.style.display = 'none';
      }
    }

    // 2. Recent Section
    this.historyList.innerHTML = '';
    if (this.recentCountBadge) {
      this.recentCountBadge.textContent = recent.length;
    }
    recent.forEach(chat => {
      this.historyList.appendChild(createItemNode(chat, false));
    });

    // 3. Archived Section
    if (this.archivedSection && this.archivedHistoryList) {
      this.archivedHistoryList.innerHTML = '';
      if (archived.length > 0) {
        this.archivedSection.style.display = 'block';
        if (this.archivedCountBadge) this.archivedCountBadge.textContent = archived.length;
        archived.forEach(chat => {
          this.archivedHistoryList.appendChild(createItemNode(chat, false));
        });
      } else {
        this.archivedSection.style.display = 'none';
      }
    }

    this.updateTopNavButtons();
  }

  updateTopNavButtons() {
    const chat = this.getCurrentChat();
    const hasMessages = chat && chat.messages && chat.messages.length > 0;

    if (this.btnShareCurrentChat) {
      this.btnShareCurrentChat.style.display = hasMessages ? 'inline-flex' : 'none';
    }
    if (this.btnActiveChatMenu) {
      this.btnActiveChatMenu.style.display = chat ? 'inline-flex' : 'none';
    }
  }

  openDropdownMenu(chatId, triggerElement, event) {
    if (!this.chatDropdownMenu) return;

    this.activeMenuChatId = chatId;
    const isPinned = this.pinnedChatIds.has(chatId);
    const isArchived = this.archivedChatIds.has(chatId);

    if (this.menuActionPinText) {
      this.menuActionPinText.textContent = isPinned ? 'Unpin Chat' : 'Pin Chat';
    }
    if (this.menuActionArchiveText) {
      this.menuActionArchiveText.textContent = isArchived ? 'Unarchive Chat' : 'Archive Chat';
    }

    const rect = triggerElement.getBoundingClientRect();
    const menuWidth = 195;
    const menuHeight = 280;

    let left = rect.right - menuWidth;
    let top = rect.bottom + 4;

    if (left < 10) left = 10;
    if (left + menuWidth > window.innerWidth - 10) {
      left = window.innerWidth - menuWidth - 10;
    }
    if (top + menuHeight > window.innerHeight - 10) {
      top = rect.top - menuHeight - 4;
    }

    this.chatDropdownMenu.style.left = `${left}px`;
    this.chatDropdownMenu.style.top = `${top}px`;
    this.chatDropdownMenu.style.display = 'flex';
  }

  closeDropdownMenu() {
    if (this.chatDropdownMenu) {
      this.chatDropdownMenu.style.display = 'none';
    }
    this.activeMenuChatId = null;
  }

  openRenameModal(chatId) {
    const chat = this.conversations.find(c => c.id === chatId);
    if (!chat) return;
    this.renamingChatId = chatId;
    if (this.renameChatInput) {
      this.renameChatInput.value = chat.title || '';
    }
    if (this.renameChatModal) {
      this.renameChatModal.style.display = 'flex';
      setTimeout(() => this.renameChatInput?.focus(), 50);
    }
  }

  closeRenameModal() {
    if (this.renameChatModal) {
      this.renameChatModal.style.display = 'none';
    }
    this.renamingChatId = null;
  }

  saveRename() {
    if (!this.renamingChatId) return;
    const chat = this.conversations.find(c => c.id === this.renamingChatId);
    if (!chat) return;

    const newTitle = (this.renameChatInput?.value || '').trim();
    if (newTitle) {
      chat.title = newTitle;
      this.saveConversations();
      this.showToast('Conversation renamed.');
    }
    this.closeRenameModal();
  }

  copyEntireConversation(chatId) {
    const chat = this.conversations.find(c => c.id === chatId);
    if (!chat || !chat.messages || chat.messages.length === 0) {
      this.showToast('Conversation has no messages to copy.', 'error');
      return;
    }

    let text = `# ${chat.title || 'Conversation'}\n\n`;
    chat.messages.forEach(msg => {
      const roleName = msg.role === 'user' ? 'User' : 'SAKO AI';
      text += `**${roleName}**:\n${msg.content}\n\n---\n\n`;
    });

    navigator.clipboard.writeText(text.trim()).then(() => {
      this.showToast('Conversation copied to clipboard. 📋');
    }).catch(() => {
      this.showToast('Failed to copy to clipboard.', 'error');
    });
  }

  startMessageSelectionMode() {
    const chat = this.getCurrentChat();
    if (!chat || !chat.messages || chat.messages.length === 0) {
      this.showToast('No messages to select in this conversation.', 'error');
      return;
    }

    this.isMessageSelectionMode = true;
    this.selectedMessageIndices.clear();
    this.chatMessagesContainer?.classList.add('selection-mode-active');

    if (this.messageSelectionBar) {
      this.messageSelectionBar.style.display = 'flex';
    }
    this.updateSelectionBar();
  }

  cancelMessageSelectionMode() {
    this.isMessageSelectionMode = false;
    this.selectedMessageIndices.clear();
    this.chatMessagesContainer?.classList.remove('selection-mode-active');

    if (this.messageSelectionBar) {
      this.messageSelectionBar.style.display = 'none';
    }

    this.messagesWrapper?.querySelectorAll('.message-row').forEach(row => {
      row.classList.remove('selected-message-row');
    });
  }

  toggleMessageSelection(index, rowElement) {
    if (this.selectedMessageIndices.has(index)) {
      this.selectedMessageIndices.delete(index);
      rowElement.classList.remove('selected-message-row');
    } else {
      this.selectedMessageIndices.add(index);
      rowElement.classList.add('selected-message-row');
    }
    this.updateSelectionBar();
  }

  selectAllMessages() {
    const chat = this.getCurrentChat();
    if (!chat || !chat.messages) return;

    const rows = Array.from(this.messagesWrapper.querySelectorAll('.message-row'));
    const allSelected = this.selectedMessageIndices.size === chat.messages.length && chat.messages.length > 0;

    if (allSelected) {
      this.selectedMessageIndices.clear();
      rows.forEach(r => r.classList.remove('selected-message-row'));
    } else {
      chat.messages.forEach((_, idx) => this.selectedMessageIndices.add(idx));
      rows.forEach(r => r.classList.add('selected-message-row'));
    }
    this.updateSelectionBar();
  }

  updateSelectionBar() {
    const count = this.selectedMessageIndices.size;
    if (this.selectionCountBadge) {
      this.selectionCountBadge.textContent = count;
    }
    const label = document.getElementById('selectionCountLabel');
    if (label) {
      label.textContent = count === 1 ? 'message selected' : 'messages selected';
    }

    if (this.btnSelectAllMessages) {
      const chat = this.getCurrentChat();
      const isAll = chat && count === chat.messages.length && count > 0;
      this.btnSelectAllMessages.textContent = isAll ? 'Deselect All' : 'Select All';
    }
  }

  copySelectedMessages() {
    const chat = this.getCurrentChat();
    if (!chat || this.selectedMessageIndices.size === 0) {
      this.showToast('Please select at least one message.', 'error');
      return;
    }

    const sortedIndices = Array.from(this.selectedMessageIndices).sort((a, b) => a - b);
    let text = '';
    sortedIndices.forEach(idx => {
      const msg = chat.messages[idx];
      if (msg) {
        const roleName = msg.role === 'user' ? 'User' : 'SAKO AI';
        text += `**${roleName}**:\n${msg.content}\n\n`;
      }
    });

    navigator.clipboard.writeText(text.trim()).then(() => {
      this.showToast(`${sortedIndices.length} message${sortedIndices.length > 1 ? 's' : ''} copied to clipboard. 📋`);
    }).catch(() => {
      this.showToast('Failed to copy to clipboard.', 'error');
    });
  }

  shareSelectedMessages() {
    if (this.selectedMessageIndices.size === 0) {
      this.showToast('Please select at least one message to share.', 'error');
      return;
    }
    this.openShareModal(this.currentChatId, 'selected');
  }

  openShareModal(chatId, defaultScope = 'entire') {
    const chat = this.conversations.find(c => c.id === chatId);
    if (!chat || !chat.messages || chat.messages.length === 0) {
      this.showToast('Cannot share an empty conversation.', 'error');
      return;
    }

    this.currentShareData = {
      chatId: chat.id,
      title: chat.title || 'Conversation',
      allMessages: chat.messages,
      selectedIndices: new Set(this.selectedMessageIndices),
      scope: defaultScope,
      shareId: chat.shareId || null,
      shareUrl: chat.shareUrl || null
    };

    if (this.sharePreviewChatTitle) {
      this.sharePreviewChatTitle.textContent = chat.title || 'Conversation';
    }

    const totalCount = chat.messages.length;
    const selectedCount = this.selectedMessageIndices.size;
    if (this.shareScopeEntireDesc) {
      this.shareScopeEntireDesc.textContent = `All messages in this chat (${totalCount})`;
    }
    if (this.shareScopeSelectedDesc) {
      this.shareScopeSelectedDesc.textContent = `Only selected items (${selectedCount})`;
    }

    if (selectedCount === 0) {
      this.currentShareData.scope = 'entire';
      if (this.shareScopeSelectedOption) {
        this.shareScopeSelectedOption.style.opacity = '0.5';
        this.shareScopeSelectedOption.style.pointerEvents = 'none';
      }
    } else {
      if (this.shareScopeSelectedOption) {
        this.shareScopeSelectedOption.style.opacity = '1';
        this.shareScopeSelectedOption.style.pointerEvents = 'auto';
      }
    }

    this.setShareScope(this.currentShareData.scope);
    this.updateShareModalActiveLinkState();

    if (this.shareConversationModal) {
      this.shareConversationModal.style.display = 'flex';
    }
  }

  setShareScope(scope) {
    if (!this.currentShareData) return;
    this.currentShareData.scope = scope;

    const radioEntire = this.shareScopeEntireOption?.querySelector('input[type="radio"]');
    const radioSelected = this.shareScopeSelectedOption?.querySelector('input[type="radio"]');

    if (scope === 'entire') {
      if (radioEntire) radioEntire.checked = true;
      this.shareScopeEntireOption?.classList.add('active');
      this.shareScopeSelectedOption?.classList.remove('active');
    } else {
      if (radioSelected) radioSelected.checked = true;
      this.shareScopeSelectedOption?.classList.add('active');
      this.shareScopeEntireOption?.classList.remove('active');
    }

    this.renderSharePreviewMessages();
  }

  renderSharePreviewMessages() {
    if (!this.currentShareData || !this.sharePreviewMessagesContainer) return;
    this.sharePreviewMessagesContainer.innerHTML = '';

    const { allMessages, selectedIndices, scope } = this.currentShareData;
    let msgsToPreview = [];

    if (scope === 'selected' && selectedIndices && selectedIndices.size > 0) {
      const sorted = Array.from(selectedIndices).sort((a, b) => a - b);
      msgsToPreview = sorted.map(i => allMessages[i]).filter(Boolean);
    } else {
      msgsToPreview = allMessages;
    }

    if (this.sharePreviewMessageCount) {
      this.sharePreviewMessageCount.textContent = `${msgsToPreview.length} message${msgsToPreview.length === 1 ? '' : 's'}`;
    }

    msgsToPreview.forEach(msg => {
      const bubble = document.createElement('div');
      bubble.className = `preview-bubble ${msg.role === 'user' ? 'user' : 'assistant'}`;
      let text = (msg.content || '').substring(0, 160);
      if (msg.content && msg.content.length > 160) text += '...';
      bubble.textContent = text || (msg.attachments?.length ? `[Attachment: ${msg.attachments[0].name}]` : '');
      this.sharePreviewMessagesContainer.appendChild(bubble);
    });
  }

  updateShareModalActiveLinkState() {
    if (!this.currentShareData) return;
    const { shareUrl } = this.currentShareData;

    if (shareUrl) {
      if (this.shareLinkInitialGroup) this.shareLinkInitialGroup.style.display = 'none';
      if (this.shareLinkActiveGroup) this.shareLinkActiveGroup.style.display = 'block';
      if (this.shareUrlDisplay) this.shareUrlDisplay.value = shareUrl;
      if (this.btnOpenShareUrl) this.btnOpenShareUrl.href = shareUrl;
    } else {
      if (this.shareLinkInitialGroup) this.shareLinkInitialGroup.style.display = 'block';
      if (this.shareLinkActiveGroup) this.shareLinkActiveGroup.style.display = 'none';
      if (this.shareUrlDisplay) this.shareUrlDisplay.value = '';
    }
  }

  async generateShareLink() {
    if (!this.currentShareData) return;

    const { chatId, title, allMessages, selectedIndices, scope } = this.currentShareData;
    let messagesToSend = [];
    const isPartial = scope === 'selected';

    if (isPartial) {
      const sorted = Array.from(selectedIndices).sort((a, b) => a - b);
      messagesToSend = sorted.map(i => allMessages[i]).filter(Boolean);
    } else {
      messagesToSend = allMessages;
    }

    if (messagesToSend.length === 0) {
      this.showToast('No messages selected to share.', 'error');
      return;
    }

    try {
      if (this.btnGenerateShareLink) {
        this.btnGenerateShareLink.disabled = true;
        this.btnGenerateShareLink.textContent = 'Generating...';
      }

      const res = await this.engine.createShareLink(chatId, title, messagesToSend, isPartial);
      if (res && res.shareId) {
        const fullShareUrl = window.location.origin + res.shareUrl;
        this.currentShareData.shareId = res.shareId;
        this.currentShareData.shareUrl = fullShareUrl;

        const chat = this.conversations.find(c => c.id === chatId);
        if (chat && !isPartial) {
          chat.shareId = res.shareId;
          chat.shareUrl = fullShareUrl;
          this.saveConversations();
        }

        this.updateShareModalActiveLinkState();
        this.showToast('Share link created successfully! 🎉');
      }
    } catch (err) {
      this.showToast(`Failed to generate link: ${err.message}`, 'error');
    } finally {
      if (this.btnGenerateShareLink) {
        this.btnGenerateShareLink.disabled = false;
        this.btnGenerateShareLink.textContent = 'Generate Public Link';
      }
    }
  }

  async revokeShareLink() {
    if (!this.currentShareData || !this.currentShareData.shareId) return;

    if (!confirm('Are you sure you want to revoke this public link? Anyone with the link will no longer be able to view this conversation.')) {
      return;
    }

    try {
      await this.engine.revokeShareLink(this.currentShareData.shareId);

      const chat = this.conversations.find(c => c.id === this.currentShareData.chatId);
      if (chat) {
        delete chat.shareId;
        delete chat.shareUrl;
        this.saveConversations();
      }

      this.currentShareData.shareId = null;
      this.currentShareData.shareUrl = null;
      this.updateShareModalActiveLinkState();
      this.showToast('Share link has been revoked.');
    } catch (err) {
      this.showToast(`Failed to revoke link: ${err.message}`, 'error');
    }
  }

  copyShareUrl() {
    const url = this.shareUrlDisplay?.value;
    if (!url) return;

    navigator.clipboard.writeText(url).then(() => {
      this.showToast('Share link copied to clipboard! 📋');
    }).catch(() => {
      this.showToast('Failed to copy to clipboard.', 'error');
    });
  }

  nativeShare() {
    const url = this.shareUrlDisplay?.value;
    const title = this.currentShareData?.title || 'Shared SAKO AI Conversation';
    if (!url) return;

    if (navigator.share) {
      navigator.share({
        title: title,
        text: `Check out this conversation on SAKO AI:`,
        url: url
      }).catch(err => {
        if (err.name !== 'AbortError') {
          this.copyShareUrl();
        }
      });
    } else {
      this.copyShareUrl();
    }
  }

  closeShareModal() {
    if (this.shareConversationModal) {
      this.shareConversationModal.style.display = 'none';
    }
    this.currentShareData = null;
  }

  bindChatFeatureEvents() {
    // Archived accordion toggle
    this.btnToggleArchived?.addEventListener('click', () => {
      this.isArchivedExpanded = !this.isArchivedExpanded;
      if (this.archivedHistoryList) {
        this.archivedHistoryList.style.display = this.isArchivedExpanded ? 'block' : 'none';
      }
      if (this.archivedArrow) {
        this.archivedArrow.style.transform = this.isArchivedExpanded ? 'rotate(90deg)' : 'none';
      }
    });

    // Top navbar buttons
    this.btnShareCurrentChat?.addEventListener('click', () => {
      if (this.currentChatId) {
        this.openShareModal(this.currentChatId);
      }
    });

    this.btnActiveChatMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.currentChatId) {
        this.openDropdownMenu(this.currentChatId, this.btnActiveChatMenu, e);
      }
    });

    // Click outside dropdown or Escape to close modals
    document.addEventListener('click', (e) => {
      if (this.chatDropdownMenu && this.chatDropdownMenu.style.display === 'flex') {
        if (!this.chatDropdownMenu.contains(e.target) && !e.target.closest('.history-menu-btn') && !e.target.closest('#btnActiveChatMenu')) {
          this.closeDropdownMenu();
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.chatDropdownMenu?.style.display === 'flex') {
          this.closeDropdownMenu();
        }
        if (this.shareConversationModal?.style.display === 'flex') {
          this.closeShareModal();
        }
        if (this.renameChatModal?.style.display === 'flex') {
          this.closeRenameModal();
        }
        if (this.isMessageSelectionMode) {
          this.cancelMessageSelectionMode();
        }
      }
    });

    // Dropdown Actions
    this.menuActionNewChat?.addEventListener('click', () => {
      this.closeDropdownMenu();
      this.createNewChat();
    });

    this.menuActionRename?.addEventListener('click', () => {
      const targetId = this.activeMenuChatId || this.currentChatId;
      this.closeDropdownMenu();
      this.openRenameModal(targetId);
    });

    this.menuActionPin?.addEventListener('click', () => {
      const targetId = this.activeMenuChatId || this.currentChatId;
      this.closeDropdownMenu();
      this.togglePinChat(targetId);
    });

    this.menuActionShare?.addEventListener('click', () => {
      const targetId = this.activeMenuChatId || this.currentChatId;
      this.closeDropdownMenu();
      this.openShareModal(targetId);
    });

    this.menuActionSelectMessages?.addEventListener('click', () => {
      const targetId = this.activeMenuChatId || this.currentChatId;
      this.closeDropdownMenu();
      if (this.currentChatId !== targetId) {
        this.switchChat(targetId);
      }
      this.startMessageSelectionMode();
    });

    this.menuActionCopy?.addEventListener('click', () => {
      const targetId = this.activeMenuChatId || this.currentChatId;
      this.closeDropdownMenu();
      this.copyEntireConversation(targetId);
    });

    this.menuActionArchive?.addEventListener('click', () => {
      const targetId = this.activeMenuChatId || this.currentChatId;
      this.closeDropdownMenu();
      this.toggleArchiveChat(targetId);
    });

    this.menuActionDelete?.addEventListener('click', async () => {
      const targetId = this.activeMenuChatId || this.currentChatId;
      this.closeDropdownMenu();
      const ok = await this.showConfirmDialog({
        title: 'Delete this chat?',
        message: 'This conversation will be permanently deleted.',
        confirmText: 'Delete chat',
        isDanger: true
      });
      if (ok) {
        this.deleteChat(targetId);
      }
    });

    // Rename Modal Actions
    this.btnCloseRenameModal?.addEventListener('click', () => this.closeRenameModal());
    this.btnCancelRename?.addEventListener('click', () => this.closeRenameModal());
    this.btnSaveRename?.addEventListener('click', () => this.saveRename());
    this.renameChatInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.saveRename();
    });
    this.renameChatModal?.addEventListener('click', (e) => {
      if (e.target === this.renameChatModal) this.closeRenameModal();
    });

    // Share Modal Actions
    this.btnCloseShareModal?.addEventListener('click', () => this.closeShareModal());
    this.shareConversationModal?.addEventListener('click', (e) => {
      if (e.target === this.shareConversationModal) this.closeShareModal();
    });
    this.shareScopeEntireOption?.addEventListener('click', () => this.setShareScope('entire'));
    this.shareScopeSelectedOption?.addEventListener('click', () => this.setShareScope('selected'));
    this.btnGenerateShareLink?.addEventListener('click', () => this.generateShareLink());
    this.btnCopyShareUrl?.addEventListener('click', () => this.copyShareUrl());
    this.btnNativeShare?.addEventListener('click', () => this.nativeShare());
    this.btnRevokeShareUrl?.addEventListener('click', () => this.revokeShareLink());

    // Message Selection Bar Actions
    this.btnSelectAllMessages?.addEventListener('click', () => this.selectAllMessages());
    this.btnCopySelectedMessages?.addEventListener('click', () => this.copySelectedMessages());
    this.btnShareSelectedMessages?.addEventListener('click', () => this.shareSelectedMessages());
    this.btnCancelMessageSelection?.addEventListener('click', () => this.cancelMessageSelectionMode());
  }

  renderMessages(messages) {
    if (!messages || messages.length === 0) {
      this.welcomeHero.style.display = 'flex';
      this.messagesWrapper.style.display = 'none';
      this.messagesWrapper.innerHTML = '';
    } else {
      this.welcomeHero.style.display = 'none';
      this.messagesWrapper.style.display = 'flex';
      this.messagesWrapper.innerHTML = '';

      messages.forEach(msg => {
        this.appendMessageToDOM(msg.role, msg.content, msg.isDeep, msg.attachments);
      });
      this.scrollToBottom();
    }
  }

  appendMessageToDOM(role, content, isDeep = false, attachments = []) {
    const row = document.createElement('div');
    row.className = `message-row ${role}${content ? ' finished' : ''}`;

    // Message selection checkbox indicator
    const selectIndicator = document.createElement('div');
    selectIndicator.className = 'message-select-indicator';
    selectIndicator.innerHTML = '✓';
    row.appendChild(selectIndicator);

    // Row selection toggle in selection mode
    row.addEventListener('click', (e) => {
      if (this.isMessageSelectionMode) {
        if (e.target.closest('.message-action-btn') || e.target.closest('.code-copy-btn') || e.target.closest('a') || e.target.closest('.user-attachment-img')) {
          return;
        }
        const rows = Array.from(this.messagesWrapper.querySelectorAll('.message-row'));
        const index = rows.indexOf(row);
        if (index !== -1) {
          this.toggleMessageSelection(index, row);
        }
      }
    });

    if (role === 'user') {
      const bubble = document.createElement('div');
      bubble.className = 'user-message-bubble';

      if (attachments && attachments.length > 0) {
        const attContainer = document.createElement('div');
        attContainer.className = 'user-attachments-container';

        const imageAtts = attachments.filter(a => a.isImage || (a.type && a.type.startsWith('image/')));
        const fileAtts = attachments.filter(a => !a.isImage && (!a.type || !a.type.startsWith('image/')));

        if (imageAtts.length > 0) {
          const imgGrid = document.createElement('div');
          imgGrid.className = 'user-attachments-images-grid';
          imageAtts.forEach(img => {
            const imgEl = document.createElement('img');
            imgEl.className = 'user-attachment-img';
            imgEl.src = img.data;
            imgEl.alt = img.name || 'Attached image';
            imgEl.title = `${img.name} (Click to enlarge)`;
            imgEl.addEventListener('click', () => this.openLightbox(img.data, img.name));
            imgGrid.appendChild(imgEl);
          });
          attContainer.appendChild(imgGrid);
        }

        if (fileAtts.length > 0) {
          const filesList = document.createElement('div');
          filesList.className = 'user-attachments-files-list';
          fileAtts.forEach(f => {
            const badge = document.createElement('div');
            badge.className = 'user-attachment-file-badge';
            const icon = f.name.endsWith('.pdf') ? '📑' : (f.name.endsWith('.csv') || f.name.endsWith('.json') ? '📊' : (f.name.match(/\.(js|py|html|css|ts|jsx|tsx|cpp|c|java|sql)$/) ? '💻' : '📄'));
            const sizeKb = f.size ? `${Math.round(f.size / 1024)} KB` : '';
            badge.innerHTML = `
              <span class="file-badge-icon">${icon}</span>
              <span class="file-badge-name">${f.name}</span>
              ${sizeKb ? `<span class="file-badge-size">(${sizeKb})</span>` : ''}
            `;
            filesList.appendChild(badge);
          });
          attContainer.appendChild(filesList);
        }

        bubble.appendChild(attContainer);
      }

      if (content) {
        const textSpan = document.createElement('div');
        textSpan.className = 'user-message-text';
        textSpan.textContent = content;
        bubble.appendChild(textSpan);
      }

      row.appendChild(bubble);
    } else {
      const avatar = document.createElement('img');
      avatar.src = 'assets/logo.png';
      avatar.alt = 'SAKO AI';
      avatar.className = 'assistant-avatar';

      const wrapper = document.createElement('div');
      wrapper.className = 'assistant-content-wrapper';

      const bubbleCard = document.createElement('div');
      bubbleCard.className = 'assistant-bubble-card';

      const nameBar = document.createElement('div');
      nameBar.className = 'assistant-name-bar';
      nameBar.innerHTML = `<span>SAKO AI</span>`;
      if (isDeep) {
        nameBar.innerHTML += `<span class="deep-search-badge">🧭 Deep Research</span>`;
      }

      const body = document.createElement('div');
      body.className = 'assistant-message-body';
      if (content) {
        body.innerHTML = this.renderMarkdown(content);
      }

      const actionsBar = document.createElement('div');
      actionsBar.className = 'assistant-actions-bar';

      const copyBtn = document.createElement('button');
      copyBtn.className = 'message-action-btn';
      copyBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
        <span>Copy</span>
      `;
      copyBtn.addEventListener('click', () => {
        const textToCopy = body.innerText || content;
        navigator.clipboard.writeText(textToCopy).then(() => {
          copyBtn.innerHTML = `<span>✓ Copied</span>`;
          setTimeout(() => {
            copyBtn.innerHTML = `
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              <span>Copy</span>
            `;
          }, 2000);
        });
      });

      const speakBtn = document.createElement('button');
      speakBtn.className = 'message-action-btn';
      speakBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        </svg>
        <span>Read</span>
      `;
      speakBtn.addEventListener('click', () => {
        this.speakText(body.innerText || content);
      });

      actionsBar.appendChild(copyBtn);
      actionsBar.appendChild(speakBtn);

      bubbleCard.appendChild(nameBar);
      bubbleCard.appendChild(body);
      bubbleCard.appendChild(actionsBar);

      wrapper.appendChild(bubbleCard);
      row.appendChild(avatar);
      row.appendChild(wrapper);

      if (content) {
        this.attachCodeCopyHandlers(body);
      }
    }

    this.messagesWrapper.appendChild(row);
    return row;
  }

  attachCodeCopyHandlers(container) {
    container.querySelectorAll('pre').forEach(pre => {
      if (pre.querySelector('.code-header')) return;

      const codeElement = pre.querySelector('code');
      const lang = codeElement?.className?.replace('language-', '') || 'code';

      const header = document.createElement('div');
      header.className = 'code-header';
      header.innerHTML = `
        <span>${lang}</span>
        <button class="code-copy-btn">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          <span>Copy code</span>
        </button>
      `;

      header.querySelector('.code-copy-btn').addEventListener('click', () => {
        const textToCopy = codeElement.innerText;
        navigator.clipboard.writeText(textToCopy).then(() => {
          header.querySelector('.code-copy-btn').innerHTML = '<span>✓ Copied</span>';
          setTimeout(() => {
            header.querySelector('.code-copy-btn').innerHTML = `
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              <span>Copy code</span>
            `;
          }, 2000);
        });
      });

      pre.insertBefore(header, pre.firstChild);
    });
  }

  speakText(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#`_~]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  }

  renderMarkdown(text) {
    if (!text) return '';
    const cleanText = typeof text === 'string' ? text.replace(/<span class="streaming-cursor"><\/span>/g, '') : text;
    if (window.marked) {
      const rawHtml = marked.parse(cleanText);
      const sanitized = window.DOMPurify ? DOMPurify.sanitize(rawHtml) : rawHtml;
      return sanitized.replace(/<a\s+(?:[^>]*?\s+)?href="([^"]*)"([^>]*)>/gi, '<a href="$1" target="_blank" rel="noopener noreferrer"$2>');
    }
    return cleanText.replace(/\n/g, '<br>');
  }

  scrollToBottom(force = false) {
    if (!this.chatMessagesContainer) return;
    const threshold = 160;
    const isNearBottom = this.chatMessagesContainer.scrollHeight - this.chatMessagesContainer.scrollTop - this.chatMessagesContainer.clientHeight < threshold;
    if (force || isNearBottom) {
      this.chatMessagesContainer.scrollTop = this.chatMessagesContainer.scrollHeight;
    }
  }

  async sendMessage() {
    const text = this.chatInput.value.trim();
    if ((!text && (!this.stagedAttachments || this.stagedAttachments.length === 0)) || this.isGenerating) return;

    const chat = this.getCurrentChat();
    if (!chat) return;

    const attachmentsToSend = [...(this.stagedAttachments || [])];
    this.stagedAttachments = [];
    this.renderAttachmentTray();

    this.chatInput.value = '';
    this.handleInputResize();
    this.updateSendButtonState();

    this.welcomeHero.style.display = 'none';
    this.messagesWrapper.style.display = 'flex';

    if (chat.messages.length === 0) {
      if (text) {
        chat.title = text.length > 32 ? text.substring(0, 32) + '...' : text;
      } else if (attachmentsToSend.length > 0) {
        chat.title = `Analysis: ${attachmentsToSend[0].name}`;
      } else {
        chat.title = 'New Conversation';
      }
      this.saveConversations();
    }

    const userMsg = { role: 'user', content: text, attachments: attachmentsToSend };
    chat.messages.push(userMsg);
    this.appendMessageToDOM('user', text, false, attachmentsToSend);
    this.updateTopNavButtons();
    this.scrollToBottom(true);

    this.isGenerating = true;
    this.btnSend.classList.remove('active');

    const isDeep = this.isDeepSearch;
    const assistantRow = this.appendMessageToDOM('assistant', '', isDeep);
    assistantRow.classList.add('generating');
    const bodyElem = assistantRow.querySelector('.assistant-message-body');

    bodyElem.innerHTML = `
      <div class="typing-indicator">
        <span></span><span></span><span></span>
      </div>
    `;
    this.scrollToBottom(true);

    let accumulatedText = '';
    let renderScheduled = false;
    let rafId = null;
    let lastRenderTime = 0;
    const RENDER_INTERVAL_MS = 32; // ~30 fps: silky smooth human-rate rendering without freezing the main thread

    const renderProgressive = () => {
      renderScheduled = false;
      if (!this.isGenerating) return;
      bodyElem.innerHTML = this.renderMarkdown(accumulatedText) + '<span class="streaming-cursor"></span>';
      this.scrollToBottom();
    };

    const historyForModel = chat.messages.slice(0, -1).map(m => ({
      role: m.role,
      content: m.content
    }));

    await this.engine.streamChat(historyForModel, text, {
      attachments: attachmentsToSend,
      isDeepSearch: isDeep,
      isSmartAnswer: this.isSmartAnswer,
      userLanguage: this.userPreferences.language || 'Default',
      userNickname: this.userPreferences.nickname || '',
      onChunk: (chunk, fullText) => {
        if (!this.isGenerating) return;
        accumulatedText = fullText;
        const now = performance.now();
        if (!renderScheduled && now - lastRenderTime >= RENDER_INTERVAL_MS) {
          lastRenderTime = now;
          renderProgressive();
        } else if (!renderScheduled) {
          renderScheduled = true;
          rafId = requestAnimationFrame(() => {
            lastRenderTime = performance.now();
            renderProgressive();
          });
        }
      },
      onDone: (finalText) => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        renderScheduled = false;
        this.isGenerating = false;
        assistantRow.classList.remove('generating');
        assistantRow.classList.add('finished');

        accumulatedText = (finalText || accumulatedText || '').replace(/<span class="streaming-cursor"><\/span>/g, '');
        bodyElem.innerHTML = this.renderMarkdown(accumulatedText);
        bodyElem.querySelectorAll('.streaming-cursor').forEach(el => el.remove());
        this.attachCodeCopyHandlers(bodyElem);

        chat.messages.push({
          role: 'assistant',
          content: accumulatedText,
          isDeep: isDeep
        });
        this.saveConversations();
        this.updateTopNavButtons();

        this.updateSendButtonState();
        this.scrollToBottom(true);
      },
      onError: (err) => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        renderScheduled = false;
        this.isGenerating = false;
        assistantRow.classList.remove('generating');
        bodyElem.innerHTML = `
          <div style="color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca; padding: 14px; border-radius: 10px;">
            <strong>⚠️ SAKO AI Error:</strong><br>
            <p style="margin: 6px 0 0 0; color: #111111; font-size: 0.9rem;">${err.message}</p>
            ${this.currentUser?.isAdmin ? `
              <button class="btn-primary" onclick="window.sakoApp.openAdminDashboard()" style="margin-top: 10px; font-size: 0.78rem; padding: 6px 12px;">
                Open Admin Panel & Configure Keys
              </button>
            ` : ''}
          </div>
        `;
        this.updateSendButtonState();
        this.scrollToBottom(true);
      }
    });
  }

  // ============================================================================
  // File & Image Understanding Controller
  // ============================================================================

  bindAttachmentEvents() {
    this.btnAttachFile?.addEventListener('click', () => {
      this.fileAttachmentInput?.click();
    });

    this.btnAttachImageQuick?.addEventListener('click', () => {
      this.fileAttachmentInput?.click();
    });

    this.fileAttachmentInput?.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        this.handleFilesSelected(e.target.files);
        e.target.value = '';
      }
    });

    // Drag and Drop
    let dragCounter = 0;
    window.addEventListener('dragenter', (e) => {
      if (e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes('Files')) {
        e.preventDefault();
        dragCounter++;
        if (this.dragDropOverlay) {
          this.dragDropOverlay.style.display = 'flex';
        }
      }
    });

    window.addEventListener('dragover', (e) => {
      if (e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes('Files')) {
        e.preventDefault();
      }
    });

    window.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter <= 0 && this.dragDropOverlay) {
        dragCounter = 0;
        this.dragDropOverlay.style.display = 'none';
      }
    });

    window.addEventListener('drop', (e) => {
      e.preventDefault();
      dragCounter = 0;
      if (this.dragDropOverlay) {
        this.dragDropOverlay.style.display = 'none';
      }
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        this.handleFilesSelected(e.dataTransfer.files);
      }
    });

    // Clipboard Paste (e.g. Snipping tool / screenshots / copied files)
    document.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const files = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].kind === 'file') {
          const file = items[i].getAsFile();
          if (file) files.push(file);
        }
      }

      if (files.length > 0) {
        this.handleFilesSelected(files);
      }
    });

    // Lightbox modal close handlers
    this.btnCloseLightbox?.addEventListener('click', () => this.closeLightbox());
    this.imageLightboxModal?.addEventListener('click', (e) => {
      if (e.target === this.imageLightboxModal) {
        this.closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.imageLightboxModal?.style.display === 'flex') {
        this.closeLightbox();
      }
    });
  }

  async handleFilesSelected(fileList) {
    const maxFileSize = 30 * 1024 * 1024; // 30 MB
    let addedCount = 0;

    for (const file of Array.from(fileList)) {
      if (file.size > maxFileSize) {
        this.showToast(`File "${file.name}" exceeds maximum allowed size (30MB).`, 'error');
        continue;
      }

      try {
        const base64Data = await this.readFileAsDataURL(file);
        const isImg = file.type.startsWith('image/');

        this.stagedAttachments.push({
          id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          data: base64Data,
          isImage: isImg
        });
        addedCount++;
      } catch (err) {
        this.showToast(`Failed to read "${file.name}": ${err.message}`, 'error');
      }
    }

    if (addedCount > 0) {
      this.renderAttachmentTray();
      this.updateSendButtonState();
      this.chatInput.focus();
    }
  }

  readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  }

  renderAttachmentTray() {
    if (!this.attachmentPreviewTray) return;

    if (!this.stagedAttachments || this.stagedAttachments.length === 0) {
      this.attachmentPreviewTray.style.display = 'none';
      this.attachmentPreviewTray.innerHTML = '';
      return;
    }

    this.attachmentPreviewTray.style.display = 'flex';
    this.attachmentPreviewTray.innerHTML = '';

    this.stagedAttachments.forEach(att => {
      const chip = document.createElement('div');
      chip.className = 'attachment-chip';

      const sizeKb = att.size ? `${Math.round(att.size / 1024)} KB` : '';

      if (att.isImage) {
        chip.innerHTML = `
          <div class="chip-thumb" style="background-image: url('${att.data}')"></div>
          <div class="chip-info">
            <span class="chip-name" title="${att.name}">${att.name}</span>
            <span class="chip-size">${sizeKb}</span>
          </div>
          <button class="chip-remove-btn" title="Remove attachment">&times;</button>
        `;
      } else {
        const icon = att.name.endsWith('.pdf') ? '📑' : (att.name.endsWith('.csv') || att.name.endsWith('.json') ? '📊' : (att.name.match(/\.(js|py|html|css|ts|jsx|tsx|cpp|c|java|sql)$/) ? '💻' : '📄'));
        chip.innerHTML = `
          <div class="chip-icon">${icon}</div>
          <div class="chip-info">
            <span class="chip-name" title="${att.name}">${att.name}</span>
            <span class="chip-size">${sizeKb}</span>
          </div>
          <button class="chip-remove-btn" title="Remove attachment">&times;</button>
        `;
      }

      chip.querySelector('.chip-remove-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        this.removeAttachment(att.id);
      });

      this.attachmentPreviewTray.appendChild(chip);
    });
  }

  removeAttachment(attId) {
    this.stagedAttachments = this.stagedAttachments.filter(a => a.id !== attId);
    this.renderAttachmentTray();
    this.updateSendButtonState();
  }

  openLightbox(src, caption = '') {
    if (!this.imageLightboxModal) return;
    this.lightboxImage.src = src;
    this.lightboxCaption.textContent = caption;
    this.imageLightboxModal.style.display = 'flex';
  }

  closeLightbox() {
    if (!this.imageLightboxModal) return;
    this.imageLightboxModal.style.display = 'none';
    this.lightboxImage.src = '';
    this.lightboxCaption.textContent = '';
  }

  initPWA() {
    // 1. Register Service Worker for installability and offline fallback
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((err) => {
          console.warn('Service worker registration failed:', err);
        });
      });
    }

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

    // Show Install App button on iOS Safari when not yet installed
    if (isIos && !isStandalone && this.btnInstallApp) {
      this.btnInstallApp.style.display = 'inline-flex';
    }

    // 2. Capture Android / Desktop Chromium install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      if (!isStandalone && this.btnInstallApp) {
        this.btnInstallApp.style.display = 'inline-flex';
      }
    });

    this.btnInstallApp?.addEventListener('click', async () => {
      if (this.deferredInstallPrompt) {
        this.deferredInstallPrompt.prompt();
        try {
          const { outcome } = await this.deferredInstallPrompt.userChoice;
          if (outcome === 'accepted') {
            this.btnInstallApp.style.display = 'none';
          }
        } catch (err) {}
        this.deferredInstallPrompt = null;
      } else if (isIos && !isStandalone && this.iosInstallModal) {
        this.iosInstallModal.style.display = 'flex';
      }
    });

    this.btnCloseIosInstall?.addEventListener('click', () => {
      if (this.iosInstallModal) this.iosInstallModal.style.display = 'none';
    });
    this.iosInstallModal?.addEventListener('click', (e) => {
      if (e.target === this.iosInstallModal) {
        this.iosInstallModal.style.display = 'none';
      }
    });

    window.addEventListener('appinstalled', () => {
      this.deferredInstallPrompt = null;
      if (this.btnInstallApp) this.btnInstallApp.style.display = 'none';
      this.showToast('SAKO AI App installed on your device!', 'success', 'App Ready!');
    });

    // 3. Live Online / Offline Banner
    const syncNetworkState = (notifyOnline = false) => {
      const online = navigator.onLine;
      if (this.pwaOfflineBanner) {
        this.pwaOfflineBanner.style.display = online ? 'none' : 'flex';
      }
      if (online && notifyOnline) {
        this.showToast('Connection restored.', 'success', 'Back online!');
        this.refreshBackendStatus();
      }
    };

    syncNetworkState(false);
    window.addEventListener('online', () => syncNetworkState(true));
    window.addEventListener('offline', () => syncNetworkState(false));
  }

  bindMobileSwipeGestures() {
    let touchStartX = 0;
    let touchStartY = 0;
    let trackingSwipe = false;

    document.addEventListener('touchstart', (e) => {
      if (window.innerWidth > 768 || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const isSidebarOpen = this.sidebar?.classList.contains('open');
      // Track only edge-swipe-to-open or swipe-to-close while sidebar is open
      if (touch.clientX <= 36 || isSidebarOpen) {
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        trackingSwipe = true;
      } else {
        trackingSwipe = false;
      }
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (!trackingSwipe || window.innerWidth > 768 || e.changedTouches.length !== 1) return;
      trackingSwipe = false;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = Math.abs(touch.clientY - touchStartY);

      if (deltaY > 50) return;

      const isSidebarOpen = this.sidebar?.classList.contains('open');
      if (!isSidebarOpen && touchStartX <= 36 && deltaX > 55) {
        this.sidebar?.classList.remove('closed');
        this.sidebar?.classList.add('open');
        this.sidebarBackdrop?.classList.add('active');
      } else if (isSidebarOpen && deltaX < -55) {
        this.sidebar?.classList.remove('open');
        this.sidebarBackdrop?.classList.remove('active');
      }
    }, { passive: true });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.sakoApp = new SakoChatApp();
});
