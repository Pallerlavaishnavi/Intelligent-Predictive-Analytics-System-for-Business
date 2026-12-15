const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Serve static frontend files from root directory
app.use(express.static(__dirname));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'DATA.html'));
});

// Mock In-Memory Database
let dashboardStats = {
  totalRevenue: 1245780,
  revenueGrowth: 12.5,
  totalSales: 8562,
  salesGrowth: 8.3,
  totalCustomers: 3265,
  customersGrowth: 5.2,
  profitMargin: 23.6,
  profitMarginGrowth: 3.1
};

let actualRevenue = [
  { month: 'Jan', revenue: 95000 },
  { month: 'Feb', revenue: 90000 },
  { month: 'Mar', revenue: 110000 },
  { month: 'Apr', revenue: 95000 },
  { month: 'May', revenue: 120000 },
  { month: 'Jun', revenue: 105000 }
];

let predictedRevenue = [
  { month: 'Jun', revenue: 105000 },
  { month: 'Jul', revenue: 125000 },
  { month: 'Aug', revenue: 140000 },
  { month: 'Sep', revenue: 155000 },
  { month: 'Oct', revenue: 170000 },
  { month: 'Nov', revenue: 185000 },
  { month: 'Dec', revenue: 210000 }
];

let categorySales = [
  { category: 'Electronics', percentage: 35, sales: 2997, revenue: 436023 },
  { category: 'Fashion', percentage: 25, sales: 2140, revenue: 311445 },
  { category: 'Home & Kitchen', percentage: 20, sales: 1712, revenue: 249156 },
  { category: 'Beauty', percentage: 10, sales: 856, revenue: 124578 },
  { category: 'Others', percentage: 10, sales: 857, revenue: 124578 }
];

let products = [
  { id: 1, name: 'Wireless Headphones', sales: 1245, revenue: 186750, growth: 15.3 },
  { id: 2, name: 'Smart Watch', sales: 980, revenue: 147000, growth: 11.2 },
  { id: 3, name: 'Bluetooth Speaker', sales: 870, revenue: 121800, growth: 9.8 },
  { id: 4, name: 'Gaming Mouse', sales: 760, revenue: 98700, growth: 8.1 },
  { id: 5, name: 'LED Monitor', sales: 690, revenue: 89700, growth: 6.7 }
];

let customerSegmentation = [
  { segment: 'High Value', percentage: 40, count: 1306 },
  { segment: 'Medium Value', percentage: 30, count: 979 },
  { segment: 'Low Value', percentage: 20, count: 653 },
  { segment: 'Inactive', percentage: 10, count: 327 }
];

let trendAnalysis = {
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
  metrics: {
    'Revenue': [40, 50, 70, 60, 80],
    'Sales': [30, 45, 60, 55, 75],
    'Customers': [25, 35, 50, 45, 65],
    'Profit': [35, 40, 65, 50, 70]
  }
};

let alerts = [
  { id: 'alt-1', title: 'High Churn Risk', message: 'Inactive segment in Fashion has increased by 4% this month.', type: 'warning', date: '2026-06-19', read: false },
  { id: 'alt-2', title: 'Electronics Demand Peak', message: 'Wireless Headphones sales are exceeding inventory forecast by 25%.', type: 'info', date: '2026-06-18', read: false },
  { id: 'alt-3', title: 'Target Accomplished', message: 'Revenue target for Q2 exceeded by 8.2% ahead of schedule.', type: 'success', date: '2026-06-17', read: false }
];

let systemSettings = {
  businessName: 'BizPredict Corp',
  targetGrowth: 15,
  targetMargin: 25,
  currency: 'USD',
  notificationsEnabled: true,
  darkMode: false
};

// API Endpoints

// Authentication API
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  // Simple mock login validation
  if (username === 'admin' && password === 'admin123') {
    res.json({ success: true, user: { name: 'Admin User', role: 'Administrator' } });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials. Use admin / admin123' });
  }
});

// Dashboard Overview Data
app.get('/api/dashboard-overview', (req, res) => {
  res.json({
    stats: dashboardStats,
    actualRevenue,
    predictedRevenue,
    categorySales,
    products,
    customerSegmentation,
    trendAnalysis,
    alertsCount: alerts.filter(a => !a.read).length
  });
});

