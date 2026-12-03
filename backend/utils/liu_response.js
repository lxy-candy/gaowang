/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：统一 JSON 响应封装与分页参数解析工具
 */

/**
 * 成功响应
 * @param {object} res Express 响应对象
 * @param {*} data 业务数据
 * @param {string} msg 提示信息
 */
function liuSuccess(res, data, msg) {
  return res.json({
    code: 0,
    msg: msg || '操作成功',
    data: data === undefined ? null : data
  });
}

/**
 * 失败响应
 * @param {object} res Express 响应对象
 * @param {number} code 业务错误码
 * @param {string} msg 错误提示
 * @param {*} data 附加数据，默认 null
 */
function liuFail(res, code, msg, data) {
  return res.json({
    code: typeof code === 'number' ? code : 500,
    msg: msg || '操作失败',
    data: data === undefined ? null : data
  });
}

/**
 * 解析分页参数，默认 page=1、size=8，最大 size=100
 * @param {object} query 请求 query 对象
 */
function liuParsePage(query) {
  const liuQuery = query || {};
  let liuPage = parseInt(liuQuery.page, 10);
  let liuSize = parseInt(liuQuery.size, 10);

  if (!Number.isFinite(liuPage) || liuPage < 1) {
    liuPage = 1;
  }
  if (!Number.isFinite(liuSize) || liuSize < 1) {
    liuSize = 8;
  }
  if (liuSize > 100) {
    liuSize = 100;
  }

  return {
    page: liuPage,
    size: liuSize,
    offset: (liuPage - 1) * liuSize
  };
}

module.exports = {
  liuSuccess,
  liuFail,
  liuParsePage
};
