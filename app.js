// Detect if application is running directly from the local file system (offline mode)
let isOfflineMode = window.location.protocol === 'file:';
const API_BASE = ''; // Same origin

// Helper function to safely create Lucide icons without crashing if CDN fails
function createIconsSafe() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    try {
      window.lucide.createIcons();
    } catch (e) {
      console.warn('Lucide icons creation failed:', e);
    }
  } else {
    console.warn('Lucide icon library not available (offline/blocked CDN).');
  }
}

// Local Mock In-Memory Database for Offline Fallback Mode
let localDb = {
  stats: {
    totalRevenue: 1245780,
    revenueGrowth: 12.5,
    totalSales: 8562,
    salesGrowth: 8.3,
    totalCustomers: 3265,
    customersGrowth: 5.2,
    profitMargin: 23.6,
    profitMarginGrowth: 3.1
  },
  actualRevenue: [
    { month: 'Jan', revenue: 95000 },
    { month: 'Feb', revenue: 90000 },
    { month: 'Mar', revenue: 110000 },
    { month: 'Apr', revenue: 95000 },
    { month: 'May', revenue: 120000 },
    { month: 'Jun', revenue: 105000 }
  ],
  predictedRevenue: [
    { month: 'Jun', revenue: 105000 },
    { month: 'Jul', revenue: 125000 },
    { month: 'Aug', revenue: 140000 },
    { month: 'Sep', revenue: 155000 },
    { month: 'Oct', revenue: 170000 },
    { month: 'Nov', revenue: 185000 },
    { month: 'Dec', revenue: 210000 }
  ],
  categorySales: [
    { category: 'Electronics', percentage: 35, sales: 2997, revenue: 436023 },
    { category: 'Fashion', percentage: 25, sales: 2140, revenue: 311445 },
    { category: 'Home & Kitchen', percentage: 20, sales: 1712, revenue: 249156 },
    { category: 'Beauty', percentage: 10, sales: 856, revenue: 124578 },
    { category: 'Others', percentage: 10, sales: 857, revenue: 124578 }
  ],
  products: [
    { id: 1, name: 'Wireless Headphones', sales: 1245, revenue: 186750, growth: 15.3 },
    { id: 2, name: 'Smart Watch', sales: 980, revenue: 147000, growth: 11.2 },
    { id: 3, name: 'Bluetooth Speaker', sales: 870, revenue: 121800, growth: 9.8 },
    { id: 4, name: 'Gaming Mouse', sales: 760, revenue: 98700, growth: 8.1 },
    { id: 5, name: 'LED Monitor', sales: 690, revenue: 89700, growth: 6.7 }
  ],
  customerSegmentation: [
    { segment: 'High Value', percentage: 40, count: 1306 },
    { segment: 'Medium Value', percentage: 30, count: 979 },
    { segment: 'Low Value', percentage: 20, count: 653 },
    { segment: 'Inactive', percentage: 10, count: 327 }
  ],
  trendAnalysis: {
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    metrics: {
      'Revenue': [40, 50, 70, 60, 80],
      'Sales': [30, 45, 60, 55, 75],
      'Customers': [25, 35, 50, 45, 65],
      'Profit': [35, 40, 65, 50, 70]
    }
  },
  alerts: [
    { id: 'alt-1', title: 'High Churn Risk', message: 'Inactive segment in Fashion has increased by 4% this month.', type: 'warning', date: '2026-06-19', read: false },
    { id: 'alt-2', title: 'Electronics Demand Peak', message: 'Wireless Headphones sales are exceeding inventory forecast by 25%.', type: 'info', date: '2026-06-18', read: false },
    { id: 'alt-3', title: 'Target Accomplished', message: 'Revenue target for Q2 exceeded by 8.2% ahead of schedule.', type: 'success', date: '2026-06-17', read: false }
  ],
  systemSettings: {
    businessName: 'BizPredict Corp',
    targetGrowth: 15,
    targetMargin: 25,
    currency: 'USD',
    notificationsEnabled: true,
    darkMode: false
  }
};

// Application State
let appState = {
  isLoggedIn: false,
  activeTab: 'dashboard',
  stats: {},
  actualRevenue: [],
  predictedRevenue: [],
  categorySales: [],
  products: [],
  customerSegmentation: [],
  trendAnalysis: {},
  alertsCount: 0,
  settings: {},
  charts: {}
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  try {
    initUI();
    initEventListeners();
    checkSession();
  } catch (err) {
    console.error('Initialization error:', err);
  }
  
  createIconsSafe();
});

// Setup offline indicator tag
function initUI() {
  const subtitleContainer = document.querySelector('.main-header .header-left');
  if (subtitleContainer) {
    const indicator = document.createElement('div');
    if (isOfflineMode) {
      indicator.className = 'connection-indicator conn-offline margin-left-10';
      indicator.innerHTML = '<i data-lucide="wifi-off" style="width:14px;height:14px;"></i><span>Offline (Simulation Mode)</span>';
    } else {
      indicator.className = 'connection-indicator conn-online margin-left-10';
      indicator.innerHTML = '<i data-lucide="wifi" style="width:14px;height:14px;"></i><span>Live Backend APIs</span>';
    }
    subtitleContainer.appendChild(indicator);
  }
}

// Check saved credentials safely
function checkSession() {
  const savedUser = localStorage.getItem('bizpredict_user');
  if (savedUser) {
    try {
      const user = JSON.parse(savedUser);
      if (user && user.name) {
        loginSuccess(user);
      }
    } catch (e) {
      console.warn('Corrupt local session cleared:', e);
      localStorage.removeItem('bizpredict_user');
    }
  }
}

