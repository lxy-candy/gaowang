@echo off
chcp 65001 >nul
REM 姓名：刘馨月 | 学号：24001011127 |
REM 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
REM 说明：一键启动后端服务（Express，端口 1127），并托管 frontend 目录

cd /d "%~dp0backend"

if not exist "node_modules" (
  echo [1/2] 未检测到依赖，正在安装...
  call cnpm i
  if errorlevel 1 (
    echo cnpm 安装失败，改用 npm 安装...
    call npm i
  )
  if errorlevel 1 (
    echo 依赖安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
) else (
  echo [1/2] 依赖已存在，跳过安装。
)

echo [2/2] 正在启动后端服务：http://localhost:1127
node app.js

if errorlevel 1 (
  echo 后端服务启动失败，请检查 Node.js 环境与 backend/.env 配置。
  pause
)
