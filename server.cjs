require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// 增强CORS配置
app.use(cors({
  origin: '*', // 允许所有来源（生产环境应限制为具体域名）
  methods: ['POST', 'GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(bodyParser.json());

// 邮件传输配置（QQ邮箱示例）
const transporter = nodemailer.createTransport({
  service: 'qq',
  auth: {
    user: process.env.EMAIL_USER, // 你的QQ邮箱
    pass: process.env.EMAIL_PASS  // QQ邮箱授权码（非密码）
  }
});

// 购物车提交接口（匹配前端路径）
app.post('/api/cart/submit', async (req, res) => {
  try {
    console.log('收到购物车数据:', req.body); // 调试日志

    const items = req.body; // 直接接收前端传来的数组

    // 验证数据格式
    if (!Array.isArray(items)) {
      return res.status(400).json({ 
        error: '无效数据格式，期望购物车商品数组' 
      });
    }

    if (items.length === 0) {
      return res.status(400).json({ error: '购物车为空' });
    }

    // 生成订单ID
    const orderId = 'ORD-' + Date.now();

    // 构建邮件内容
    const mailContent = `
      <h1>新订单 #${orderId}</h1>
      <p>下单时间: ${new Date().toLocaleString()}</p>
      <h2>订单详情 (共 ${items.length} 件商品)</h2>
      <table border="1" cellpadding="5" cellspacing="0">
        <thead>
          <tr>
            <th>商品名称</th>
            <th>数量</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(item => `
            <tr>
              <td>${item.name || '未命名商品'}</td>
              <td>${item.quantity || 1}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    // 发送邮件
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // 发给自己（实际项目可配置管理员邮箱）
      subject: `新订单通知 - ${orderId}`,
      html: mailContent
    });

    // 成功响应
    res.json({
      success: true,
      message: '订单提交成功',
      orderId: orderId,
      itemCount: items.length
    });

  } catch (error) {
    console.error('订单处理失败:', error);
    res.status(500).json({ 
      error: '服务器处理订单时出错',
      details: error.message 
    });
  }
});

// 健康检查端点
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    server: 'Food Order Server',
    timestamp: new Date().toISOString()
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🟢 服务器已启动`);
  console.log(`▸ 本地访问: http://localhost:${PORT}`);
  console.log(`▸ 购物车提交端点: POST /api/cart/submit`);
  console.log(`▸ 健康检查端点: GET /api/health`);
});