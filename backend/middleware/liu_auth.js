/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：JWT 登录校验与管理员权限校验中间件
 */
const path = require('path');
const jwt = require('jsonwebtoken');
const { liuFail } = require('../utils/liu_response');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const LIU_JWT_SECRET = process.env.JWT_SECRET || 'liu_bake_secret_2026';
const LIU_JWT_EXPIRES_IN = '2h';

/**
 * 生成登录 token，有效期 2 小时
 * @param {{id:number, username:string, role:string}} user 用户信息
 */
function liuSignToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    LIU_JWT_SECRET,
    { expiresIn: LIU_JWT_EXPIRES_IN }
  );
}

/**
 * 校验 Authorization: Bearer <token>
 * 校验通过后把用户信息挂到 req.liuUser
 */
function liuVerifyToken(req, res, next) {
  const liuAuthHeader = req.headers.authorization || '';
  const liuMatch = /^Bearer\s+(.+)$/i.exec(liuAuthHeader);

  if (!liuMatch) {
    return liuFail(res, 401, '未登录或登录已过期');
  }

  try {
    const liuPayload = jwt.verify(liuMatch[1].trim(), LIU_JWT_SECRET);
    req.liuUser = {
      id: liuPayload.id,
      username: liuPayload.username,
      role: liuPayload.role
    };
    return next();
  } catch (liuError) {
    console.error('token 校验失败：', liuError.message);
    return liuFail(res, 401, '未登录或登录已过期');
  }
}

/**
 * 管理员权限校验，必须配合 liuVerifyToken 使用
 */
function liuRequireAdmin(req, res, next) {
  if (!req.liuUser || req.liuUser.role !== 'admin') {
    return liuFail(res, 403, '无管理员权限');
  }
  return next();
}

module.exports = {
  LIU_JWT_EXPIRES_IN,
  liuSignToken,
  liuVerifyToken,
  liuRequireAdmin
};
