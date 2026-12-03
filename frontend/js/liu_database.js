/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接页交互逻辑，调用后端 /api/database/test 验证连接
 */
(function () {
  'use strict';

  var liuForm = document.getElementById('liuDbForm');
  var liuUserInput = document.getElementById('liuDbUser');
  var liuPasswordInput = document.getElementById('liuDbPassword');
  var liuEyeButton = document.getElementById('liuDbEye');
  var liuResetButton = document.getElementById('liuDbReset');
  var liuSubmitButton = document.getElementById('liuDbSubmit');
  var liuResult = document.getElementById('liuDbResult');

  // 渲染结果面板：type 为 success / error / loading
  function liuShowResult(liuType, liuTitle, liuDetailList) {
    liuResult.className = 'liu-db-result liu-db-result-' + liuType;
    liuResult.textContent = '';

    var liuTitleNode = document.createElement('p');
    liuTitleNode.className = 'liu-db-result-title';
    liuTitleNode.textContent = liuTitle;
    liuResult.appendChild(liuTitleNode);

    if (liuDetailList) {
      liuDetailList.forEach(function (liuItem) {
        var liuRowNode = document.createElement('p');
        liuRowNode.className = 'liu-db-result-row';

        var liuLabelNode = document.createElement('span');
        liuLabelNode.className = 'liu-db-result-label';
        liuLabelNode.textContent = liuItem.liuLabel;

        var liuValueNode = document.createElement('span');
        liuValueNode.textContent = liuItem.liuValue;

        liuRowNode.appendChild(liuLabelNode);
        liuRowNode.appendChild(liuValueNode);
        liuResult.appendChild(liuRowNode);
      });
    }
  }

  function liuShowIdleResult() {
    liuResult.className = 'liu-db-result';
    liuResult.textContent = '默认账号为 root / root，点击上方按钮检测数据库连接。';
  }

  function liuSetLoading(liuLoading) {
    liuSubmitButton.disabled = liuLoading;
    liuSubmitButton.textContent = liuLoading ? '连接中…' : '连接数据库';
  }

  function liuHandleSubmit(liuEvent) {
    liuEvent.preventDefault();

    var liuUser = liuUserInput.value.trim();
    var liuPassword = liuPasswordInput.value;

    if (!liuUser || !liuPassword) {
      console.error('数据库连接参数不完整：用户名或密码为空');
      liuShowResult('error', '连接失败', [
        { liuLabel: '原因', liuValue: '用户名和密码不能为空' }
      ]);
      return;
    }

    liuSetLoading(true);
    liuShowResult('loading', '正在连接数据库…', null);

    fetch('/api/database/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: liuUser, password: liuPassword })
    })
      .then(function (liuResponse) {
        return liuResponse.json();
      })
      .then(function (liuResultData) {
        console.log('数据库连接接口返回：', liuResultData);

        if (liuResultData.code === 0) {
          liuShowResult('success', '连接成功', [
            { liuLabel: '主机', liuValue: liuResultData.data.host },
            { liuLabel: '数据库', liuValue: liuResultData.data.database },
            { liuLabel: 'MySQL 版本', liuValue: liuResultData.data.version },
            { liuLabel: '数据表', liuValue: liuResultData.data.tableCount + ' 张' }
          ]);
        } else {
          console.error('数据库连接失败：', liuResultData.msg);
          liuShowResult('error', '连接失败', [
            { liuLabel: '原因', liuValue: liuResultData.msg }
          ]);
        }
      })
      .catch(function (liuError) {
        console.error('数据库连接请求异常：', liuError);
        liuShowResult('error', '连接失败', [
          { liuLabel: '原因', liuValue: '无法请求后端服务，请确认服务已在 1127 端口启动' }
        ]);
      })
      .then(function () {
        liuSetLoading(false);
      });
  }

  liuForm.addEventListener('submit', liuHandleSubmit);

  liuEyeButton.addEventListener('click', function () {
    var liuIsPassword = liuPasswordInput.type === 'password';
    liuPasswordInput.type = liuIsPassword ? 'text' : 'password';
    liuEyeButton.textContent = liuIsPassword ? '隐藏' : '显示';
  });

  liuResetButton.addEventListener('click', function () {
    window.setTimeout(function () {
      liuPasswordInput.type = 'password';
      liuEyeButton.textContent = '显示';
      liuShowIdleResult();
    }, 0);
  });
})();
