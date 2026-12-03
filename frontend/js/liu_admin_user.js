/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理逻辑：列表加载、搜索、分页、新增/编辑弹窗、删除二次确认（编辑时密码留空不修改）
 */

(function () {
  'use strict';

  if (!window.liuAdminGuard()) {
    return;
  }

  var LIU_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
  var LIU_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var liuState = {
    page: 1,
    size: 8,
    kw: '',
    total: 0,
    list: [],
    editingId: null
  };

  var liuTbody = document.getElementById('liuUserTbody');
  var liuKwInput = document.getElementById('liuUserKw');
  var liuPageInfo = document.getElementById('liuUserPageInfo');
  var liuPageNums = document.getElementById('liuUserNums');
  var liuPrevBtn = document.getElementById('liuUserPrev');
  var liuNextBtn = document.getElementById('liuUserNext');
  var liuMask = document.getElementById('liuUserMask');
  var liuForm = document.getElementById('liuUserForm');
  var liuModalTitle = document.getElementById('liuUserModalTitle');
  var liuSubmitBtn = document.getElementById('liuUserSubmitBtn');
  var liuUsernameInput = document.getElementById('liuFormUsername');
  var liuPasswordInput = document.getElementById('liuFormPassword');
  var liuPasswordLabel = document.getElementById('liuFormPasswordLabel');
  var liuPasswordHint = document.getElementById('liuFormPasswordHint');
  var liuEmailInput = document.getElementById('liuFormEmail');
  var liuRoleSelect = document.getElementById('liuFormRole');

  /* ---------------------------- 列表渲染 ---------------------------- */

  function liuFindUser(liuId) {
    var liuFound = null;
    liuState.list.forEach(function (liuItem) {
      if (String(liuItem.id) === String(liuId)) {
        liuFound = liuItem;
      }
    });
    return liuFound;
  }

  function liuRenderTable() {
    if (!liuState.list.length) {
      liuTbody.innerHTML = '<tr><td colspan="6" class="liu-admin-empty">暂无符合条件的用户数据</td></tr>';
      return;
    }

    liuTbody.innerHTML = liuState.list
      .map(function (liuItem) {
        var liuRoleHtml = liuItem.role === 'admin'
          ? '<span class="liu-admin-badge liu-is-admin">管理员</span>'
          : '<span class="liu-admin-badge liu-is-user">普通用户</span>';
        var liuEmailHtml = liuItem.email
          ? window.liuAdminEscapeHtml(liuItem.email)
          : '<span class="liu-admin-muted">未填写</span>';

        return (
          '<tr>' +
          '<td>' + liuItem.id + '</td>' +
          '<td><strong class="liu-admin-name">' + window.liuAdminEscapeHtml(liuItem.username) + '</strong></td>' +
          '<td>' + liuEmailHtml + '</td>' +
          '<td>' + liuRoleHtml + '</td>' +
          '<td class="liu-admin-time">' + window.liuAdminEscapeHtml(liuItem.create_time || '') + '</td>' +
          '<td><div class="liu-admin-row-actions">' +
          '<button class="liu-admin-link-btn" type="button" data-liu-action="edit" data-id="' + liuItem.id + '">编辑</button>' +
          '<button class="liu-admin-link-btn liu-is-danger" type="button" data-liu-action="delete" data-id="' + liuItem.id + '">删除</button>' +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function liuRenderPager() {
    var liuTotalPages = Math.max(1, Math.ceil(liuState.total / liuState.size));

    liuPageInfo.textContent = '共 ' + liuState.total + ' 条 · 第 ' + liuState.page + ' / ' + liuTotalPages + ' 页';
    liuPrevBtn.disabled = liuState.page <= 1;
    liuNextBtn.disabled = liuState.page >= liuTotalPages;

    var liuStart = Math.max(1, Math.min(liuState.page - 2, liuTotalPages - 4));
    var liuEnd = Math.min(liuTotalPages, liuStart + 4);
    var liuParts = [];

    if (liuStart > 1) {
      liuParts.push('<button class="liu-admin-page-btn" type="button" data-page="1">1</button>');
      if (liuStart > 2) {
        liuParts.push('<span class="liu-admin-page-ellipsis">…</span>');
      }
    }
    for (var liuIndex = liuStart; liuIndex <= liuEnd; liuIndex++) {
      liuParts.push(
        '<button class="liu-admin-page-btn' + (liuIndex === liuState.page ? ' liu-is-active' : '') +
        '" type="button" data-page="' + liuIndex + '">' + liuIndex + '</button>'
      );
    }
    if (liuEnd < liuTotalPages) {
      if (liuEnd < liuTotalPages - 1) {
        liuParts.push('<span class="liu-admin-page-ellipsis">…</span>');
      }
      liuParts.push('<button class="liu-admin-page-btn" type="button" data-page="' + liuTotalPages + '">' + liuTotalPages + '</button>');
    }

    liuPageNums.innerHTML = liuParts.join('');
  }

  function liuLoadList() {
    var liuUrl =
      '/api/admin/user/list?page=' + liuState.page +
      '&size=' + liuState.size +
      '&kw=' + encodeURIComponent(liuState.kw);

    return window
      .liuAdminFetch(liuUrl)
      .then(function (liuData) {
        liuState.total = Number(liuData.total) || 0;
        liuState.list = liuData.list || [];
        liuRenderTable();
        liuRenderPager();
        console.log('用户列表数据：', liuData);
      })
      .catch(function (liuError) {
        console.error('用户列表加载失败：', liuError);
        liuTbody.innerHTML = '<tr><td colspan="6" class="liu-admin-empty">用户数据加载失败</td></tr>';
        window.liuAdminToast('用户列表加载失败：' + liuError.message, 'error');
      });
  }

  /* ---------------------------- 弹窗 ---------------------------- */

  function liuOpenModal(liuUser) {
    liuState.editingId = liuUser ? liuUser.id : null;
    liuModalTitle.textContent = liuUser ? '编辑用户' : '新增用户';

    liuUsernameInput.value = liuUser ? liuUser.username || '' : '';
    liuEmailInput.value = liuUser ? liuUser.email || '' : '';
    liuRoleSelect.value = liuUser && liuUser.role === 'admin' ? 'admin' : 'user';
    liuPasswordInput.value = '';

    if (liuUser) {
      liuPasswordLabel.textContent = '密码（留空表示不修改）';
      liuPasswordInput.placeholder = '留空表示不修改密码';
      liuPasswordHint.textContent = '如需修改密码，请输入不少于 6 位字符';
    } else {
      liuPasswordLabel.textContent = '密码 *';
      liuPasswordInput.placeholder = '不少于 6 位字符';
      liuPasswordHint.textContent = '密码长度不少于 6 位';
    }
    liuPasswordHint.className = 'liu-admin-field-hint';

    liuMask.classList.add('liu-is-open');
    document.body.style.overflow = 'hidden';
    window.setTimeout(function () {
      liuUsernameInput.focus();
    }, 60);
  }

  function liuCloseModal() {
    liuMask.classList.remove('liu-is-open');
    document.body.style.overflow = '';
    liuForm.reset();
    liuState.editingId = null;
  }

  function liuHandleSubmit(liuEvent) {
    liuEvent.preventDefault();

    var liuUsername = liuUsernameInput.value.trim();
    var liuPassword = liuPasswordInput.value;
    var liuEmail = liuEmailInput.value.trim();
    var liuRole = liuRoleSelect.value;
    var liuIsEdit = liuState.editingId !== null;

    if (!LIU_USERNAME_REG.test(liuUsername)) {
      window.liuAdminToast('用户名需为 3-20 位字母、数字或下划线', 'error');
      liuUsernameInput.focus();
      return;
    }
    if (!liuIsEdit && liuPassword.length < 6) {
      window.liuAdminToast('密码长度不能少于 6 位', 'error');
      liuPasswordInput.focus();
      return;
    }
    if (liuIsEdit && liuPassword !== '' && liuPassword.length < 6) {
      window.liuAdminToast('新密码长度不能少于 6 位', 'error');
      liuPasswordInput.focus();
      return;
    }
    if (liuEmail && !LIU_EMAIL_REG.test(liuEmail)) {
      window.liuAdminToast('邮箱格式不正确', 'error');
      liuEmailInput.focus();
      return;
    }

    var liuPayload = {
      username: liuUsername,
      email: liuEmail,
      role: liuRole
    };
    if (!liuIsEdit || liuPassword !== '') {
      liuPayload.password = liuPassword;
    }

    var liuUrl = liuIsEdit ? '/api/admin/user/' + liuState.editingId : '/api/admin/user/add';

    window.liuAdminSetLoading(liuSubmitBtn, true, '保存中…');
    window
      .liuAdminFetch(liuUrl, {
        method: liuIsEdit ? 'PUT' : 'POST',
        body: liuPayload
      })
      .then(function () {
        window.liuAdminToast(liuIsEdit ? '用户修改成功' : '用户新增成功', 'success');
        liuCloseModal();
        if (!liuIsEdit) {
          liuState.page = 1;
        }
        return liuLoadList();
      })
      .catch(function (liuError) {
        window.liuAdminToast((liuIsEdit ? '修改失败：' : '新增失败：') + liuError.message, 'error');
      })
      .then(function () {
        window.liuAdminSetLoading(liuSubmitBtn, false);
      });
  }

  function liuHandleDelete(liuId) {
    var liuUser = liuFindUser(liuId);
    if (!liuUser) {
      return;
    }

    window.liuAdminConfirm('确定要删除用户「' + liuUser.username + '」吗？删除后无法恢复。', '删除用户').then(function (liuConfirmed) {
      if (!liuConfirmed) {
        return;
      }
      window
        .liuAdminFetch('/api/admin/user/' + liuId, { method: 'DELETE' })
        .then(function () {
          window.liuAdminToast('用户删除成功', 'success');
          if (liuState.list.length === 1 && liuState.page > 1) {
            liuState.page -= 1;
          }
          return liuLoadList();
        })
        .catch(function (liuError) {
          window.liuAdminToast('删除失败：' + liuError.message, 'error');
        });
    });
  }

  /* ---------------------------- 事件绑定 ---------------------------- */

  function liuHandleSearch() {
    liuState.kw = liuKwInput.value.trim();
    liuState.page = 1;
    liuLoadList();
  }

  document.getElementById('liuUserAddBtn').addEventListener('click', function () {
    liuOpenModal(null);
  });
  document.getElementById('liuUserSearchBtn').addEventListener('click', liuHandleSearch);
  document.getElementById('liuUserResetBtn').addEventListener('click', function () {
    liuKwInput.value = '';
    liuState.kw = '';
    liuState.page = 1;
    liuLoadList();
  });
  liuKwInput.addEventListener('keydown', function (liuEvent) {
    if (liuEvent.key === 'Enter') {
      liuHandleSearch();
    }
  });

  liuPrevBtn.addEventListener('click', function () {
    if (liuState.page > 1) {
      liuState.page -= 1;
      liuLoadList();
    }
  });
  liuNextBtn.addEventListener('click', function () {
    var liuTotalPages = Math.max(1, Math.ceil(liuState.total / liuState.size));
    if (liuState.page < liuTotalPages) {
      liuState.page += 1;
      liuLoadList();
    }
  });
  liuPageNums.addEventListener('click', function (liuEvent) {
    var liuPage = liuEvent.target.getAttribute('data-page');
    if (liuPage) {
      liuState.page = Number(liuPage);
      liuLoadList();
    }
  });

  liuTbody.addEventListener('click', function (liuEvent) {
    var liuButton = liuEvent.target.closest('[data-liu-action]');
    if (!liuButton) {
      return;
    }
    var liuId = liuButton.getAttribute('data-id');
    if (liuButton.getAttribute('data-liu-action') === 'edit') {
      liuOpenModal(liuFindUser(liuId));
    } else {
      liuHandleDelete(liuId);
    }
  });

  document.getElementById('liuUserModalClose').addEventListener('click', liuCloseModal);
  document.getElementById('liuUserCancelBtn').addEventListener('click', liuCloseModal);
  liuMask.addEventListener('click', function (liuEvent) {
    if (liuEvent.target === liuMask) {
      liuCloseModal();
    }
  });
  document.addEventListener('keydown', function (liuEvent) {
    if (liuEvent.key === 'Escape' && liuMask.classList.contains('liu-is-open')) {
      liuCloseModal();
    }
  });
  liuPasswordInput.addEventListener('input', function () {
    var liuLength = liuPasswordInput.value.length;
    if (liuLength === 0) {
      liuPasswordHint.textContent = liuState.editingId !== null ? '如需修改密码，请输入不少于 6 位字符' : '密码长度不少于 6 位';
      liuPasswordHint.className = 'liu-admin-field-hint';
    } else if (liuLength < 6) {
      liuPasswordHint.textContent = '密码长度不能少于 6 位';
      liuPasswordHint.className = 'liu-admin-field-hint liu-is-error';
    } else {
      liuPasswordHint.textContent = '密码格式校验通过';
      liuPasswordHint.className = 'liu-admin-field-hint liu-is-ok';
    }
  });
  liuForm.addEventListener('submit', liuHandleSubmit);

  /* ---------------------------- 初始化 ---------------------------- */

  liuLoadList();
})();
