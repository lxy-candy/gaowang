/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台公共脚本：管理员登录态校验、带 token 的请求封装、退出登录、侧边栏高亮、提示与确认弹窗
 */

(function (liuGlobal) {
  'use strict';

  var LIU_ADMIN_TOKEN_KEY = 'liu_admin_token';
  var LIU_ADMIN_USER_KEY = 'liu_admin_user';

  /* ---------------------------- 登录态 ---------------------------- */

  function liuAdminGetToken() {
    return liuGlobal.localStorage.getItem(LIU_ADMIN_TOKEN_KEY) || '';
  }

  function liuAdminGetUser() {
    var liuRaw = liuGlobal.localStorage.getItem(LIU_ADMIN_USER_KEY);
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

  function liuAdminClearAuth() {
    liuGlobal.localStorage.removeItem(LIU_ADMIN_TOKEN_KEY);
    liuGlobal.localStorage.removeItem(LIU_ADMIN_USER_KEY);
  }

  function liuAdminGoLogin() {
    liuGlobal.location.replace('login.html');
  }

  /**
   * 无 token 或角色不是 admin 时清理登录态并跳转登录页
   */
  function liuAdminGuard() {
    var liuToken = liuAdminGetToken();
    var liuUser = liuAdminGetUser();
    if (!liuToken || !liuUser || liuUser.role !== 'admin') {
      liuAdminClearAuth();
      liuAdminGoLogin();
      return false;
    }
    return true;
  }

  function liuAdminLogout() {
    liuAdminClearAuth();
    liuAdminGoLogin();
  }

  /* ---------------------------- 请求封装 ---------------------------- */

  /**
   * 通用后台请求，自动携带 Authorization: Bearer <token>
   * 成功时 resolve 业务 data，失败时 reject Error（并在控制台输出）
   */
  function liuAdminFetch(liuPath, liuOptions) {
    var liuConfig = liuOptions || {};
    var liuHeaders = { Accept: 'application/json' };
    var liuToken = liuAdminGetToken();
    var liuRequest = {
      method: liuConfig.method || 'GET',
      headers: liuHeaders
    };

    if (liuToken) {
      liuHeaders.Authorization = 'Bearer ' + liuToken;
    }
    if (liuConfig.body !== undefined && liuConfig.body !== null) {
      liuHeaders['Content-Type'] = 'application/json';
      liuRequest.body = JSON.stringify(liuConfig.body);
    }

    return liuGlobal
      .fetch(liuPath, liuRequest)
      .then(function (liuResponse) {
        return liuResponse.json();
      })
      .then(function (liuResult) {
        console.log('[后台请求] ' + liuRequest.method + ' ' + liuPath + '：', liuResult);

        if (!liuResult || typeof liuResult.code !== 'number') {
          throw new Error('服务器响应格式异常');
        }
        if (liuResult.code === 401) {
          liuAdminClearAuth();
          liuAdminGoLogin();
          throw new Error(liuResult.msg || '登录已过期，请重新登录');
        }
        if (liuResult.code !== 0) {
          var liuError = new Error(liuResult.msg || '请求失败');
          liuError.code = liuResult.code;
          throw liuError;
        }
        return liuResult.data;
      })
      .catch(function (liuError) {
        console.error('[后台请求失败] ' + liuPath + '：', liuError);
        throw liuError;
      });
  }

  /* ---------------------------- 通用工具 ---------------------------- */

  function liuAdminEscapeHtml(liuValue) {
    var liuText = liuValue === null || liuValue === undefined ? '' : String(liuValue);
    return liuText.replace(/[&<>"']/g, function (liuChar) {
      var liuMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return liuMap[liuChar];
    });
  }

  function liuAdminGetToastBox() {
    var liuBox = document.getElementById('liuAdminToastBox');
    if (!liuBox) {
      liuBox = document.createElement('div');
      liuBox.id = 'liuAdminToastBox';
      liuBox.className = 'liu-admin-toasts';
      document.body.appendChild(liuBox);
    }
    return liuBox;
  }

  /**
   * 页面内轻提示，type 可选 success / error / warn
   */
  function liuAdminToast(liuMessage, liuType) {
    var liuBox = liuAdminGetToastBox();
    var liuItem = document.createElement('div');
    var liuKind = liuType === 'error' ? 'liu-is-error' : liuType === 'warn' ? 'liu-is-warn' : 'liu-is-success';
    liuItem.className = 'liu-admin-toast ' + liuKind;
    liuItem.textContent = liuMessage;
    liuBox.appendChild(liuItem);

    liuGlobal.setTimeout(function () {
      liuItem.classList.add('liu-is-leaving');
      liuGlobal.setTimeout(function () {
        if (liuItem.parentNode) {
          liuItem.parentNode.removeChild(liuItem);
        }
      }, 260);
    }, 2800);
  }

  /**
   * 自定义二次确认框，resolve true 表示确认
   */
  function liuAdminConfirm(liuMessage, liuTitle) {
    return new Promise(function (liuResolve) {
      var liuMask = document.createElement('div');
      liuMask.className = 'liu-admin-mask liu-is-open';
      liuMask.innerHTML =
        '<div class="liu-admin-dialog" role="alertdialog" aria-modal="true">' +
        '<div class="liu-admin-dialog-icon">!</div>' +
        '<h3 class="liu-admin-dialog-title"></h3>' +
        '<p class="liu-admin-dialog-text"></p>' +
        '<div class="liu-admin-dialog-actions">' +
        '<button type="button" class="liu-admin-btn liu-admin-btn-ghost" data-liu-confirm="cancel">取消</button>' +
        '<button type="button" class="liu-admin-btn liu-admin-btn-danger" data-liu-confirm="ok">确认删除</button>' +
        '</div>' +
        '</div>';

      liuMask.querySelector('.liu-admin-dialog-title').textContent = liuTitle || '操作确认';
      liuMask.querySelector('.liu-admin-dialog-text').textContent = liuMessage || '确定要执行该操作吗？';

      function liuOnKeydown(liuEvent) {
        if (liuEvent.key === 'Escape') {
          liuClose(false);
        }
      }

      function liuClose(liuResult) {
        liuMask.classList.remove('liu-is-open');
        document.removeEventListener('keydown', liuOnKeydown);
        liuGlobal.setTimeout(function () {
          if (liuMask.parentNode) {
            liuMask.parentNode.removeChild(liuMask);
          }
        }, 220);
        liuResolve(liuResult);
      }

      liuMask.addEventListener('click', function (liuEvent) {
        var liuTarget = liuEvent.target;
        if (liuTarget === liuMask) {
          liuClose(false);
          return;
        }
        var liuAction = liuTarget.getAttribute('data-liu-confirm');
        if (liuAction === 'ok') {
          liuClose(true);
        } else if (liuAction === 'cancel') {
          liuClose(false);
        }
      });

      document.addEventListener('keydown', liuOnKeydown);
      document.body.appendChild(liuMask);

      var liuOkButton = liuMask.querySelector('[data-liu-confirm="ok"]');
      if (liuOkButton) {
        liuOkButton.focus();
      }
    });
  }

  /**
   * 按钮提交中状态切换
   */
  function liuAdminSetLoading(liuButton, liuLoading, liuLoadingText) {
    if (!liuButton) {
      return;
    }
    if (liuLoading) {
      if (!liuButton.getAttribute('data-liu-text')) {
        liuButton.setAttribute('data-liu-text', liuButton.textContent);
      }
      liuButton.disabled = true;
      liuButton.textContent = liuLoadingText || '处理中…';
    } else {
      liuButton.disabled = false;
      liuButton.textContent = liuButton.getAttribute('data-liu-text') || liuButton.textContent;
    }
  }

  /* ---------------------------- 侧边栏与顶栏 ---------------------------- */

  function liuAdminInitShell() {
    var liuUser = liuAdminGetUser();
    var liuNameNodes = document.querySelectorAll('[data-liu-admin-name]');
    Array.prototype.forEach.call(liuNameNodes, function (liuNode) {
      liuNode.textContent = liuUser && liuUser.username ? liuUser.username : '管理员';
    });

    var liuCurrentPage = (liuGlobal.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var liuMenuLinks = document.querySelectorAll('.liu-admin-menu a[data-liu-menu]');
    Array.prototype.forEach.call(liuMenuLinks, function (liuLink) {
      var liuHref = (liuLink.getAttribute('href') || '').split('/').pop().toLowerCase();
      if (liuHref === liuCurrentPage) {
        liuLink.classList.add('liu-is-active');
      }
    });

    var liuLogoutButtons = document.querySelectorAll('[data-liu-logout]');
    Array.prototype.forEach.call(liuLogoutButtons, function (liuButton) {
      liuButton.addEventListener('click', function () {
        liuAdminLogout();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', liuAdminInitShell);
  } else {
    liuAdminInitShell();
  }

  /* ---------------------------- 对外暴露 ---------------------------- */

  liuGlobal.liuAdminGetToken = liuAdminGetToken;
  liuGlobal.liuAdminGetUser = liuAdminGetUser;
  liuGlobal.liuAdminClearAuth = liuAdminClearAuth;
  liuGlobal.liuAdminGuard = liuAdminGuard;
  liuGlobal.liuAdminLogout = liuAdminLogout;
  liuGlobal.liuAdminFetch = liuAdminFetch;
  liuGlobal.liuAdminToast = liuAdminToast;
  liuGlobal.liuAdminConfirm = liuAdminConfirm;
  liuGlobal.liuAdminEscapeHtml = liuAdminEscapeHtml;
  liuGlobal.liuAdminSetLoading = liuAdminSetLoading;
})(window);
