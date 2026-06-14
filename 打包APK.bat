@echo off
chcp 65001 >nul
title 魔方公式练习 - 打包 APK
cd /d "%~dp0"

echo ============================================
echo    魔方公式练习  一键重新打包 APK
echo ============================================
echo.

REM —— 指向本机已安装的 JDK 21 和 Android SDK(安装位置如有变动,改这两行)——
set "JAVA_HOME=C:\Users\Jiang\android-tools\jdk-21\jdk-21.0.11+10"
set "ANDROID_HOME=C:\Users\Jiang\android-tools\sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%PATH%"

echo [1/3] 构建前端 (vite build) 并同步到 Android...
call npx vite build || goto :err
call npx cap sync android || goto :err

echo [2/3] 编译 APK (gradlew assembleDebug)...
pushd android
call gradlew.bat assembleDebug --no-daemon || (popd & goto :err)
popd

echo [3/3] 复制 APK 到项目根目录...
copy /Y "android\app\build\outputs\apk\debug\app-debug.apk" "魔方公式练习.apk" >nul

echo.
echo ============================================
echo  打包完成!APK 在:
echo    %~dp0魔方公式练习.apk
echo  把它传到手机安装即可。
echo ============================================
echo.
pause
exit /b 0

:err
echo.
echo [x] 打包失败,请把上面的报错发出来。
pause
exit /b 1
