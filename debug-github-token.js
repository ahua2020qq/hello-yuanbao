// 详细诊断GitHub Token验证问题
const axios = require('axios');

async function debugGitHubToken() {
  try {
    console.log('🔍 开始诊断GitHub Token验证问题...\n');
    
    // 请替换为您的实际Token
    const testToken = 'ghp_your_actual_token_here'; // 请替换为您的实际Token
    const testEmail = 'your_email@example.com'; // 请替换为您的邮箱
    
    console.log('📝 测试配置:');
    console.log(`- Token: ${testToken.substring(0, 10)}...`);
    console.log(`- Email: ${testEmail}`);
    
    // 1. 直接测试GitHub API
    console.log('\n1️⃣ 直接测试GitHub API...');
    try {
      const githubResponse = await axios.get('https://api.github.com/user', {
        headers: {
          'Authorization': `token ${testToken}`,
          'User-Agent': 'KaiYuanTouTiao-Debug/1.0.0',
          'Accept': 'application/vnd.github.v3+json'
        },
        timeout: 10000
      });
      
      console.log('✅ GitHub API直接测试成功!');
      console.log(`- 用户名: ${githubResponse.data.login}`);
      console.log(`- 邮箱: ${githubResponse.data.email || '未公开'}`);
      console.log(`- 姓名: ${githubResponse.data.name || '未设置'}`);
      
      // 测试速率限制
      const rateLimitResponse = await axios.get('https://api.github.com/rate_limit', {
        headers: {
          'Authorization': `token ${testToken}`,
          'User-Agent': 'KaiYuanTouTiao-Debug/1.0.0'
        }
      });
      
      const core = rateLimitResponse.data.resources.core;
      console.log(`- API限制: ${core.remaining}/${core.limit}`);
      console.log(`- 重置时间: ${new Date(core.reset * 1000).toLocaleString()}`);
      
    } catch (githubError) {
      console.log('❌ GitHub API直接测试失败:');
      if (githubError.response) {
        console.log(`- 状态码: ${githubError.response.status}`);
        console.log(`- 错误信息: ${githubError.response.data?.message || githubError.response.statusText}`);
        console.log(`- 错误详情:`, githubError.response.data);
      } else {
        console.log(`- 错误: ${githubError.message}`);
      }
    }
    
    // 2. 测试后端API
    console.log('\n2️⃣ 测试后端API验证...');
    try {
      const backendResponse = await axios.post('http://localhost:5000/api/github/token/status', {
        token: testToken,
        email: testEmail
      }, {
        timeout: 10000
      });
      
      console.log('✅ 后端API测试成功!');
      console.log('📊 后端响应数据:', JSON.stringify(backendResponse.data, null, 2));
      
      if (backendResponse.data.success) {
        const data = backendResponse.data.data;
        console.log('\n📋 后端验证结果:');
        console.log(`- 有效性: ${data.valid ? '✅ 有效' : '❌ 无效'}`);
        console.log(`- 邮箱匹配: ${data.emailMatch ? '✅ 匹配' : '⚠️ 不匹配'}`);
        console.log(`- 邮箱匹配信息: ${data.emailMatchMessage || 'N/A'}`);
        
        if (data.user) {
          console.log(`- 用户名: ${data.user.login}`);
          console.log(`- Token邮箱: ${data.user.email || '未公开'}`);
        }
        
        if (data.rateLimit) {
          console.log(`- API限制: ${data.rateLimit.remaining}/${data.rateLimit.limit}`);
        }
      }
      
    } catch (backendError) {
      console.log('❌ 后端API测试失败:');
      if (backendError.response) {
        console.log(`- 状态码: ${backendError.response.status}`);
        console.log(`- 错误信息: ${backendError.response.data?.message || backendError.response.statusText}`);
        console.log(`- 错误详情:`, backendError.response.data);
      } else {
        console.log(`- 错误: ${backendError.message}`);
      }
    }
    
    // 3. 检查网络连接
    console.log('\n3️⃣ 检查网络连接...');
    try {
      const pingResponse = await axios.get('https://api.github.com', {
        timeout: 5000
      });
      console.log('✅ GitHub API可访问');
    } catch (pingError) {
      console.log('❌ GitHub API无法访问，请检查网络连接');
    }
    
  } catch (error) {
    console.error('❌ 诊断过程出错:', error.message);
  }
}

// 运行诊断
debugGitHubToken();