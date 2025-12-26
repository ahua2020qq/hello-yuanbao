const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ 
    headless: false,
    channel: 'msedge'
  });
  
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // 监听网络请求
  page.on('response', response => {
    const url = response.url();
    const status = response.status();
    if (url.includes('/api/auth/login')) {
      console.log(`🔍 登录API响应: ${status}`);
      response.text().then(text => {
        console.log(`登录响应内容: ${text.substring(0, 200)}`);
      });
    }
  });
  
  try {
    console.log('🔍 详细调试登录过程');
    
    // 1. 导航到首页
    console.log('1. 导航到首页...');
    await page.goto('http://localhost:3000/');
    await page.waitForTimeout(3000);
    
    // 2. 检查初始状态
    console.log('2. 检查初始页面状态...');
    const initialHtml = await page.content();
    console.log('页面包含"登录"文本:', initialHtml.includes('登录'));
    console.log('页面包含"用户"文本:', initialHtml.includes('用户'));
    
    // 3. 点击登录按钮
    console.log('3. 点击登录按钮...');
    await page.click('text=登录');
    await page.waitForTimeout(2000);
    
    // 4. 检查登录表单是否出现
    console.log('4. 检查登录表单...');
    const emailInput = await page.$('input[type="email"], input[name="email"]');
    const passwordInput = await page.$('input[type="password"], input[name="password"]');
    const submitButton = await page.$('button[type="submit"]');
    
    console.log(`邮箱输入框: ${emailInput ? '找到' : '未找到'}`);
    console.log(`密码输入框: ${passwordInput ? '找到' : '未找到'}`);
    console.log(`提交按钮: ${submitButton ? '找到' : '未找到'}`);
    
    if (emailInput && passwordInput && submitButton) {
      // 5. 填写登录表单
      console.log('5. 填写登录表单...');
      await emailInput.fill('admin@kaiyuantoutiao.com');
      await passwordInput.fill('Admin1234');
      
      // 6. 提交表单
      console.log('6. 提交登录表单...');
      await submitButton.click();
      
      // 7. 等待并检查登录结果
      console.log('7. 等待登录响应...');
      
      // 等待更长时间并多次检查
      for (let i = 0; i < 10; i++) {
        await page.waitForTimeout(1000);
        
        // 检查用户头像
        const avatar = await page.$('img[alt*="用户"]');
        if (avatar) {
          console.log(`✅ 登录成功！用户头像在第 ${i + 1} 秒后出现`);
          
          // 检查localStorage
          const token = await page.evaluate(() => localStorage.getItem('token'));
          const userInfo = await page.evaluate(() => localStorage.getItem('userInfo'));
          
          console.log(`Token: ${token ? '存在' : '不存在'}`);
          console.log(`用户信息: ${userInfo ? '存在' : '不存在'}`);
          
          // 测试个人主页访问
          console.log('8. 测试个人主页访问...');
          await avatar.click();
          await page.waitForTimeout(2000);
          
          const profileOption = await page.$('text=个人主页');
          if (profileOption) {
            await profileOption.click();
            await page.waitForTimeout(3000);
            
            // 检查个人主页内容
            const profileTitle = await page.$('h1, h2');
            if (profileTitle) {
              const titleText = await profileTitle.textContent();
              console.log(`✅ 个人主页标题: "${titleText}"`);
            }
            
            // 截图保存
            await page.screenshot({ path: 'login-success.png' });
            console.log('📸 登录成功截图已保存');
          }
          
          return;
        }
        
        // 检查是否有错误消息
        const errorMsg = await page.$('text=错误,text=失败,text=invalid');
        if (errorMsg) {
          const errorText = await errorMsg.textContent();
          console.log(`❌ 登录错误: ${errorText}`);
          break;
        }
      }
      
      console.log('❌ 登录超时：用户头像未在10秒内出现');
      
    } else {
      console.log('❌ 登录表单元素不完整');
    }
    
  } catch (error) {
    console.error('❌ 调试过程中出现错误:', error);
  }
  
  // 截图保存当前状态
  await page.screenshot({ path: 'login-debug.png' });
  console.log('📸 调试截图已保存');
  
  console.log('🔍 调试完成，请检查截图和浏览器状态');
})();