// Attach Event Listeners
function initEventListeners() {
  // Login Form submit (defensive check to ensure it binds)
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLoginSubmit);
  }

  // Logout Button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  // Sidebar navigation tabs
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tabName = link.getAttribute('data-tab');
      if (tabName) navigateToTab(tabName);
    });
  });

  // Shortcut routing clicks
  const alertsBtn = document.getElementById('header-alerts-btn');
  if (alertsBtn) {
    alertsBtn.addEventListener('click', () => navigateToTab('alerts'));
  }
  
  const goProductsBtn = document.getElementById('go-products-tab-btn');
  if (goProductsBtn) {
    goProductsBtn.addEventListener('click', () => navigateToTab('products'));
  }

  // Responsive Sidebar Toggle
  const toggleBtn = document.getElementById('toggle-sidebar-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) {
        if (sidebar.style.display === 'none' || !sidebar.style.display) {
          sidebar.style.display = 'flex';
        } else {
          sidebar.style.display = 'none';
        }
      }
    });
  }

  // Simulator controls update text labels
  const mktSlider = document.getElementById('slider-marketing');
  if (mktSlider) {
    mktSlider.addEventListener('input', () => {
      document.getElementById('val-marketing').innerText = '$' + Number(mktSlider.value).toLocaleString();
    });
  }

  const discSlider = document.getElementById('slider-discount');
  if (discSlider) {
    discSlider.addEventListener('input', () => {
      document.getElementById('val-discount').innerText = discSlider.value + '%';
    });
  }

  const seasSlider = document.getElementById('slider-seasonality');
  if (seasSlider) {
    seasSlider.addEventListener('input', () => {
      document.getElementById('val-seasonality').innerText = parseFloat(seasSlider.value).toFixed(2) + 'x';
    });
  }

  // Simulator execute form
  const simForm = document.getElementById('prediction-sim-form');
  if (simForm) {
    simForm.addEventListener('submit', handlePredictionSimSubmit);
  }

  // Product crud buttons
  const addProdBtn = document.getElementById('add-product-btn');
  if (addProdBtn) {
    addProdBtn.addEventListener('click', () => openProductModal());
  }
  
  const closeProdBtn = document.getElementById('close-product-modal-btn');
  if (closeProdBtn) {
    closeProdBtn.addEventListener('click', closeProductModal);
  }
  
  const cancelProdBtn = document.getElementById('cancel-product-modal-btn');
  if (cancelProdBtn) {
    cancelProdBtn.addEventListener('click', closeProductModal);
  }
  
  const prodForm = document.getElementById('product-form');
  if (prodForm) {
    prodForm.addEventListener('submit', handleProductFormSubmit);
  }

  // Sales detail category tab selectors
  const categoryTabBtns = document.querySelectorAll('.sales-tab-btn');
  categoryTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      categoryTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.getAttribute('data-category');
      loadSalesCategoryDetails(cat);
    });
  });

  // Report submit
  const repForm = document.getElementById('report-form');
  if (repForm) {
    repForm.addEventListener('submit', handleReportGenerateSubmit);
  }

  // Alerts clear
  const alertsClearBtn = document.getElementById('dismiss-all-alerts-btn');
  if (alertsClearBtn) {
    alertsClearBtn.addEventListener('click', handleDismissAllAlerts);
  }

  // Settings submit
  const setForm = document.getElementById('settings-form');
  if (setForm) {
    setForm.addEventListener('submit', handleSettingsSubmit);
  }

  // Light/Dark mode toggles
  const lightBtn = document.getElementById('theme-light-btn');
  if (lightBtn) {
    lightBtn.addEventListener('click', () => toggleTheme(false));
  }
  
  const darkBtn = document.getElementById('theme-dark-btn');
  if (darkBtn) {
    darkBtn.addEventListener('click', () => toggleTheme(true));
  }
}

// Handle Login Form Submit
async function handleLoginSubmit(e) {
  e.preventDefault();
  const usernameVal = document.getElementById('username').value.trim();
  const passwordVal = document.getElementById('password').value.trim();
  const errorMsg = document.getElementById('login-error');

  // Helper to trigger login client-side
  const performClientLogin = () => {
    if (usernameVal === 'admin' && passwordVal === 'admin123') {
      const user = { name: 'Admin User', role: 'Administrator' };
      localStorage.setItem('bizpredict_user', JSON.stringify(user));
      loginSuccess(user);
    } else {
      errorMsg.innerText = 'Invalid credentials. Use admin / admin123';
      errorMsg.classList.remove('hide');
    }
  };

  if (isOfflineMode) {
    performClientLogin();
  } else {
    // Backend API Live mode credentials check
    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameVal, password: passwordVal })
      });
      
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch (jsonErr) {
        // Response was not JSON, throw to trigger fallback
        throw new Error('Non-JSON response from server');
      }

      if (res.ok && data.success) {
        errorMsg.classList.add('hide');
        localStorage.setItem('bizpredict_user', JSON.stringify(data.user));
        loginSuccess(data.user);
      } else {
        errorMsg.innerText = data.message || 'Login failed.';
        errorMsg.classList.remove('hide');
      }
    } catch (err) {
      console.warn('API connection failed, falling back to offline validator', err);
      // Fallback validation even if backend failed to respond or returned HTML
      performClientLogin();
    }
  }
}

function loginSuccess(user) {
  appState.isLoggedIn = true;
  
  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.classList.remove('active');
  
  const appContainer = document.getElementById('app-container');
  if (appContainer) appContainer.classList.remove('hide');
  
  const nameLabel = document.querySelector('.user-name');
  if (nameLabel) nameLabel.innerText = user.name;
  
  const roleLabel = document.querySelector('.user-role');
  if (roleLabel) roleLabel.innerText = user.role;

  loadAllAppData();
}

function handleLogout(e) {
  if (e) e.preventDefault();
  appState.isLoggedIn = false;
  localStorage.removeItem('bizpredict_user');
  
  // Destroy all active charts safely
  Object.values(appState.charts).forEach(c => {
    if (c && typeof c.destroy === 'function') {
      try { c.destroy(); } catch (err) {}
    }
  });
  appState.charts = {};

  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.classList.add('active');

  const appContainer = document.getElementById('app-container');
  if (appContainer) appContainer.classList.add('hide');

  const form = document.getElementById('login-form');
  if (form) form.reset();
}

