@echo off
setlocal DisableDelayedExpansion
"%SystemRoot%\System32\chcp.com" 65001 >nul
title OpenAI Developers 中文学习文档 V8.2
set "OPENAI_ZH_V82_LAUNCH_SCRIPT=%~dp0网站文件\启动.ps1"
if not exist "%OPENAI_ZH_V82_LAUNCH_SCRIPT%" (
    echo 找不到相对入口：网站文件\启动.ps1
    pause
    exit /b 2
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -Command "& $env:OPENAI_ZH_V82_LAUNCH_SCRIPT -NoBrowser:($env:OPENAI_ZH_NO_BROWSER -eq '1')"
if errorlevel 1 (
    echo.
    echo V8.2 启动未完成，请保留上面的提示信息。
    pause
    exit /b 1
)
exit /b 0

