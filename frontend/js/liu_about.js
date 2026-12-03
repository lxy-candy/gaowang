/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：烘焙课堂交互，知识分类 tab 选项卡切换
 */
(function () {
  'use strict';

  var liuTabButtons = document.querySelectorAll('.liu-tab-btn');
  var liuTabPanels = document.querySelectorAll('.liu-tab-panel');

  function liuActivateTab(liuTargetId) {
    Array.prototype.forEach.call(liuTabButtons, function (liuButton) {
      var liuIsActive = liuButton.getAttribute('data-tab') === liuTargetId;
      liuButton.classList.toggle('liu-active', liuIsActive);
      liuButton.setAttribute('aria-selected', liuIsActive ? 'true' : 'false');
    });

    Array.prototype.forEach.call(liuTabPanels, function (liuPanel) {
      liuPanel.classList.toggle('liu-active', liuPanel.id === liuTargetId);
    });

    console.log('烘焙课堂切换到：', liuTargetId);
  }

  Array.prototype.forEach.call(liuTabButtons, function (liuButton) {
    liuButton.addEventListener('click', function () {
      liuActivateTab(liuButton.getAttribute('data-tab'));
    });
  });
})();