// Router for tab panels
function navigateToTab(tabName) {
  appState.activeTab = tabName;
  
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    if (link.getAttribute('data-tab') === tabName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  const panels = document.querySelectorAll('.tab-panel');
  panels.forEach(panel => {
    if (panel.id === `${tabName}-tab`) {
      panel.classList.add('active');
    } else {
      panel.classList.remove('active');
    }
  });

  const titles = {
    dashboard: 'AI-Based Predictive Analytics System',
    sales: 'Sales Analytics Dashboard',
    customers: 'Customer Segmentation Analytics',
    prediction: 'Predictive Growth Simulator',
    products: 'Product Management Portal',
    trends: 'Macro Market Trend Analysis',
    reports: 'Business Analytics Report Center',
    alerts: 'AI Exception Alerts & Notification Log',
    settings: 'Analytics Configuration Panel'
  };
  
  const titleHeader = document.getElementById('page-title');
  if (titleHeader) {
    titleHeader.innerText = titles[tabName] || 'Predictive System';
  }

  // Panel-specific setups
  try {
    if (tabName === 'dashboard') {
      loadDashboardView();
    } else if (tabName === 'sales') {
      const activeBtn = document.querySelector('.sales-tab-btn.active');
      const activeCat = activeBtn ? activeBtn.getAttribute('data-category') : 'Electronics';
      loadSalesCategoryDetails(activeCat || 'Electronics');
    } else if (tabName === 'customers') {
      loadCustomerAnalyticsView();
    } else if (tabName === 'prediction') {
      loadPredictionSimulatorDefaults();
    } else if (tabName === 'products') {
      loadProductsCatalog();
    } else if (tabName === 'trends') {
      loadTrendAnalysisDashboard();
    } else if (tabName === 'alerts') {
      loadAlertsTab();
    } else if (tabName === 'settings') {
      loadSettingsTab();
    }
  } catch (panelErr) {
    console.error(`Error loading tab: ${tabName}`, panelErr);
  }

  createIconsSafe();
}

// Fetch all database states
async function loadAllAppData() {
  const loadLocalConfig = () => {
    appState.stats = localDb.stats;
    appState.actualRevenue = localDb.actualRevenue;
    appState.predictedRevenue = localDb.predictedRevenue;
    appState.categorySales = localDb.categorySales;
    appState.products = localDb.products;
    appState.customerSegmentation = localDb.customerSegmentation;
    appState.trendAnalysis = localDb.trendAnalysis;
    appState.alertsCount = localDb.alerts.filter(a => !a.read).length;
    appState.settings = localDb.systemSettings;

    toggleTheme(appState.settings.darkMode, false);
    updateAlertBadges(appState.alertsCount);
    navigateToTab(appState.activeTab);
  };

  if (isOfflineMode) {
    loadLocalConfig();
  } else {
    // Fetch from express backend
    try {
      const res = await fetch(`${API_BASE}/api/dashboard-overview`);
      if (!res.ok) throw new Error('Failed to fetch dashboard stats');
      
      const data = await res.json();
      
      appState.stats = data.stats;
      appState.actualRevenue = data.actualRevenue;
      appState.predictedRevenue = data.predictedRevenue;
      appState.categorySales = data.categorySales;
      appState.products = data.products;
      appState.customerSegmentation = data.customerSegmentation;
      appState.trendAnalysis = data.trendAnalysis;
      appState.alertsCount = data.alertsCount;

      const settingsRes = await fetch(`${API_BASE}/api/settings`);
      appState.settings = await settingsRes.json();

      toggleTheme(appState.settings.darkMode, false);
      updateAlertBadges(appState.alertsCount);
      navigateToTab(appState.activeTab);
    } catch (err) {
      console.warn('API error, falling back to local simulation database state', err);
      loadLocalConfig();
    }
  }
}

// ----------------- 1. DASHBOARD VIEW -----------------
function loadDashboardView() {
  const stats = appState.stats;
  const currSymbol = appState.settings.currency === 'EUR' ? '€' : (appState.settings.currency === 'INR' ? '₹' : '$');
  
  const revVal = document.getElementById('stat-revenue');
  if (revVal) revVal.innerText = currSymbol + stats.totalRevenue.toLocaleString();
  
  const salesVal = document.getElementById('stat-sales');
  if (salesVal) salesVal.innerText = stats.totalSales.toLocaleString();
  
  const custVal = document.getElementById('stat-customers');
  if (custVal) custVal.innerText = stats.totalCustomers.toLocaleString();
  
  const marginVal = document.getElementById('stat-margin');
  if (marginVal) marginVal.innerText = stats.profitMargin + '%';

  const revGrowth = document.getElementById('stat-revenue-growth');
  if (revGrowth) revGrowth.innerHTML = `<i data-lucide="arrow-up-right"></i> ${stats.revenueGrowth}% vs last month`;
  
  const salesGrowth = document.getElementById('stat-sales-growth');
  if (salesGrowth) salesGrowth.innerHTML = `<i data-lucide="arrow-up-right"></i> ${stats.salesGrowth}% vs last month`;
  
  const custGrowth = document.getElementById('stat-customers-growth');
  if (custGrowth) custGrowth.innerHTML = `<i data-lucide="arrow-up-right"></i> ${stats.customersGrowth}% vs last month`;
  
  const marginGrowth = document.getElementById('stat-margin-growth');
  if (marginGrowth) marginGrowth.innerHTML = `<i data-lucide="arrow-up-right"></i> ${stats.profitMarginGrowth}% vs last month`;

  renderRevenuePredictionChart();
  renderSalesCategoryChart();
  renderTopProductsTable();
  renderCustomerSegmentationChart();
  renderTrendHeatmap();
  
  createIconsSafe();
}

function renderRevenuePredictionChart() {
  if (!window.Chart) {
    console.warn('Chart.js missing. Cannot render line chart.');
    return;
  }

  const canvas = document.getElementById('revenueTrendChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (appState.charts.revenueTrend) appState.charts.revenueTrend.destroy();

  const actualMonths = appState.actualRevenue.map(d => d.month);
  const actualData = appState.actualRevenue.map(d => d.revenue);

  const predictedMonths = appState.predictedRevenue.map(d => d.month);
  const predictedData = appState.predictedRevenue.map(d => d.revenue);

  const labels = [...actualMonths, ...predictedMonths.slice(1)];
  const actualLine = [...actualData, ...Array(predictedMonths.length - 1).fill(null)];
  const predictedLine = [...Array(actualMonths.length - 1).fill(null), ...predictedData];

  appState.charts.revenueTrend = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Actual Revenue',
          data: actualLine,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointBackgroundColor: '#2563eb'
        },
        {
          label: 'Predicted Revenue',
          data: predictedLine,
          borderColor: '#10b981',
          borderDash: [5, 5],
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.4,
          borderWidth: 3,
          pointBackgroundColor: '#10b981'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: {
            callback: value => '$' + (value / 1000) + 'K'
          }
        },
        x: { grid: { display: false } }
      }
    }
  });
}

