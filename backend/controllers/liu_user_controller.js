/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户登录、注册、获取个人信息接口控制器
 */
const bcrypt = require('bcryptjs');
const { liuSuccess, liuFail } = require('../utils/liu_response');
const { liuSignToken } = require('../middleware/liu_auth');
const liuUserModel = require('../models/liu_user_model');

const LIU_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
const LIU_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function liuReadString(liuValue) {
  return typeof liuValue === 'string' ? liuValue.trim() : '';
}

/**
 * POST /api/user/login
 */
async function liuLogin(req, res) {
  try {
    const liuBody = req.body || {};
    const liuUsername = liuReadString(liuBody.username);
    const liuPassword = typeof liuBody.password === 'string' ? liuBody.password : '';

    if (!liuUsername || !liuPassword) {
      return liuFail(res, 1001, '用户名或密码错误');
    }

    const liuUser = await liuUserModel.liuFindUserByUsername(liuUsername);
    if (!liuUser || !bcrypt.compareSync(liuPassword, liuUser.password)) {
      return liuFail(res, 1001, '用户名或密码错误');
    }

    const liuToken = liuSignToken(liuUser);
    return liuSuccess(
      res,
      {
        token: liuToken,
        user: {
          id: liuUser.id,
          username: liuUser.username,
          email: liuUser.email,
          role: liuUser.role
        }
      },
      '登录成功'
    );
  } catch (liuError) {
    console.error('用户登录失败：', liuError.message);
    return liuFail(res, 500, '登录失败，请稍后再试');
  }
}

/**
 * POST /api/user/register
 */
async function liuRegister(req, res) {
  try {
    const liuBody = req.body || {};
    const liuUsername = liuReadString(liuBody.username);
    const liuPassword = typeof liuBody.password === 'string' ? liuBody.password : '';
    const liuEmail = liuReadString(liuBody.email);

    if (!LIU_USERNAME_REG.test(liuUsername)) {
      return liuFail(res, 400, '用户名需为 3-20 位字母、数字或下划线');
    }
    if (liuPassword.length < 6) {
      return liuFail(res, 400, '密码长度不能少于 6 位');
    }
    if (!LIU_EMAIL_REG.test(liuEmail)) {
      return liuFail(res, 400, '邮箱格式不正确');
    }

    const liuExisted = await liuUserModel.liuFindUserByUsername(liuUsername);
    if (liuExisted) {
      return liuFail(res, 1002, '用户名已存在');
    }

    const liuUserId = await liuUserModel.liuInsertUser({
      username: liuUsername,
      password: bcrypt.hashSync(liuPassword, 10),
      email: liuEmail,
      role: 'user'
    });

    return liuSuccess(res, { id: liuUserId, username: liuUsername }, '注册成功');
  } catch (liuError) {
    if (liuError && liuError.code === 'ER_DUP_ENTRY') {
      return liuFail(res, 1002, '用户名已存在');
    }
    console.error('用户注册失败：', liuError.message);
    return liuFail(res, 500, '注册失败，请稍后再试');
  }
}

/**
 * GET /api/user/info（需登录）
 */
async function liuGetUserInfo(req, res) {
  try {
    const liuUser = await liuUserModel.liuFindUserById(req.liuUser.id);
    if (!liuUser) {
      return liuFail(res, 401, '未登录或登录已过期');
    }

    return liuSuccess(
      res,
      {
        id: liuUser.id,
        username: liuUser.username,
        email: liuUser.email,
        role: liuUser.role,
        create_time: liuUser.create_time
      },
      '获取用户信息成功'
    );
  } catch (liuError) {
    console.error('获取用户信息失败：', liuError.message);
    return liuFail(res, 500, '获取用户信息失败');
  }
}

module.exports = {
  liuLogin,
  liuRegister,
  liuGetUserInfo
};
