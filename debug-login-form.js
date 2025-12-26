const { chromium } = require('playwright');

async function debugLoginForm() {
  let browser;
  try {
    browser = await chromium.launch({ 
      headless: false,
      channel: 'msedge'
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    console.log('导航到页面...');
    await page.goto('http://localhost:3000/');
    await page.waitForTimeout(2000);
    
    // 点击登录按钮
    console.log('点击登录按钮...');
    const loginButton = page.locator('button:has-text("登录")').first();
    await loginButton.click();
    await page.waitForTimeout(1000);
    
    // 检查登录表单结构
    console.log('\n=== 登录表单结构分析 ===');
    
    // 查找表单
    const forms = await page.locator('form').all();
    console.log('页面表单数量:', forms.length);
    
    for (let i = 0; i < forms.length; i++) {
      const form = forms[i];
      const formHTML = await form.innerHTML();
      console.log(`\n表单 ${i} HTML片段:`);
      console.log(formHTML.substring(0, 500));
    }
    
    // 检查输入框
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();
    
    console.log('\n邮箱输入框是否存在:', await emailInput.isVisible());
    console.log('密码输入框是否存在:', await passwordInput.isVisible());
    
    if (await emailInput.isVisible()) {
      // 填写表单
      await emailInput.fill('admin@kaiyuantoutiao.com');
      await passwordInput.fill('Admin1234');
      
      console.log('表单已填写，准备提交...');
      
      // 检查提交按钮
      const submitButtons = await page.locator('button[type="submit"], input[type="submit"]').all();
      console.log('提交按钮数量:', submitButtons.length);
      
      for (let i = 0; i < submitButtons.length; i++) {
        const button = submitButtons[i];
        const text = await button.textContent();
        const type = await button.getAttribute('type');
        console.log(`提交按钮 ${i}: text="${text}", type="${type}"`);
      }
      
      // 监听网络请求
      page.on('request', request => {
        if (request.url().includes('/auth/login') || request.url().includes('/api')) {
          console.log('网络请求:', request.method(), request.url());
        }
      });
      
      page.on('response', async response => {
        if (response.url().includes('/auth/login') || response.url().includes('/api')) {
          console.log('网络响应:', response.status(), response.url());
          
          // 如果是登录响应，检查响应内容
          if (response.url().includes('/auth/login')) {
            try {
              const responseBody = await response.text();
              console.log('登录响应内容:', responseBody);
            } catch (error) {
              console.log('无法读取响应内容:', error.message);
            }
          }
        }
      });
      
      // 尝试提交表单
      console.log('\n尝试提交表单...');
      
      // 方法1：直接点击提交按钮
      const submitButton = page.locator('button[type="submit"]').first();
      if (await submitButton.isVisible()) {
        console.log('找到提交按钮，点击...');
        await submitButton.click();
        await page.waitForTimeout(3000);
      }
      
      // 检查登录结果
      const userAvatar = page.locator('img[alt*="用户"], img[alt*="avatar"]').first();
      if (await userAvatar.isVisible()) {
        console.log('✅ 登录成功！');
      } else {
        console.log('❌ 登录失败');
        
        // 检查错误信息
        const errors = await page.locator('.error, .text-red-500, .alert').all();
        for (let i = 0; i < errors.length; i++) {
          const error = errors[i];
          const text = await error.textContent();
          console.log(`错误信息 ${i}:`, text);
        }
      }
    }
    
  } catch (error) {
    console.error('调试过程中出现错误:', error);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

debugLoginForm().catch(console.error);