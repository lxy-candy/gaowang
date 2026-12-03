/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理员登录页逻辑：正则实时校验、调用登录接口、校验管理员角色并写入登录态
 */

(function () {
  'use strict';

  var LIU_ADMIN_TOKEN_KEY = 'liu_admin_token';
  var LIU_ADMIN_USER_KEY = 'liu_admin_user';
  var LIU_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
  var LIU_PASSWORD_MIN = 6;

  var liuForm = document.getElementById('liuLoginForm');
  var liuUsernameInput = document.getElementById('liuLoginUsername');
  var liuPasswordInput = document.getElementById('liuLoginPassword');
  var liuUserHint = document.getElementById('liuLoginUserHint');
  var liuPassHint = document.getElementById('liuLoginPassHint');
  var liuRuleUsername = document.getElementById('liuRuleUsername');
  var liuRulePassword = document.getElementById('liuRulePassword');
  var liuAlert = document.getElementById('liuLoginAlert');
  var liuSubmitButton = document.getElementById('liuLoginSubmit');

  /* ---------------------------- 登录态辅助 ---------------------------- */

  function liuClearAuth() {
    window.localStorage.removeItem(LIU_ADMIN_TOKEN_KEY);
    window.localStorage.removeItem(LIU_ADMIN_USER_KEY);
  }

  function liuReadAdminUser() {
    var liuRaw = window.localStorage.getItem(LIU_ADMIN_USER_KEY);
    if (!liuRaw) {
      return null;
    }
    try {
      return JSON.parse(liuRaw);
    } catch (liuError) {
      console.error('管理员信息解析失败：', liuError);
      return null;
    }
  }

  // 已登录的管理员直接进入仪表盘
  (function liuAutoEnter() {
    var liuToken = window.localStorage.getItem(LIU_ADMIN_TOKEN_KEY);
    var liuUser = liuReadAdminUser();
    if (liuToken && liuUser && liuUser.role === 'admin') {
      window.location.replace('index.html');
    }
  })();

  /* ---------------------------- 提示与校验 ---------------------------- */

  function liuShowAlert(liuMessage) {
    liuAlert.textContent = liuMessage;
    liuAlert.classList.add('liu-is-open');
  }

  function liuHideAlert() {
    liuAlert.textContent = '';
    liuAlert.classList.remove('liu-is-open');
  }

  function liuGetUsernameState() {
    return LIU_USERNAME_REG.test(liuUsernameInput.value.trim());
  }

  function liuGetPasswordState() {
    return liuPasswordInput.value.length >= LIU_PASSWORD_MIN;
  }

  /**
   * 实时更新正则可视化校验状态
   */
  function liuRefreshRules() {
    var liuUsernameOk = liuGetUsernameState();
    var liuPasswordOk = liuGetPasswordState();

    liuUserHint.textContent = liuUsernameOk
      ? '账号格式校验通过'
      : '用户名需为 3-20 位字母、数字或下划线';
    liuUserHint.className = 'liu-admin-field-hint' + (liuUsernameOk ? ' liu-is-ok' : '');

    liuPassHint.textContent = liuPasswordOk ? '密码格式校验通过' : '密码长度不少于 6 位';
    liuPassHint.className = 'liu-admin-field-hint' + (liuPasswordOk ? ' liu-is-ok' : '');

    liuRuleUsername.classList.toggle('liu-is-ok', liuUsernameOk);
    liuRulePassword.classList.toggle('liu-is-ok', liuPasswordOk);
  }

  function liuSetSubmitting(liuLoading) {
    liuSubmitButton.disabled = liuLoading;
    liuSubmitButton.textContent = liuLoading ? '登录中…' : '登 录';
  }

  /* ---------------------------- 提交登录 ---------------------------- */

  function liuHandleSubmit(liuEvent) {
    liuEvent.preventDefault();
    liuHideAlert();

    if (!liuGetUsernameState()) {
      liuShowAlert('用户名需为 3-20 位字母、数字或下划线');
      liuUsernameInput.focus();
      return;
    }
    if (!liuGetPasswordState()) {
      liuShowAlert('密码长度不能少于 6 位');
      liuPasswordInput.focus();
      return;
    }

    liuSetSubmitting(true);

    window
      .fetch('/api/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          username: liuUsernameInput.value.trim(),
          password: liuPasswordInput.value
        })
      })
      .then(function (liuResponse) {
        return liuResponse.json();
      })
      .then(function (liuResult) {
        console.log('登录接口返回：', {
          code: liuResult.code,
          msg: liuResult.msg,
          user: liuResult.data ? liuResult.data.user : null
        });

        if (!liuResult || liuResult.code !== 0 || !liuResult.data) {
          liuSetSubmitting(false);
          console.error('登录失败：', liuResult);
          liuShowAlert((liuResult && liuResult.msg) || '登录失败，请稍后再试');
          return;
        }

        var liuData = liuResult.data;
        var liuUser = liuData.user;
        if (!liuUser || liuUser.role !== 'admin') {
          liuClearAuth();
          liuSetSubmitting(false);
          console.error('该账号无管理员权限：', liuUser);
          liuShowAlert('该账号无管理员权限');
          return;
        }

        window.localStorage.setItem(LIU_ADMIN_TOKEN_KEY, liuData.token);
        window.localStorage.setItem(LIU_ADMIN_USER_KEY, JSON.stringify(liuUser));
        console.log('管理员登录成功：', liuUser);
        window.location.replace('index.html');
      })
      .catch(function (liuError) {
        liuSetSubmitting(false);
        console.error('登录请求异常：', liuError);
        liuShowAlert('网络异常，请确认后端服务（端口 1127）已启动');
      });
  }

  liuUsernameInput.addEventListener('input', function () {
    liuHideAlert();
    liuRefreshRules();
  });
  liuPasswordInput.addEventListener('input', function () {
    liuHideAlert();
    liuRefreshRules();
  });
  liuForm.addEventListener('submit', liuHandleSubmit);

  liuRefreshRules();
})();
