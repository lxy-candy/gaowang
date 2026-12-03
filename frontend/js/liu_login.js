/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录页交互，表单正则校验、调用登录接口并保存登录态
 */
(function () {
  'use strict';

  var liuUsernameReg = /^[A-Za-z0-9_]{3,20}$/;
  var liuForm = document.getElementById('liuLoginForm');
  var liuUsernameInput = document.getElementById('liuLoginUsername');
  var liuPasswordInput = document.getElementById('liuLoginPassword');
  var liuUsernameError = document.getElementById('liuLoginUsernameError');
  var liuPasswordError = document.getElementById('liuLoginPasswordError');
  var liuMsgNode = document.getElementById('liuLoginMsg');
  var liuSubmitButton = document.getElementById('liuLoginSubmit');

  function liuSetFieldError(liuInput, liuErrorNode, liuMessage) {
    liuInput.classList.toggle('liu-input-error', Boolean(liuMessage));
    liuErrorNode.textContent = liuMessage || '';
  }

  function liuValidateForm() {
    var liuUsername = liuUsernameInput.value.trim();
    var liuPassword = liuPasswordInput.value;
    var liuValid = true;

    if (!liuUsername) {
      liuSetFieldError(liuUsernameInput, liuUsernameError, '请输入用户名');
      liuValid = false;
    } else if (!liuUsernameReg.test(liuUsername)) {
      liuSetFieldError(liuUsernameInput, liuUsernameError, '用户名需为 3-20 位字母、数字或下划线');
      liuValid = false;
    } else {
      liuSetFieldError(liuUsernameInput, liuUsernameError, '');
    }

    if (!liuPassword) {
      liuSetFieldError(liuPasswordInput, liuPasswordError, '请输入密码');
      liuValid = false;
    } else if (liuPassword.length < 6) {
      liuSetFieldError(liuPasswordInput, liuPasswordError, '密码长度不能少于 6 位');
      liuValid = false;
    } else {
      liuSetFieldError(liuPasswordInput, liuPasswordError, '');
    }

    return liuValid;
  }

  function liuResolveRedirect() {
    var liuParams = new URLSearchParams(window.location.search);
    var liuTarget = liuParams.get('redirect');

    if (liuTarget && liuTarget.indexOf('login') === -1 && liuTarget.indexOf('register') === -1) {
      return liuTarget;
    }

    if (document.referrer) {
      try {
        var liuReferUrl = new URL(document.referrer);
        var liuFileName = liuReferUrl.pathname.split('/').pop();
        if (liuReferUrl.origin === window.location.origin &&
          liuFileName && liuFileName !== 'login.html' && liuFileName !== 'register.html') {
          return './' + liuFileName + liuReferUrl.search;
        }
      } catch (liuError) {
        console.error('解析来源页面失败：', liuError);
      }
    }

    return './index.html';
  }

  function liuSetLoading(liuLoading) {
    liuSubmitButton.disabled = liuLoading;
    liuSubmitButton.textContent = liuLoading ? '登录中…' : '登录';
  }

  liuForm.addEventListener('submit', function (liuEvent) {
    liuEvent.preventDefault();
    liuMsgNode.classList.remove('liu-show');

    if (!liuValidateForm()) {
      console.error('登录表单校验未通过');
      return;
    }

    liuSetLoading(true);

    liuRequest('/api/user/login', {
      method: 'POST',
      body: {
        username: liuUsernameInput.value.trim(),
        password: liuPasswordInput.value
      }
    })
      .then(function (liuData) {
        localStorage.setItem('liu_token', liuData.token);
        liuSetStorage('liu_user', liuData.user);
        console.log('登录成功，用户信息：', liuData.user);
        liuShowFormMsg(liuMsgNode, 'success', '登录成功，正在跳转…');
        window.location.href = liuResolveRedirect();
      })
      .catch(function (liuError) {
        console.error('登录失败：', liuError);
        liuShowFormMsg(liuMsgNode, 'error', liuError.message || '登录失败，请稍后再试');
        liuSetLoading(false);
      });
  });

  // 输入时清除字段错误，提升填写体验
  liuUsernameInput.addEventListener('input', function () {
    liuSetFieldError(liuUsernameInput, liuUsernameError, '');
  });
  liuPasswordInput.addEventListener('input', function () {
    liuSetFieldError(liuPasswordInput, liuPasswordError, '');
  });
})();
