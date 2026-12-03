/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户数据访问层（登录注册、后台用户管理、注册统计）
 */
const liuDbPool = require('../config/liu_db');

const LIU_USER_SAFE_FIELDS = `
  id, username, email, role,
  DATE_FORMAT(create_time, '%Y-%m-%d %H:%i:%s') AS create_time`;

/**
 * 按用户名查询（含密码哈希，仅用于登录校验）
 */
async function liuFindUserByUsername(liuUsername) {
  const [liuRows] = await liuDbPool.query(
    `SELECT ${LIU_USER_SAFE_FIELDS}, password FROM liu_user WHERE username = ? LIMIT 1`,
    [liuUsername]
  );
  return liuRows.length ? liuRows[0] : null;
}

/**
 * 按 id 查询用户（不含密码）
 */
async function liuFindUserById(liuId) {
  const [liuRows] = await liuDbPool.query(
    `SELECT ${LIU_USER_SAFE_FIELDS} FROM liu_user WHERE id = ? LIMIT 1`,
    [liuId]
  );
  return liuRows.length ? liuRows[0] : null;
}

/**
 * 创建用户，返回新用户 id
 */
async function liuInsertUser(liuData) {
  const [liuResult] = await liuDbPool.query(
    'INSERT INTO liu_user (username, password, email, role) VALUES (?, ?, ?, ?)',
    [liuData.username, liuData.password, liuData.email, liuData.role]
  );
  return liuResult.insertId;
}

/**
 * 后台分页查询用户（绝不返回 password）
 */
async function liuAdminFindUsers(options) {
  const liuWhere = [];
  const liuParams = [];

  if (options.kw) {
    liuWhere.push('(username LIKE ? OR email LIKE ?)');
    liuParams.push('%' + options.kw + '%', '%' + options.kw + '%');
  }

  const liuWhereSql = liuWhere.length ? ' WHERE ' + liuWhere.join(' AND ') : '';

  const [liuCountRows] = await liuDbPool.query(
    'SELECT COUNT(*) AS total FROM liu_user' + liuWhereSql,
    liuParams
  );
  const [liuRows] = await liuDbPool.query(
    `SELECT ${LIU_USER_SAFE_FIELDS} FROM liu_user` +
      liuWhereSql +
      ' ORDER BY id ASC LIMIT ? OFFSET ?',
    liuParams.concat([options.size, options.offset])
  );

  return {
    total: Number(liuCountRows[0].total),
    list: liuRows
  };
}

/**
 * 更新用户，密码为空时不修改；返回受影响行数
 */
async function liuUpdateUser(liuId, liuData) {
  const liuSet = [];
  const liuParams = [];

  if (liuData.username !== undefined) {
    liuSet.push('username = ?');
    liuParams.push(liuData.username);
  }
  if (liuData.password !== undefined) {
    liuSet.push('password = ?');
    liuParams.push(liuData.password);
  }
  if (liuData.email !== undefined) {
    liuSet.push('email = ?');
    liuParams.push(liuData.email);
  }
  if (liuData.role !== undefined) {
    liuSet.push('role = ?');
    liuParams.push(liuData.role);
  }

  if (!liuSet.length) {
    return 0;
  }

  liuParams.push(liuId);
  const [liuResult] = await liuDbPool.query(
    'UPDATE liu_user SET ' + liuSet.join(', ') + ' WHERE id = ?',
    liuParams
  );
  return liuResult.affectedRows;
}

/**
 * 删除用户，返回受影响行数
 */
async function liuDeleteUser(liuId) {
  const [liuResult] = await liuDbPool.query(
    'DELETE FROM liu_user WHERE id = ?',
    [liuId]
  );
  return liuResult.affectedRows;
}

/**
 * 近 7 天注册人数（按日期分组，未出现的日期由业务层补 0）
 */
async function liuCountRegisterByDay() {
  const [liuRows] = await liuDbPool.query(
    `SELECT DATE_FORMAT(create_time, '%Y-%m-%d') AS date, COUNT(*) AS value
     FROM liu_user
     WHERE create_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE_FORMAT(create_time, '%Y-%m-%d')
     ORDER BY date ASC`
  );
  return liuRows.map(function (liuRow) {
    return { date: liuRow.date, value: Number(liuRow.value) };
  });
}

module.exports = {
  liuFindUserByUsername,
  liuFindUserById,
  liuInsertUser,
  liuAdminFindUsers,
  liuUpdateUser,
  liuDeleteUser,
  liuCountRegisterByDay
};
