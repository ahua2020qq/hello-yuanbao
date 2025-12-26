const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ 
    headless: false,
    channel: 'msedge'
  });
  
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // 监听所有网络请求
  page.on('response', response => {
    const url = response.url();
    const status = response.status();
    if (url.includes('/api/') && status !== 200) {
      console.log(`API响应: ${url} - 状态: ${status}`);
    }
  });
  
  try {
    console.log('1. 导航到首页...');
    await page.goto('http://localhost:3000/');
    await page.waitForTimeout(3000);
    
    // 检查初始状态
    console.log('2. 检查页面初始状态...');
    const initialLoginButton = await page.$('text=登录');
    const initialAvatar = await page.$('img[alt*="用户"]');
    console.log(`初始状态 - 登录按钮: ${initialLoginButton ? '存在' : '不存在'}, 用户头像: ${initialAvatar ? '存在' : '不存在'}`);
    
    if (initialLoginButton) {
      console.log('3. 点击登录按钮...');
      await initialLoginButton.click();
      await page.waitForTimeout(2000);
      
      // 检查登录弹窗是否出现
      const loginModal = await page.$('[role="dialog"], .modal, .login-form');
      console.log(`登录弹窗: ${loginModal ? '出现' : '未出现'}`);
      
      // 获取所有表单元素
      const emailInputs = await page.$$('input[type="email"], input[name="email"], #email');
      const passwordInputs = await page.$$('input[type="password"], input[name="password"], #password');
      const submitButtons = await page.$$('button[type="submit"], button:has-text("登录")');
      
      console.log(`找到 ${emailInputs.length} 个邮箱输入框, ${passwordInputs.length} 个密码输入框, ${submitButtons.length} 个提交按钮`);
      
      if (emailInputs.length > 0 && passwordInputs.length > 0 && submitButtons.length > 0) {
        console.log('4. 填写登录表单...');
        
        // 使用第一个找到的输入框
        await emailInputs[0].fill('admin@kaiyuantoutiao.com');
        await passwordInputs[0].fill('Admin1234');
        
        console.log('5. 提交表单...');
        
        // 尝试多种提交方式
        await submitButtons[0].click();
        
        console.log('6. 等待登录响应...');
        await page.waitForTimeout(5000);
        
        // 检查登录结果
        console.log('7. 检查登录结果...');
        
        // 检查是否有成功消息
        const successMessages = await page.$$('text=登录成功,text=欢迎,text=成功');
        console.log(`成功消息: ${successMessages.length} 个`);
        
        // 检查用户头像是否出现
        const newAvatar = await page.$('img[alt*="用户"]');
        console.log(`登录后用户头像: ${newAvatar ? '出现' : '未出现'}`);
        
        // 检查localStorage
        const localStorage = await page.evaluate(() => {
          return JSON.stringify(window.localStorage, null, 2);
        });
        console.log('localStorage内容:', localStorage);
        
        // 检查页面URL变化
        const currentUrl = page.url();
        console.log(`当前URL: ${currentUrl}`);
        
        // 检查页面标题
        const title = await page.title();
        console.log(`页面标题: ${title}`);
        
        if (newAvatar) {
          console.log('✅ 登录成功！');
          
          console.log('8. 测试个人主页访问...');
          await newAvatar.click();
          await page.waitForTimeout(2000);
          
          // 查找个人主页选项
          const profileOptions = await page.$$('text=个人主页,text=个人资料,text=Profile');
          console.log(`个人主页选项: ${profileOptions.length} 个`);
          
          if (profileOptions.length > 0) {
            await profileOptions[0].click();
            await page.waitForTimeout(3000);
            
            // 检查个人主页内容
            const profileContent = await page.$('h1, h2, .profile, [data-testid="profile"]');
            console.log(`个人主页内容: ${profileContent ? '加载成功' : '加载失败'}`);
          }
        } else {
          console.log('❌ 登录失败，用户头像未出现');
          
          // 截图保存当前状态
          await page.screenshot({ path: 'login-failed.png' });
          console.log('❌ 登录失败截图已保存为 login-failed.png');
        }
        
      } else {
        console.log('❌ 未找到完整的登录表单元素');
      }
    } else {
      console.log('❌ 未找到登录按钮');
    }
    
  } catch (error) {
    console.error('测试过程中出现错误:', error);
  }
  
  console.log('测试完成，保持浏览器打开以供检查...');
})();