function renderSalesCategoryChart() {
  if (!window.Chart) return;
  const canvas = document.getElementById('categorySalesChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (appState.charts.categorySales) appState.charts.categorySales.destroy();

  const labels = appState.categorySales.map(c => c.category);
  const percentages = appState.categorySales.map(c => c.percentage);
  
  const totalSalesVal = document.getElementById('donut-total-sales');
  if (totalSalesVal) totalSalesVal.innerText = appState.stats.totalSales.toLocaleString();

  appState.charts.categorySales = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: percentages,
        backgroundColor: ['#2563eb', '#10b981', '#f97316', '#8b5cf6', '#64748b'],
        borderWidth: 2,
        borderColor: 'var(--bg-card)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            boxWidth: 12,
            font: { family: 'Inter', size: 11 },
            color: 'var(--text-main)',
            generateLabels: (chart) => {
              const data = chart.data;
              return data.labels.map((label, i) => ({
                text: `${label} (${percentages[i]}%)`,
                fillStyle: data.datasets[0].backgroundColor[i],
                strokeStyle: data.datasets[0].backgroundColor[i],
                lineWidth: 0,
                hidden: false,
                index: i
              }));
            }
          }
        }
      }
    }
  });
}

function renderTopProductsTable() {
  const tbody = document.querySelector('#top-products-table tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const topProducts = [...appState.products]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  topProducts.forEach(prod => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${prod.name}</strong></td>
      <td>${prod.sales.toLocaleString()}</td>
      <td>$${prod.revenue.toLocaleString()}</td>
      <td class="text-success"><strong>+${prod.growth}%</strong></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderCustomerSegmentationChart() {
  if (!window.Chart) return;
  const canvas = document.getElementById('customerSegmentChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (appState.charts.customerSegment) appState.charts.customerSegment.destroy();

  const labels = appState.customerSegmentation.map(s => s.segment);
  const counts = appState.customerSegmentation.map(s => s.count);

  appState.charts.customerSegment = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: counts,
        backgroundColor: ['#2563eb', '#10b981', '#f97316', '#8b5cf6'],
        borderWidth: 2,
        borderColor: 'var(--bg-card)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            boxWidth: 12,
            font: { family: 'Inter', size: 11 },
            color: 'var(--text-main)'
          }
        }
      }
    }
  });
}

function renderTrendHeatmap() {
  const container = document.getElementById('trend-heatmap-rows');
  if (!container) return;
  container.innerHTML = '';

  const metrics = Object.keys(appState.trendAnalysis.metrics);
  metrics.forEach(metric => {
    const row = document.createElement('div');
    row.className = 'heatmap-row';
    
    const label = document.createElement('div');
    label.className = 'heatmap-row-label';
    label.innerText = metric;
    row.appendChild(label);

    const values = appState.trendAnalysis.metrics[metric];
    values.forEach((val, idx) => {
      const cell = document.createElement('div');
      cell.className = 'heatmap-cell';
      const opacity = val / 100;
      cell.style.backgroundColor = `rgba(37, 99, 235, ${opacity})`;
      cell.title = `${metric} - ${appState.trendAnalysis.months[idx]}: ${val}%`;
      
      cell.addEventListener('click', () => {
        navigateToTab('trends');
        showLargeHeatmapInsight(metric, appState.trendAnalysis.months[idx], val);
      });

      row.appendChild(cell);
    });

    container.appendChild(row);
  });
}

