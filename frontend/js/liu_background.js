/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：全站烘焙风 canvas 面粉颗粒背景，浅色小颗粒缓慢漂浮，依赖 #liuBgCanvas
 */
(function () {
  'use strict';

  var liuCanvas = document.getElementById('liuBgCanvas');
  if (!liuCanvas) {
    console.error('未找到背景画布元素 #liuBgCanvas');
    return;
  }

  var liuCtx = liuCanvas.getContext('2d');
  var liuWidth = 0;
  var liuHeight = 0;
  var liuFlourList = [];
  var liuFrameId = 0;
  var liuResizeTimer = 0;
  var liuReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var liuColorList = [
    '255, 255, 255',
    '255, 250, 240',
    '244, 228, 204'
  ];

  // 根据屏幕面积生成面粉颗粒，PC 全屏固定背景
  function liuCreateFlour() {
    var liuCount = Math.min(150, Math.max(48, Math.round((liuWidth * liuHeight) / 16000)));
    var liuIndex = 0;

    liuFlourList = [];
    for (liuIndex = 0; liuIndex < liuCount; liuIndex = liuIndex + 1) {
      liuFlourList.push({
        liuX: Math.random() * liuWidth,
        liuY: Math.random() * liuHeight,
        liuVx: (Math.random() - 0.35) * 0.22,
        liuVy: Math.random() * 0.22 + 0.03,
        liuRadius: Math.random() * 1.9 + 0.7,
        liuAlpha: Math.random() * 0.45 + 0.25,
        liuColor: liuColorList[Math.floor(Math.random() * liuColorList.length)]
      });
    }
  }

  function liuResizeCanvas() {
    var liuDpr = window.devicePixelRatio || 1;

    liuWidth = window.innerWidth;
    liuHeight = window.innerHeight;
    liuCanvas.width = Math.round(liuWidth * liuDpr);
    liuCanvas.height = Math.round(liuHeight * liuDpr);
    liuCanvas.style.width = liuWidth + 'px';
    liuCanvas.style.height = liuHeight + 'px';
    liuCtx.setTransform(liuDpr, 0, 0, liuDpr, 0, 0);
    liuCreateFlour();
  }

  function liuDrawFlour() {
    var liuIndex = 0;

    liuCtx.clearRect(0, 0, liuWidth, liuHeight);

    for (liuIndex = 0; liuIndex < liuFlourList.length; liuIndex = liuIndex + 1) {
      var liuFlour = liuFlourList[liuIndex];

      if (!liuReducedMotion) {
        liuFlour.liuX = liuFlour.liuX + liuFlour.liuVx;
        liuFlour.liuY = liuFlour.liuY + liuFlour.liuVy;
      }

      if (liuFlour.liuX < -20) {
        liuFlour.liuX = liuWidth + 20;
      }
      if (liuFlour.liuX > liuWidth + 20) {
        liuFlour.liuX = -20;
      }
      if (liuFlour.liuY > liuHeight + 20) {
        liuFlour.liuY = -20;
        liuFlour.liuX = Math.random() * liuWidth;
      }
      if (liuFlour.liuY < -20) {
        liuFlour.liuY = liuHeight + 20;
      }

      liuCtx.beginPath();
      liuCtx.arc(liuFlour.liuX, liuFlour.liuY, liuFlour.liuRadius, 0, Math.PI * 2);
      liuCtx.fillStyle = 'rgba(' + liuFlour.liuColor + ', ' + liuFlour.liuAlpha.toFixed(2) + ')';
      liuCtx.fill();
    }

    liuFrameId = window.requestAnimationFrame(liuDrawFlour);
  }

  window.addEventListener('resize', function () {
    window.clearTimeout(liuResizeTimer);
    liuResizeTimer = window.setTimeout(function () {
      liuResizeCanvas();
    }, 180);
  });

  window.addEventListener('beforeunload', function () {
    window.cancelAnimationFrame(liuFrameId);
  });

  liuResizeCanvas();
  liuDrawFlour();
})();
