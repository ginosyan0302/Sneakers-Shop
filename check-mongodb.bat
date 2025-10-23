@echo off
chcp 65001 > nul
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║            🔍 Проверка статуса MongoDB                     ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Проверка установки MongoDB
where mongod >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ MongoDB не установлен
    echo.
    echo 💡 Для установки запустите: install-mongodb-auto.bat
    echo.
    pause
    exit /b 1
)

echo ✅ MongoDB установлен
mongod --version | findstr "db version"
echo.

REM Проверка службы MongoDB
echo 🔍 Проверка службы MongoDB...
sc query MongoDB >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ Служба MongoDB не найдена
    echo.
    goto :check_port
)

echo ✅ Служба MongoDB найдена
echo.

sc query MongoDB | find "RUNNING" >nul
if %errorLevel% equ 0 (
    echo ✅ Статус: ЗАПУЩЕН
) else (
    echo ❌ Статус: ОСТАНОВЛЕН
    echo.
    echo 💡 Для запуска выполните: net start MongoDB
)

:check_port
echo.
echo 🔍 Проверка порта 27017...
netstat -an | find ":27017" >nul
if %errorLevel% equ 0 (
    echo ✅ MongoDB слушает на порту 27017
) else (
    echo ❌ Порт 27017 не занят
    echo 💡 MongoDB не запущен
)

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                    Информация                              ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo 🌐 URL: mongodb://localhost:27017
echo 📊 База данных: mini_shop
echo 📂 Путь данных: C:\Program Files\MongoDB\Server\7.0\data
echo.
echo Команды управления:
echo   Запуск:     net start MongoDB
echo   Остановка:  net stop MongoDB
echo   Перезапуск: net stop MongoDB ^&^& net start MongoDB
echo.

pause