// ----------------- 2. SALES TAB DETAILS -----------------
async function loadSalesCategoryDetails(category) {
  const titleSpan = document.getElementById('sales-active-category-title');
  if (titleSpan) titleSpan.innerText = category;
  
  const handleData = (data) => {
    const monthlyTrendData = data.categoryTrends[category];
    const months = data.months;

    const canvas = document.getElementById('categoryDetailChart');
    if (canvas && window.Chart) {
      const ctx = canvas.getContext('2d');
      if (appState.charts.categoryDetail) appState.charts.categoryDetail.destroy();

      appState.charts.categoryDetail = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: months,
          datasets: [{
            label: 'Revenue Growth ($)',
            data: monthlyTrendData,
            backgroundColor: 'rgba(37, 99, 235, 0.75)',
            borderColor: '#2563eb',
            borderWidth: 1.5,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { grid: { color: 'rgba(0,0,0,0.05)' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    const subCats = data.subCategories[category] || [];
    const subcatContainer = document.getElementById('subcategory-list-container');
    if (subcatContainer) {
      subcatContainer.innerHTML = '';
      subCats.forEach(sc => {
        const div = document.createElement('div');
        div.className = 'subcat-item';
        div.innerHTML = `
          <div class="subcat-details">
            <span class="subcat-name">${sc.name}</span>
            <span class="subcat-sales">Sales Volume: ${sc.sales} units</span>
          </div>
          <span class="subcat-revenue">$${sc.revenue.toLocaleString()}</span>
        `;
        subcatContainer.appendChild(div);
      });
    }

    const categoryInsights = {
      Electronics: "Electronics holds the largest share (35%). Predictions model high-end audio and wearables driving an additional 12% revenue growth next quarter due to back-to-school promotional schedules.",
      Fashion: "Fashion margins have recovered to 22.4%. Seasonal discounting in early winter is expected to lift sales volume by 18%, though average order value will see a mild compression of 3%.",
      'Home & Kitchen': "Cookware items display strong seasonality. Predictive modeling suggests increasing inventory allocations by 15% starting August to capture peak harvest-themed sales.",
      Beauty: "Skincare retention rates stand at 64%. Target marketing campaigns using personalized email prompts are predicted to yield a high conversion efficiency (+9.2%).",
      Others: "General corporate sales and stationery represent stable recurring categories. Moderate growth of 5% is modeled without requiring major promo allocations."
    };
    const insightBox = document.getElementById('category-insight-text');
    if (insightBox) insightBox.innerText = categoryInsights[category] || "Steady category performance modeled.";
  };

  if (isOfflineMode) {
    const mockRes = {
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      categoryTrends: {
        Electronics: [43600, 52000, 68000, 59000, 75000, 82000],
        Fashion: [31100, 35000, 42000, 39000, 48000, 51000],
        'Home & Kitchen': [24900, 27000, 33000, 30000, 38000, 41000],
        Beauty: [12400, 14000, 18000, 16000, 20000, 22000],
        Others: [12400, 13500, 17500, 15000, 19500, 21000]
      },
      subCategories: {
        Electronics: [
          { name: 'Headphones', sales: 1245, revenue: 186750 },
          { name: 'Smart Watches', sales: 980, revenue: 147000 },
          { name: 'Speakers', sales: 870, revenue: 121800 },
          { name: 'Accessories', sales: 1200, revenue: 89000 }
        ],
        Fashion: [
          { name: 'Apparel', sales: 1100, revenue: 165000 },
          { name: 'Footwear', sales: 640, revenue: 96000 },
          { name: 'Accessories', sales: 400, revenue: 50445 }
        ],
        'Home & Kitchen': [
          { name: 'Cookware', sales: 812, revenue: 118000 },
          { name: 'Appliances', sales: 500, revenue: 82000 },
          { name: 'Decor', sales: 400, revenue: 49156 }
        ],
        Beauty: [
          { name: 'Cosmetics', sales: 500, revenue: 75000 },
          { name: 'Skincare', sales: 356, revenue: 49578 }
        ],
        Others: [
          { name: 'Office Supplies', sales: 500, revenue: 70000 },
          { name: 'Fitness Gear', sales: 357, revenue: 54578 }
        ]
      }
    };
    handleData(mockRes);
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/sales-analytics`);
      if (!res.ok) throw new Error('API down');
      const data = await res.json();
      handleData(data);
    } catch (err) {
      console.warn('API error in Sales Category, rendering simulation offline data', err);
      isOfflineMode = true; // Temporary offline fallback
      loadSalesCategoryDetails(category);
      isOfflineMode = false;
    }
  }
}

// ----------------- 3. CUSTOMER ANALYTICS -----------------
async function loadCustomerAnalyticsView() {
  const handleData = (data) => {
    const satVal = document.getElementById('cust-stat-satisfaction');
    if (satVal) satVal.innerText = `${data.customerSatisfaction} / 5.0`;
    
    const canvasAcq = document.getElementById('customerAcquisitionChart');
    if (canvasAcq && window.Chart) {
      const ctxAcq = canvasAcq.getContext('2d');
      if (appState.charts.custAcquisition) appState.charts.custAcquisition.destroy();

      appState.charts.custAcquisition = new Chart(ctxAcq, {
        type: 'line',
        data: {
          labels: data.months,
          datasets: [{
            label: 'New Customers Acquired',
            data: data.customerAcquisition,
            borderColor: '#f97316',
            backgroundColor: 'rgba(249, 115, 22, 0.1)',
            fill: true,
            tension: 0.3,
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { grid: { color: 'rgba(0,0,0,0.05)' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    const canvasLtv = document.getElementById('cohortValueChart');
    if (canvasLtv && window.Chart) {
      const ctxLtv = canvasLtv.getContext('2d');
      if (appState.charts.cohortValue) appState.charts.cohortValue.destroy();

      const segments = Object.keys(data.segmentLTV);
      const ltvVals = Object.values(data.segmentLTV);

      appState.charts.cohortValue = new Chart(ctxLtv, {
        type: 'bar',
        data: {
          labels: segments,
          datasets: [{
            label: 'Customer Lifetime Value ($)',
            data: ltvVals,
            backgroundColor: ['#2563eb', '#10b981', '#f97316', '#8b5cf6'],
            borderRadius: 4
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: 'rgba(0,0,0,0.05)' } },
            y: { grid: { display: false } }
          }
        }
      });
    }
  };

  if (isOfflineMode) {
    const mockRes = {
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      customerAcquisition: [120, 145, 190, 170, 220, 250],
      segmentLTV: { 'High Value': 1500, 'Medium Value': 650, 'Low Value': 200, 'Inactive': 50 },
      customerSatisfaction: 4.6
    };
    handleData(mockRes);
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/customer-analytics`);
      const data = await res.json();
      handleData(data);
    } catch (err) {
      console.error(err);
    }
  }
}

// ----------------- 4. REVENUE PREDICTION SIMULATOR -----------------
function loadPredictionSimulatorDefaults() {
  if (!window.Chart) return;
  const canvas = document.getElementById('predictionSimulationChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (appState.charts.predictionSim) appState.charts.predictionSim.destroy();

  const labels = appState.predictedRevenue.map(d => d.month);
  const data = appState.predictedRevenue.map(d => d.revenue);

  appState.charts.predictionSim = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Simulated Revenue Forecast ($)',
        data: data,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: '#8b5cf6'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { grid: { color: 'rgba(0,0,0,0.05)' } },
        x: { grid: { display: false } }
      }
    }
  });

  const fcVal = document.getElementById('sim-total-forecast-val');
  if (fcVal) fcVal.innerText = '$945,000';
  
  const peakVal = document.getElementById('sim-peak-month-val');
  if (peakVal) peakVal.innerText = 'Dec ($210,000)';
}

