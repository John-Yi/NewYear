@echo off
chcp 65001 >nul
echo ==========================================
echo      过年模拟器 - 快速启动脚本
echo ==========================================
echo.

REM Cocos Creator 3.8.5 安装路径
set COCOS_PATH=C:\ProgramData\cocos\editors\Creator\3.8.5\CocosCreator.exe

if not exist "%COCOS_PATH%" (
    echo [错误] 未找到 Cocos Creator 3.8.5
    echo 请确认安装路径: %COCOS_PATH%
    echo.
    echo 如果路径不同，请修改此脚本中的 COCOS_PATH 变量
    pause
    exit /b 1
)

echo [信息] 找到 Cocos Creator 3.8.5

echo [1/4] 正在检查项目结构...
if not exist "assets\scripts" (
    echo [错误] 项目结构不完整，请确保在正确的目录运行此脚本
    pause
    exit /b 1
)

if not exist ".creator\project.json" (
    echo [警告] 未找到.creator/project.json，项目可能无法正常识别
)

echo [2/4] 正在检查场景文件...
if not exist "assets\scenes\Bootstrap.scene" (
    echo [警告] Bootstrap.scene 不存在
)

echo [3/4] 正在启动Cocos Creator...
echo 项目路径: %cd%
echo 程序路径: %COCOS_PATH%
echo.

REM 启动Cocos Creator并打开项目
start "" "%COCOS_PATH%" --path "%cd%"

echo [4/4] Cocos Creator已启动！
echo.
echo ==========================================
echo 后续步骤：
echo 1. 等待Cocos Creator完全加载（约10-30秒）
echo 2. 检查资源管理器是否显示所有文件
echo 3. 打开 Bootstrap.scene 场景
echo 4. 点击 Preview 按钮预览游戏
echo.
echo 如遇问题请参考 SETUP_GUIDE.md
echo ==========================================
echo.
pause
