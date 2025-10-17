// Main Application JavaScript
class PortfolioApp {
  constructor() {
    this.apiBaseUrl = '/api';
    this.currentUser = null;
    this.authToken = localStorage.getItem('authToken');
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.checkAuthStatus();
    this.loadInitialData();
    this.setupLanguageToggle();
    this.setupThemeToggle();
  }

  setupEventListeners() {
    // Authentication forms
    document.getElementById('loginForm')?.addEventListener('submit', (e) => this.handleLogin(e));
    document.getElementById('registerForm')?.addEventListener('submit', (e) => this.handleRegister(e));
    document.getElementById('forgotPasswordForm')?.addEventListener('submit', (e) => this.handleForgotPassword(e));
    
    // Contact form
    document.getElementById('contactForm')?.addEventListener('submit', (e) => this.handleContactForm(e));
    
    // Logout
    window.logout = () => this.logout();
    
    // Modal functions
    window.showLogin = () => this.showLogin();
    window.showRegister = () => this.showRegister();
    window.showForgotPassword = () => this.showForgotPassword();
    window.showProfile = () => this.showProfile();
    window.showNotifications = () => this.showNotifications();
    window.showSettings = () => this.showSettings();
  }

  async checkAuthStatus() {
    if (this.authToken) {
      try {
        const response = await this.apiCall('/auth/me', 'GET');
        if (response.success) {
          this.currentUser = response.data.user;
          this.updateUIForLoggedInUser();
        } else {
          this.logout();
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        this.logout();
      }
    }
  }

  updateUIForLoggedInUser() {
    document.getElementById('auth-buttons').style.display = 'none';
    document.getElementById('user-menu').style.display = 'block';
    document.getElementById('user-name').textContent = this.currentUser.name;
    this.loadNotifications();
  }

  async loadInitialData() {
    await Promise.all([
      this.loadBlogPosts(),
      this.loadProjects()
    ]);
  }

  async loadBlogPosts() {
    try {
      const response = await this.apiCall('/blog?limit=6', 'GET');
      if (response.success) {
        this.renderBlogPosts(response.data.blogs);
      }
    } catch (error) {
      console.error('Failed to load blog posts:', error);
    }
  }

  renderBlogPosts(blogs) {
    const container = document.getElementById('blog-container');
    if (!container) return;

    container.innerHTML = blogs.map(blog => `
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="card blog-card h-100">
          <img src="${blog.featuredImage}" class="card-img-top" alt="${blog.title}">
          <div class="card-body d-flex flex-column">
            <div class="blog-meta mb-2">
              <i class="fas fa-calendar"></i>
              <span>${new Date(blog.publishedAt).toLocaleDateString('ar-SA')}</span>
              <i class="fas fa-user ms-3"></i>
              <span>${blog.author.name}</span>
            </div>
            <h5 class="card-title">${blog.title}</h5>
            <p class="card-text flex-grow-1">${blog.excerpt || blog.content.substring(0, 150)}...</p>
            <div class="d-flex justify-content-between align-items-center">
              <a href="blog-detail.html?slug=${blog.slug}" class="btn btn-outline-primary btn-sm">
                <span class="lang-ar">اقرأ المزيد</span>
                <span class="lang-en">Read More</span>
              </a>
              <div class="blog-stats">
                <small class="text-muted">
                  <i class="fas fa-eye"></i> ${blog.views}
                  <i class="fas fa-heart ms-2"></i> ${blog.likesCount}
                  <i class="fas fa-comment ms-2"></i> ${blog.commentsCount}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  async loadProjects() {
    try {
      const response = await this.apiCall('/projects?limit=8', 'GET');
      if (response.success) {
        this.renderProjects(response.data.projects);
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  }

  renderProjects(projects) {
    const container = document.getElementById('projects-container');
    if (!container) return;

    container.innerHTML = projects.map(project => `
      <div class="col-lg-4 col-md-6 portfolio-item filter-${project.category}">
        <div class="portfolio-wrap">
          <img src="${project.mainImage || 'https://via.placeholder.com/400x300'}" class="img-fluid" alt="${project.title}">
          <div class="portfolio-links">
            <a href="project-detail.html?slug=${project.slug}" title="تفاصيل المشروع">
              <i class="bx bx-link"></i>
            </a>
            <a href="${project.links?.live || '#'}" title="عرض المشروع" target="_blank">
              <i class="bx bx-plus"></i>
            </a>
          </div>
          <div class="portfolio-info">
            <h4>${project.title}</h4>
            <p>${project.shortDescription || project.description.substring(0, 100)}...</p>
            <div class="project-stats">
              <small class="text-muted">
                <i class="fas fa-eye"></i> ${project.views}
                <i class="fas fa-heart ms-2"></i> ${project.likesCount}
                <i class="fas fa-share ms-2"></i> ${project.shares}
              </small>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  async loadNotifications() {
    if (!this.currentUser) return;

    try {
      const response = await this.apiCall('/notifications/unread-count', 'GET');
      if (response.success) {
        const count = response.data.unreadCount;
        const badge = document.getElementById('notification-count');
        if (count > 0) {
          badge.textContent = count;
          badge.style.display = 'inline';
        } else {
          badge.style.display = 'none';
        }
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  }

  async handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      email: formData.get('email') || document.getElementById('loginEmail').value,
      password: formData.get('password') || document.getElementById('loginPassword').value
    };

    try {
      const response = await this.apiCall('/auth/login', 'POST', data);
      if (response.success) {
        this.authToken = response.data.token;
        this.currentUser = response.data.user;
        localStorage.setItem('authToken', this.authToken);
        this.updateUIForLoggedInUser();
        this.hideModal('loginModal');
        this.showSuccess('تم تسجيل الدخول بنجاح');
      } else {
        this.showError(response.message);
      }
    } catch (error) {
      this.showError('حدث خطأ أثناء تسجيل الدخول');
    }
  }

  async handleRegister(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name') || document.getElementById('registerName').value,
      email: formData.get('email') || document.getElementById('registerEmail').value,
      password: formData.get('password') || document.getElementById('registerPassword').value
    };

    try {
      const response = await this.apiCall('/auth/register', 'POST', data);
      if (response.success) {
        this.hideModal('registerModal');
        this.showSuccess('تم إنشاء الحساب بنجاح. يرجى التحقق من بريدك الإلكتروني');
      } else {
        this.showError(response.message);
      }
    } catch (error) {
      this.showError('حدث خطأ أثناء إنشاء الحساب');
    }
  }

  async handleForgotPassword(e) {
    e.preventDefault();
    const email = document.getElementById('forgotEmail').value;

    try {
      const response = await this.apiCall('/auth/forgot-password', 'POST', { email });
      if (response.success) {
        this.hideModal('forgotPasswordModal');
        this.showSuccess('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني');
      } else {
        this.showError(response.message);
      }
    } catch (error) {
      this.showError('حدث خطأ أثناء إرسال طلب إعادة تعيين كلمة المرور');
    }
  }

  async handleContactForm(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      subject: formData.get('subject'),
      message: formData.get('message')
    };

    try {
      const response = await this.apiCall('/messages', 'POST', data);
      if (response.success) {
        this.showSuccess('تم إرسال رسالتك بنجاح');
        e.target.reset();
      } else {
        this.showError(response.message);
      }
    } catch (error) {
      this.showError('حدث خطأ أثناء إرسال الرسالة');
    }
  }

  logout() {
    this.authToken = null;
    this.currentUser = null;
    localStorage.removeItem('authToken');
    document.getElementById('auth-buttons').style.display = 'flex';
    document.getElementById('user-menu').style.display = 'none';
    this.showSuccess('تم تسجيل الخروج بنجاح');
  }

  showLogin() {
    this.hideModal('registerModal');
    this.hideModal('forgotPasswordModal');
    this.showModal('loginModal');
  }

  showRegister() {
    this.hideModal('loginModal');
    this.hideModal('forgotPasswordModal');
    this.showModal('registerModal');
  }

  showForgotPassword() {
    this.hideModal('loginModal');
    this.hideModal('registerModal');
    this.showModal('forgotPasswordModal');
  }

  showModal(modalId) {
    const modal = new bootstrap.Modal(document.getElementById(modalId));
    modal.show();
  }

  hideModal(modalId) {
    const modal = bootstrap.Modal.getInstance(document.getElementById(modalId));
    if (modal) modal.hide();
  }

  showProfile() {
    // Implement profile modal or redirect
    console.log('Show profile');
  }

  showNotifications() {
    // Implement notifications modal
    console.log('Show notifications');
  }

  showSettings() {
    // Implement settings modal
    console.log('Show settings');
  }

  setupLanguageToggle() {
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
      langToggle.addEventListener('click', () => {
        document.body.classList.toggle('lang-en');
        if (document.body.classList.contains('lang-en')) {
          this.textContent = 'AR';
          document.documentElement.dir = 'ltr';
          document.querySelectorAll('.lang-en').forEach(el => {el.style.display = 'inline';});
          document.querySelectorAll('.lang-ar').forEach(el => {el.style.display = 'none';});
        } else {
          this.textContent = 'EN';
          document.documentElement.dir = 'rtl';
          document.querySelectorAll('.lang-en').forEach(el => {el.style.display = 'none';});
          document.querySelectorAll('.lang-ar').forEach(el => {el.style.display = 'inline';});
        }
      });
    }
  }

  setupThemeToggle() {
    const themeToggle = document.getElementById('dark-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        this.textContent = document.body.classList.contains('dark-mode') ? 'Light Mode' : 'Dark Mode';
        localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
      });

      // Load saved theme
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = 'Light Mode';
      }
    }
  }

  async apiCall(endpoint, method = 'GET', data = null) {
    const url = `${this.apiBaseUrl}${endpoint}`;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (this.authToken) {
      options.headers.Authorization = `Bearer ${this.authToken}`;
    }

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    return await response.json();
  }

  showSuccess(message) {
    // Implement success notification
    console.log('Success:', message);
    // You can use a toast library or create a custom notification
  }

  showError(message) {
    // Implement error notification
    console.error('Error:', message);
    // You can use a toast library or create a custom notification
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PortfolioApp();
});

// Age calculation
(function() {
  const birthDate = new Date(2002, 7, 8);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  const ageElement = document.getElementById('age');
  if (ageElement) {
    ageElement.textContent = age;
  }
})();