async function handlePredictionSimSubmit(e) {
  e.preventDefault();
  
  const mkt = parseInt(document.getElementById('slider-marketing').value);
  const disc = parseInt(document.getElementById('slider-discount').value);
  const seas = parseFloat(document.getElementById('slider-seasonality').value);
  const cat = document.getElementById('select-category-focus').value;

  const handlePredictResult = (result) => {
    const simChart = appState.charts.predictionSim;
    if (simChart) {
      simChart.data.labels = result.predictedRevenue.map(r => r.month);
      simChart.data.datasets[0].data = result.predictedRevenue.map(r => r.revenue);
      simChart.update();
    }

    let maxRevenue = 0;
    let maxMonth = '';
    result.predictedRevenue.forEach(r => {
      if (r.revenue > maxRevenue) {
        maxRevenue = r.revenue;
        maxMonth = r.month;
      }
    });

    const totForecastEl = document.getElementById('sim-total-forecast-val');
    if (totForecastEl) totForecastEl.innerText = '$' + result.totalForecast.toLocaleString();
    
    const peakMonthEl = document.getElementById('sim-peak-month-val');
    if (peakMonthEl) peakMonthEl.innerText = `${maxMonth} ($${maxRevenue.toLocaleString()})`;
    
    const summaryEl = document.getElementById('prediction-ai-summary-text');
    if (summaryEl) summaryEl.innerText = result.summary;

    appState.predictedRevenue = result.predictedRevenue;
    appState.categorySales = result.categorySales;
  };

  if (isOfflineMode) {
    const marketingMultiplier = 1 + ((mkt - 25000) / 25000) * 0.2;
    const discountMultiplier = 1 + (0.08 * (1 - Math.pow((disc - 15) / 15, 2)));
    const seasonalityMultiplier = seas;

    const baseForecast = [125000, 140000, 155000, 170000, 185000, 210000];
    const monthsList = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    let newPredicted = [{ month: 'Jun', revenue: 105000 }];
    let totalRevenueForecast = 105000;

    baseForecast.forEach((val, index) => {
      const month = monthsList[index];
      let monthFactor = 1.0;
      if (month === 'Nov') monthFactor = 1.15;
      if (month === 'Dec') monthFactor = 1.3;
      if (month === 'Jul') monthFactor = 0.95;

      let calculatedRev = Math.round(val * marketingMultiplier * discountMultiplier * seasonalityMultiplier * monthFactor);
      newPredicted.push({ month, revenue: calculatedRev });
      totalRevenueForecast += calculatedRev;
    });

    const targetCategorySales = appState.categorySales.map(c => {
      let pct = c.percentage;
      if (c.category === cat) {
        pct = Math.min(60, pct + 8);
      } else {
        pct = Math.max(5, pct - 2);
      }
      return {
        category: c.category,
        percentage: pct,
        sales: Math.round(appState.stats.totalSales * (pct / 100)),
        revenue: Math.round(totalRevenueForecast * (pct / 100))
      };
    });

    const totalPct = targetCategorySales.reduce((acc, c) => acc + c.percentage, 0);
    if (totalPct !== 100) {
      targetCategorySales[targetCategorySales.length - 1].percentage += (100 - totalPct);
    }

    let aiText = `Based on your predictive inputs:
    - Revenue is projected to reach $${newPredicted[newPredicted.length - 1].revenue.toLocaleString()} by December.
    - Recommended marketing budget efficiency is high; continuing this scale yields a projected growth of ${((totalRevenueForecast - 735000) / 735000 * 100).toFixed(1)}% compared to baseline.
    - Focusing on the ${cat} category increases its predicted quarterly revenue capture significantly.`;

    const mockPredictResult = {
      predictedRevenue: newPredicted,
      categorySales: targetCategorySales,
      summary: aiText,
      totalForecast: totalRevenueForecast
    };

    localDb.predictedRevenue = newPredicted;
    localDb.categorySales = targetCategorySales;

    handlePredictResult(mockPredictResult);
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marketingBudget: mkt, discountRate: disc, seasonality: seas, categoryFocus: cat })
      });
      const result = await res.json();
      if (res.ok) handlePredictResult(result);
    } catch (err) {
      console.error(err);
    }
  }
}

// ----------------- 5. PRODUCT PERFORMANCE CATALOG -----------------
async function loadProductsCatalog() {
  const renderTable = (productsList) => {
    const tbody = document.getElementById('full-products-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    productsList.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>#${p.id}</strong></td>
        <td>${p.name}</td>
        <td>${p.sales.toLocaleString()}</td>
        <td>$${p.revenue.toLocaleString()}</td>
        <td><span class="text-success">+${p.growth}%</span></td>
        <td>
          <div class="action-btn-group">
            <button class="btn-icon-sm edit-btn" onclick="editProduct(${p.id})">
              <i data-lucide="edit-2"></i>
            </button>
            <button class="btn-icon-sm delete-btn" onclick="deleteProduct(${p.id})">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
    createIconsSafe();
  };

  if (isOfflineMode) {
    renderTable(appState.products);
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/products`);
      const data = await res.json();
      appState.products = data;
      renderTable(appState.products);
    } catch (err) {
      console.error(err);
    }
  }
}

function openProductModal(prod = null) {
  const modal = document.getElementById('product-modal');
  if (!modal) return;
  const title = document.getElementById('product-modal-title');
  const form = document.getElementById('product-form');

  form.reset();
  
  if (prod) {
    title.innerText = 'Edit Product Details';
    document.getElementById('product-id').value = prod.id;
    document.getElementById('product-name').value = prod.name;
    document.getElementById('product-sales').value = prod.sales;
    document.getElementById('product-revenue').value = prod.revenue;
    document.getElementById('product-growth').value = prod.growth;
  } else {
    title.innerText = 'Register New Product Metric';
    document.getElementById('product-id').value = '';
  }

  modal.classList.remove('hide');
  createIconsSafe();
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  if (modal) modal.classList.add('hide');
}

async function handleProductFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('product-id').value;
  const name = document.getElementById('product-name').value;
  const sales = parseInt(document.getElementById('product-sales').value);
  const revenue = parseFloat(document.getElementById('product-revenue').value);
  const growth = parseFloat(document.getElementById('product-growth').value);

  const payload = { name, sales, revenue, growth };

  if (isOfflineMode) {
    if (id) {
      const idx = appState.products.findIndex(p => p.id === parseInt(id));
      if (idx !== -1) {
        const oldProd = appState.products[idx];
        appState.stats.totalSales = appState.stats.totalSales - oldProd.sales + sales;
        appState.stats.totalRevenue = appState.stats.totalRevenue - oldProd.revenue + revenue;
        appState.products[idx] = { id: parseInt(id), name, sales, revenue, growth };
      }
    } else {
      const newId = appState.products.length ? Math.max(...appState.products.map(p => p.id)) + 1 : 1;
      const newProduct = { id: newId, name, sales, revenue, growth };
      appState.products.push(newProduct);
      appState.stats.totalSales += sales;
      appState.stats.totalRevenue += revenue;
    }
    closeProductModal();
    loadProductsCatalog();
  } else {
    try {
      let res;
      if (id) {
        res = await fetch(`${API_BASE}/api/products/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_BASE}/api/products`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      const data = await res.json();
      if (res.ok) {
        closeProductModal();
        loadProductsCatalog();
        if (data.stats) appState.stats = data.stats;
      }
    } catch (err) {
      console.error(err);
    }
  }
}

window.editProduct = function(id) {
  const prod = appState.products.find(p => p.id === id);
  if (prod) openProductModal(prod);
};

window.deleteProduct = async function(id) {
  if (confirm('Are you sure you want to delete this product?')) {
    if (isOfflineMode) {
      const idx = appState.products.findIndex(p => p.id === id);
      if (idx !== -1) {
        const deleted = appState.products[idx];
        appState.stats.totalSales -= deleted.sales;
        appState.stats.totalRevenue -= deleted.revenue;
        appState.products.splice(idx, 1);
      }
      loadProductsCatalog();
    } else {
      try {
        const res = await fetch(`${API_BASE}/api/products/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (res.ok) {
          loadProductsCatalog();
          if (data.stats) appState.stats = data.stats;
        }
      } catch (err) {
        console.error(err);
      }
    }
  }
};

