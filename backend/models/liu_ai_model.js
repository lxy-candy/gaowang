/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 烘焙配方助手数据访问层，调用 OpenAI 兼容接口
 */
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const LIU_AI_TIMEOUT = 60000;

/**
 * 构造系统提示词（严格按课程要求输出三部分内容）
 */
function liuBuildSystemPrompt(liuProductName, liuUserQuestion) {
  return (
    '你是专业面包烘焙师，根据传入的面包产品名称和用户问题输出家庭烘焙配方。' +
    '输出规则：1.分三部分：食材配料（家庭小份量）、烘烤参数（温度、时间）、烘焙避坑贴士；' +
    '2.回答简短，适合网页展示，不要markdown复杂格式；' +
    '3.用户如果提问食材替换，给出可行替代方案；' +
    '4.禁止输出无关内容。' +
    '面包产品名称：' + liuProductName +
    ' 用户问题：' + (liuUserQuestion || '无')
  );
}

/**
 * 构造带业务错误码的异常
 */
function liuCreateAiError(liuCode, liuMessage) {
  const liuError = new Error(liuMessage);
  liuError.liuCode = liuCode;
  return liuError;
}

/**
 * 调用大模型生成烘焙配方
 * @returns {Promise<string>} 模型返回的文本
 */
async function liuRequestBakeAnswer(liuProductName, liuUserQuestion) {
  const liuApiKey = (process.env.AI_API_KEY || '').trim();
  if (!liuApiKey) {
    throw liuCreateAiError(1002, '后端尚未配置大模型密钥');
  }

  const liuBaseUrl = (process.env.AI_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
  const liuModel = process.env.AI_MODEL || 'deepseek-chat';
  const liuController = new AbortController();
  const liuTimer = setTimeout(function () {
    liuController.abort();
  }, LIU_AI_TIMEOUT);

  try {
    const liuResponse = await fetch(liuBaseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + liuApiKey
      },
      body: JSON.stringify({
        model: liuModel,
        messages: [
          { role: 'system', content: liuBuildSystemPrompt(liuProductName, liuUserQuestion) },
          { role: 'user', content: liuUserQuestion || '请给出这款面包的家庭烘焙配方' }
        ],
        temperature: 0.7
      }),
      signal: liuController.signal
    });

    if (!liuResponse.ok) {
      let liuReason = 'HTTP ' + liuResponse.status;
      try {
        const liuErrorBody = await liuResponse.json();
        if (liuErrorBody && liuErrorBody.error && liuErrorBody.error.message) {
          liuReason = liuErrorBody.error.message;
        }
      } catch (liuParseError) {
        console.error('解析 AI 错误响应失败：', liuParseError.message);
      }
      throw liuCreateAiError(1003, 'AI 服务暂时不可用：' + liuReason);
    }

    const liuBody = await liuResponse.json();
    const liuAnswer =
      liuBody && liuBody.choices && liuBody.choices[0] &&
      liuBody.choices[0].message && liuBody.choices[0].message.content;

    if (!liuAnswer) {
      throw liuCreateAiError(1003, 'AI 服务暂时不可用：模型未返回内容');
    }

    return String(liuAnswer).trim();
  } catch (liuError) {
    if (liuError.liuCode) {
      throw liuError;
    }
    if (liuError.name === 'AbortError') {
      throw liuCreateAiError(1003, 'AI 服务暂时不可用：请求超时');
    }
    console.error('调用 AI 服务失败：', liuError.message);
    throw liuCreateAiError(1003, 'AI 服务暂时不可用：' + (liuError.message || '网络异常'));
  } finally {
    clearTimeout(liuTimer);
  }
}

module.exports = {
  liuBuildSystemPrompt,
  liuRequestBakeAnswer
};