// Sales Analytics Detail API
app.get('/api/sales-analytics', (req, res) => {
  // Return trend data per category for detailed view
  const categoryTrends = {
    Electronics: [43600, 52000, 68000, 59000, 75000, 82000],
    Fashion: [31100, 35000, 42000, 39000, 48000, 51000],
    'Home & Kitchen': [24900, 27000, 33000, 30000, 38000, 41000],
    Beauty: [12400, 14000, 18000, 16000, 20000, 22000],
    Others: [12400, 13500, 17500, 15000, 19500, 21000]
  };

  const subCategories = {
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
  };

  res.json({
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    categoryTrends,
    subCategories,
    categorySales
  });
});

// Customer Analytics Detail API
app.get('/api/customer-analytics', (req, res) => {
  const customerAcquisition = [120, 145, 190, 170, 220, 250]; // Jan - Jun
  const segmentLTV = {
    'High Value': 1500,
    'Medium Value': 650,
    'Low Value': 200,
    'Inactive': 50
  };

  res.json({
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    customerAcquisition,
    customerSegmentation,
    segmentLTV,
    customerSatisfaction: 4.6
  });
});

// Predictive Modeling API
app.post('/api/predict', (req, res) => {
  const { marketingBudget, discountRate, seasonality, categoryFocus } = req.body;

  // Simple predictive algorithms:
  // Base revenue starting from June's revenue (105,000)
  // Let's compute prediction multiplier based on variables:
  // - Marketing Budget (base = 25000): every additional 5000 increases revenue by 4%
  const marketingMultiplier = 1 + ((marketingBudget - 25000) / 25000) * 0.2;
  
  // - Discount Rate (base = 10%): up to 15% is optimal (elasticity = 0.5), beyond 20% it lowers total revenue value
  // Let's model: optimal at 15%. Max benefit +8%.
  const discountMultiplier = 1 + (0.08 * (1 - Math.pow((discountRate - 15) / 15, 2)));

  // - Seasonality (slider 0.8 - 1.5): direct scale
  const seasonalityMultiplier = parseFloat(seasonality) || 1.0;

  // Let's generate predicted revenue for July - December
  const baseForecast = [125000, 140000, 155000, 170000, 185000, 210000];
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  let newPredicted = [{ month: 'Jun', revenue: 105000 }];
  let totalRevenueForecast = 105000;

  baseForecast.forEach((val, index) => {
    // Add seasonal variations
    const month = months[index];
    let monthFactor = 1.0;
    if (month === 'Nov') monthFactor = 1.15; // Holiday boost
    if (month === 'Dec') monthFactor = 1.3;  // End of year peak
    if (month === 'Jul') monthFactor = 0.95; // Summer slowdown

    let calculatedRev = Math.round(val * marketingMultiplier * discountMultiplier * seasonalityMultiplier * monthFactor);
    newPredicted.push({ month, revenue: calculatedRev });
    totalRevenueForecast += calculatedRev;
  });

  // Calculate new statistics
  const targetCategorySales = categorySales.map(c => {
    let pct = c.percentage;
    if (c.category === categoryFocus) {
      pct = Math.min(60, pct + 8);
    } else {
      pct = Math.max(5, pct - 2);
    }
    return {
      category: c.category,
      percentage: pct,
      sales: Math.round(dashboardStats.totalSales * (pct / 100)),
      revenue: Math.round(totalRevenueForecast * (pct / 100))
    };
  });

  // Keep total category share exact (adjusting any rounding issues on Others)
  const totalPct = targetCategorySales.reduce((acc, c) => acc + c.percentage, 0);
  if (totalPct !== 100) {
    targetCategorySales[targetCategorySales.length - 1].percentage += (100 - totalPct);
  }

  // Create customized AI prediction text summary
  let aiText = `Based on your predictive inputs:
  - Revenue is projected to reach $${newPredicted[newPredicted.length - 1].revenue.toLocaleString()} by December.
  - Recommended marketing budget efficiency is high; continuing this scale yields a projected growth of ${((totalRevenueForecast - 735000) / 735000 * 100).toFixed(1)}% compared to baseline.
  - Focusing on the ${categoryFocus} category increases its predicted quarterly revenue capture significantly.`;

  res.json({
    predictedRevenue: newPredicted,
    categorySales: targetCategorySales,
    summary: aiText,
    totalForecast: totalRevenueForecast
  });
});

