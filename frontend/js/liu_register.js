/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：注册页交互，用户名、密码、确认密码、邮箱校验与注册接口调用
 */
(function () {
  'use strict';

  var liuUsernameReg = /^[A-Za-z0-9_]{3,20}$/;
  var liuEmailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var liuForm = document.getElementById('liuRegisterForm');
  var liuUsernameInput = document.getElementById('liuRegUsername');
  var liuPasswordInput = document.getElementById('liuRegPassword');
  var liuConfirmInput = document.getElementById('liuRegConfirm');
  var liuEmailInput = document.getElementById('liuRegEmail');
  var liuUsernameError = document.getElementById('liuRegUsernameError');
  var liuPasswordError = document.getElementById('liuRegPasswordError');
  var liuConfirmError = document.getElementById('liuRegConfirmError');
  var liuEmailError = document.getElementById('liuRegEmailError');
  var liuMsgNode = document.getElementById('liuRegMsg');
  var liuSubmitButton = document.getElementById('liuRegSubmit');
  var liuLoginLine = document.getElementById('liuRegLoginLine');

  function liuSetFieldError(liuInput, liuErrorNode, liuMessage) {
    liuInput.classList.toggle('liu-input-error', Boolean(liuMessage));
    liuErrorNode.textContent = liuMessage || '';
  }

  function liuValidateForm() {
    var liuUsername = liuUsernameInput.value.trim();
    var liuPassword = liuPasswordInput.value;
    var liuConfirm = liuConfirmInput.value;
    var liuEmail = liuEmailInput.value.trim();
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

    if (!liuConfirm) {
      liuSetFieldError(liuConfirmInput, liuConfirmError, '请再次输入密码');
      liuValid = false;
    } else if (liuConfirm !== liuPassword) {
      liuSetFieldError(liuConfirmInput, liuConfirmError, '两次输入的密码不一致');
      liuValid = false;
    } else {
      liuSetFieldError(liuConfirmInput, liuConfirmError, '');
    }

    if (!liuEmail) {
      liuSetFieldError(liuEmailInput, liuEmailError, '请输入邮箱');
      liuValid = false;
    } else if (!liuEmailReg.test(liuEmail)) {
      liuSetFieldError(liuEmailInput, liuEmailError, '邮箱格式不正确');
      liuValid = false;
    } else {
      liuSetFieldError(liuEmailInput, liuEmailError, '');
    }

    return liuValid;
  }

  function liuSetLoading(liuLoading) {
    liuSubmitButton.disabled = liuLoading;
    liuSubmitButton.textContent = liuLoading ? '注册中…' : '注册';
  }

  liuForm.addEventListener('submit', function (liuEvent) {
    liuEvent.preventDefault();
    liuMsgNode.classList.remove('liu-show');
    liuLoginLine.classList.remove('liu-show');

    if (!liuValidateForm()) {
      console.error('注册表单校验未通过');
      return;
    }

    liuSetLoading(true);

    liuRequest('/api/user/register', {
      method: 'POST',
      body: {
        username: liuUsernameInput.value.trim(),
        password: liuPasswordInput.value,
        email: liuEmailInput.value.trim()
      }
    })
      .then(function (liuData) {
        console.log('注册成功：', liuData);
        liuShowFormMsg(liuMsgNode, 'success', '注册成功，即将前往登录页…');
        liuLoginLine.classList.add('liu-show');
        window.setTimeout(function () {
          window.location.href = './login.html';
        }, 1500);
      })
      .catch(function (liuError) {
        console.error('注册失败：', liuError);
        liuShowFormMsg(liuMsgNode, 'error', liuError.message || '注册失败，请稍后再试');
        liuSetLoading(false);
      });
  });

  liuUsernameInput.addEventListener('input', function () {
    liuSetFieldError(liuUsernameInput, liuUsernameError, '');
  });
  liuPasswordInput.addEventListener('input', function () {
    liuSetFieldError(liuPasswordInput, liuPasswordError, '');
  });
  liuConfirmInput.addEventListener('input', function () {
    liuSetFieldError(liuConfirmInput, liuConfirmError, '');
  });
  liuEmailInput.addEventListener('input', function () {
    liuSetFieldError(liuEmailInput, liuEmailError, '');
  });
})();
