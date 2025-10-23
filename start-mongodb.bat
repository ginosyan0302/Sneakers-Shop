@echo off
chcp 65001 > nul
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║               🚀 Запуск MongoDB                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Проверка прав администратора
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ Требуются права администратора для запуска службы
    echo 💡 Запустите от имени администратора
    pause
    exit /b 1
)

echo 🚀 Запускаем службу MongoDB...
net start MongoDB

if %errorLevel% equ 0 (
    echo.
    echo ✅ MongoDB успешно запущен!
    echo 🌐 Доступен на: mongodb://localhost:27017
) else (
    echo.
    echo ❌ Ошибка запуска MongoDB
    echo 💡 Возможно, служба уже запущена
)

echo.
pause