// Product CRUD APIs
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/api/products', (req, res) => {
  const { name, sales, revenue, growth } = req.body;
  if (!name || isNaN(sales) || isNaN(revenue) || isNaN(growth)) {
    return res.status(400).json({ error: 'Invalid product details. Check types.' });
  }

  const newProduct = {
    id: products.length ? Math.max(...products.map(p => p.id)) + 1 : 1,
    name,
    sales: parseInt(sales),
    revenue: parseFloat(revenue),
    growth: parseFloat(growth)
  };

  products.push(newProduct);

  // Dynamically update dashboard stats
  dashboardStats.totalSales += newProduct.sales;
  dashboardStats.totalRevenue += newProduct.revenue;

  res.status(201).json({ product: newProduct, stats: dashboardStats });
});

app.put('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { name, sales, revenue, growth } = req.body;

  const productIndex = products.findIndex(p => p.id === id);
  if (productIndex === -1) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const oldProduct = products[productIndex];
  
  // Update totals
  dashboardStats.totalSales = dashboardStats.totalSales - oldProduct.sales + parseInt(sales);
  dashboardStats.totalRevenue = dashboardStats.totalRevenue - oldProduct.revenue + parseFloat(revenue);

  products[productIndex] = {
    id,
    name: name || oldProduct.name,
    sales: parseInt(sales),
    revenue: parseFloat(revenue),
    growth: parseFloat(growth)
  };

  res.json({ product: products[productIndex], stats: dashboardStats });
});

app.delete('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const productIndex = products.findIndex(p => p.id === id);
  if (productIndex === -1) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const deletedProduct = products[productIndex];
  dashboardStats.totalSales -= deletedProduct.sales;
  dashboardStats.totalRevenue -= deletedProduct.revenue;

  products.splice(productIndex, 1);

  res.json({ success: true, stats: dashboardStats });
});

// Alerts APIs
app.get('/api/alerts', (req, res) => {
  res.json(alerts);
});

app.post('/api/alerts/:id/acknowledge', (req, res) => {
  const { id } = req.params;
  const alert = alerts.find(a => a.id === id);
  if (alert) {
    alert.read = true;
    res.json({ success: true, alertsCount: alerts.filter(a => !a.read).length });
  } else {
    res.status(404).json({ error: 'Alert not found.' });
  }
});

// Settings APIs
app.get('/api/settings', (req, res) => {
  res.json(systemSettings);
});

app.post('/api/settings', (req, res) => {
  const { businessName, targetGrowth, targetMargin, currency, notificationsEnabled, darkMode } = req.body;
  
  systemSettings = {
    businessName: businessName || systemSettings.businessName,
    targetGrowth: Number(targetGrowth) || systemSettings.targetGrowth,
    targetMargin: Number(targetMargin) || systemSettings.targetMargin,
    currency: currency || systemSettings.currency,
    notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : systemSettings.notificationsEnabled,
    darkMode: darkMode !== undefined ? darkMode : systemSettings.darkMode
  };

  // Adjust dashboard margins based on changes
  dashboardStats.profitMargin = systemSettings.targetMargin;

  res.json(systemSettings);
});

// Reports Generation API
app.post('/api/reports/generate', (req, res) => {
  const { category, reportType } = req.body;
  
  let reportData = [];
  if (category === 'all') {
    reportData = categorySales.map(c => ({
      Category: c.category,
      SharePercentage: c.percentage + '%',
      TotalSalesVolume: c.sales,
      TotalRevenueGenerated: '$' + c.revenue.toLocaleString()
    }));
  } else {
    const filtered = categorySales.find(c => c.category.toLowerCase() === category.toLowerCase());
    if (filtered) {
      reportData.push({
        Category: filtered.category,
        SharePercentage: filtered.percentage + '%',
        TotalSalesVolume: filtered.sales,
        TotalRevenueGenerated: '$' + filtered.revenue.toLocaleString()
      });
    }
  }

  if (reportType === 'csv') {
    // Generate CSV string
    const headers = Object.keys(reportData[0] || {}).join(',');
    const rows = reportData.map(row => Object.values(row).join(',')).join('\n');
    const csvContent = `${headers}\n${rows}`;
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=predictive_analysis_report.csv');
    return res.send(csvContent);
  }

  // Default JSON response
  res.json({
    title: `Intelligent Business Predictive Analysis Report - ${category.toUpperCase()}`,
    timestamp: new Date().toISOString(),
    business: systemSettings.businessName,
    summary: reportData
  });
});

app.listen(PORT, () => {
  console.log(`BizPredict Backend Server running on port ${PORT}`);
});