// ----------------- 6. TREND ANALYSIS -----------------
function loadTrendAnalysisDashboard() {
  const container = document.getElementById('large-heatmap-rows');
  if (!container) return;
  container.innerHTML = '';

  const metrics = Object.keys(appState.trendAnalysis.metrics);
  metrics.forEach(metric => {
    const row = document.createElement('div');
    row.className = 'heatmap-row';
    
    const label = document.createElement('div');
    label.className = 'heatmap-row-label';
    label.innerText = metric;
    row.appendChild(label);

    const values = appState.trendAnalysis.metrics[metric];
    values.forEach((val, idx) => {
      const cell = document.createElement('div');
      cell.className = 'heatmap-cell';
      const opacity = val / 100;
      cell.style.backgroundColor = `rgba(37, 99, 235, ${opacity})`;
      cell.title = `${metric} - ${appState.trendAnalysis.months[idx]}: ${val}%`;
      
      cell.addEventListener('click', () => {
        showLargeHeatmapInsight(metric, appState.trendAnalysis.months[idx], val);
      });

      row.appendChild(cell);
    });

    container.appendChild(row);
  });

  const canvas = document.getElementById('trendBarChart');
  if (canvas && window.Chart) {
    const ctx = canvas.getContext('2d');
    if (appState.charts.trendBar) appState.charts.trendBar.destroy();

    const months = appState.trendAnalysis.months;
    const datasets = Object.keys(appState.trendAnalysis.metrics).map((metric, i) => {
      const colors = ['#2563eb', '#10b981', '#f97316', '#8b5cf6'];
      return {
        label: metric,
        data: appState.trendAnalysis.metrics[metric],
        backgroundColor: colors[i],
        borderRadius: 4
      };
    });

    appState.charts.trendBar = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { grid: { color: 'rgba(0,0,0,0.05)' } },
          x: { grid: { display: false } }
        }
      }
    });
  }
}

function showLargeHeatmapInsight(metric, month, val) {
  const explanation = document.getElementById('correlation-explanation-text');
  if (!explanation) return;
  
  const insights = {
    'Revenue': `Revenue in ${month} reached a score index of ${val}%. Standard linear regression outputs a solid 0.85 correlation coefficient with marketing budget expenditures, proving that ad-campaign lifts are immediate.`,
    'Sales': `Sales volumes recorded at ${val}% value index. Cross-elasticity metrics point to higher category conversions when blended with 10% seasonal discounting policies.`,
    'Customers': `Active Customer engagement indexed at ${val}%. Loyalty reward prompts run during this cycle reduced inactive churn rates by 2.4% overall.`,
    'Profit': `Net margins achieved a score of ${val}%. Cost-of-goods-sold optimization in supply lines kept relative overhead stable during this seasonal shift.`
  };

  explanation.innerHTML = `<strong>${metric} Analysis (${month}):</strong> ${insights[metric] || 'Stable correlation index analyzed.'}`;
}

// ----------------- 7. REPORTS GENERATION -----------------
async function handleReportGenerateSubmit(e) {
  e.preventDefault();

  const category = document.getElementById('report-category').value;
  const format = document.getElementById('report-format').value;
  const previewBox = document.getElementById('report-preview-container');

  if (isOfflineMode) {
    let reportData = [];
    if (category === 'all') {
      reportData = appState.categorySales.map(c => ({
        Category: c.category,
        SharePercentage: c.percentage + '%',
        TotalSalesVolume: c.sales,
        TotalRevenueGenerated: '$' + c.revenue.toLocaleString()
      }));
    } else {
      const filtered = appState.categorySales.find(c => c.category.toLowerCase() === category.toLowerCase());
      if (filtered) {
        reportData.push({
          Category: filtered.category,
          SharePercentage: filtered.percentage + '%',
          TotalSalesVolume: filtered.sales,
          TotalRevenueGenerated: '$' + filtered.revenue.toLocaleString()
        });
      }
    }

    const payload = {
      title: `Intelligent Business Predictive Analysis Report - ${category.toUpperCase()}`,
      timestamp: new Date().toISOString(),
      business: appState.settings.businessName,
      summary: reportData
    };

    if (format === 'csv') {
      const headers = Object.keys(reportData[0] || {}).join(',');
      const rows = reportData.map(row => Object.values(row).join(',')).join('\n');
      const csvContent = `${headers}\n${rows}`;
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BizPredict_Report_${category}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      
      previewBox.innerHTML = `<span style="color:#10b981;">CSV compilation successfully completed! Your spreadsheet download has started automatically.</span>`;
    } else {
      previewBox.innerText = JSON.stringify(payload, null, 2);
    }
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/reports/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, reportType: format })
      });

      if (format === 'csv') {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `BizPredict_Report_${category}_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        previewBox.innerHTML = `<span style="color:#10b981;">CSV download started successfully.</span>`;
      } else {
        const data = await res.json();
        previewBox.innerText = JSON.stringify(data, null, 2);
      }
    } catch (err) {
      console.error(err);
      previewBox.innerText = 'Failed to compile report.';
    }
  }
}

// ----------------- 8. ALERTS SYSTEM -----------------
async function loadAlertsTab() {
  const renderAlerts = (alertsList) => {
    const container = document.getElementById('alerts-list-container');
    if (!container) return;
    container.innerHTML = '';

    if (alertsList.length === 0) {
      container.innerHTML = '<p class="text-muted">No active business alerts logged.</p>';
      return;
    }

    alertsList.forEach(alt => {
      const card = document.createElement('div');
      card.className = `alert-item-card type-${alt.type} ${alt.read ? '' : 'unread'}`;
      
      let icon = 'alert-triangle';
      let iconColor = 'warning';
      if (alt.type === 'success') { icon = 'check-circle'; iconColor = 'success'; }
      if (alt.type === 'info') { icon = 'info'; iconColor = 'info'; }

      card.innerHTML = `
        <div class="alert-meta">
          <div class="alert-indicator-icon ${iconColor}">
            <i data-lucide="${icon}"></i>
          </div>
          <div class="alert-details">
            <h5>${alt.title}</h5>
            <p>${alt.message}</p>
            <div class="alert-date">Logged: ${alt.date}</div>
          </div>
        </div>
        <div>
          ${alt.read ? '<span class="text-muted" style="font-size:12px;">Cleared</span>' : `<button class="btn-secondary" onclick="acknowledgeAlert('${alt.id}')">Acknowledge</button>`}
        </div>
      `;
      container.appendChild(card);
    });

    createIconsSafe();
  };

  if (isOfflineMode) {
    renderAlerts(localDb.alerts);
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/alerts`);
      const data = await res.json();
      renderAlerts(data);
    } catch (err) {
      console.error(err);
    }
  }
}

window.acknowledgeAlert = async function(id) {
  if (isOfflineMode) {
    const alertItem = localDb.alerts.find(a => a.id === id);
    if (alertItem) alertItem.read = true;
    const unreadCount = localDb.alerts.filter(a => !a.read).length;
    updateAlertBadges(unreadCount);
    loadAlertsTab();
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/alerts/${id}/acknowledge`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        loadAlertsTab();
        updateAlertBadges(data.alertsCount);
      }
    } catch (err) {
      console.error(err);
    }
  }
};

async function handleDismissAllAlerts() {
  if (isOfflineMode) {
    localDb.alerts.forEach(a => a.read = true);
    updateAlertBadges(0);
    loadAlertsTab();
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/alerts`);
      const alertsList = await res.json();
      for (let alt of alertsList) {
        if (!alt.read) {
          await fetch(`${API_BASE}/api/alerts/${alt.id}/acknowledge`, { method: 'POST' });
        }
      }
      loadAlertsTab();
      updateAlertBadges(0);
    } catch (err) {
      console.error(err);
    }
  }
}

function updateAlertBadges(count) {
  appState.alertsCount = count;
  const headerBadge = document.getElementById('alerts-header-badge');
  const sidebarBadge = document.getElementById('alerts-sidebar-badge');

  if (headerBadge) {
    if (count > 0) {
      headerBadge.classList.remove('hide');
    } else {
      headerBadge.classList.add('hide');
    }
  }

  if (sidebarBadge) {
    if (count > 0) {
      sidebarBadge.innerText = count;
      sidebarBadge.classList.remove('hide');
    } else {
      sidebarBadge.classList.add('hide');
    }
  }
}

// ----------------- 9. SETTINGS MANAGEMENT -----------------
function loadSettingsTab() {
  document.getElementById('settings-business-name').value = appState.settings.businessName;
  document.getElementById('settings-growth-target').value = appState.settings.targetGrowth;
  document.getElementById('settings-margin-target').value = appState.settings.targetMargin;
  document.getElementById('settings-currency').value = appState.settings.currency;
  document.getElementById('settings-notifications').checked = appState.settings.notificationsEnabled;
  
  const lightBtn = document.getElementById('theme-light-btn');
  const darkBtn = document.getElementById('theme-dark-btn');

  if (appState.settings.darkMode) {
    if (darkBtn) darkBtn.classList.add('active');
    if (lightBtn) lightBtn.classList.remove('active');
  } else {
    if (lightBtn) lightBtn.classList.add('active');
    if (darkBtn) darkBtn.classList.remove('active');
  }
}

async function handleSettingsSubmit(e) {
  e.preventDefault();

  const businessName = document.getElementById('settings-business-name').value;
  const targetGrowth = parseInt(document.getElementById('settings-growth-target').value);
  const targetMargin = parseInt(document.getElementById('settings-margin-target').value);
  const currency = document.getElementById('settings-currency').value;
  const notificationsEnabled = document.getElementById('settings-notifications').checked;
  const darkMode = document.body.classList.contains('dark-mode');

  const payload = { businessName, targetGrowth, targetMargin, currency, notificationsEnabled, darkMode };

  if (isOfflineMode) {
    appState.settings = payload;
    localDb.systemSettings = payload;
    appState.stats.profitMargin = targetMargin;
    const brandNameEl = document.querySelector('.brand-name');
    if (brandNameEl) brandNameEl.innerText = businessName.substring(0, 15);
    alert('System settings updated successfully!');
    navigateToTab('dashboard');
  } else {
    try {
      const res = await fetch(`${API_BASE}/api/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        appState.settings = await res.json();
        alert('Configurations updated on Express backend!');
        const brandNameEl = document.querySelector('.brand-name');
        if (brandNameEl) brandNameEl.innerText = appState.settings.businessName.substring(0, 15);
        
        const overviewRes = await fetch(`${API_BASE}/api/dashboard-overview`);
        const overviewData = await overviewRes.json();
        appState.stats = overviewData.stats;
      }
    } catch (err) {
      console.error(err);
    }
  }
}

function toggleTheme(isDark, saveToBackend = true) {
  const lightBtn = document.getElementById('theme-light-btn');
  const darkBtn = document.getElementById('theme-dark-btn');

  if (isDark) {
    document.body.classList.add('dark-mode');
    document.body.classList.remove('light-mode');
    if (darkBtn) darkBtn.classList.add('active');
    if (lightBtn) lightBtn.classList.remove('active');
  } else {
    document.body.classList.add('light-mode');
    document.body.classList.remove('dark-mode');
    if (lightBtn) lightBtn.classList.add('active');
    if (darkBtn) darkBtn.classList.remove('active');
  }

  appState.settings.darkMode = isDark;

  if (saveToBackend && appState.isLoggedIn && !isOfflineMode) {
    fetch(`${API_BASE}/api/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appState.settings)
    }).catch(err => console.error(err));
  }
}
