@echo off
chcp 65001 > nul
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║      📦 MongoDB Автоматическая Установка для Windows      ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Проверка прав администратора
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ Требуются права администратора!
    echo 💡 Запустите этот файл от имени администратора
    echo    ^(Правый клик → Запуск от имени администратора^)
    pause
    exit /b 1
)

echo ✅ Проверка прав администратора: OK
echo.

REM Проверка, установлен ли MongoDB
where mongod >nul 2>&1
if %errorLevel% equ 0 (
    echo ✅ MongoDB уже установлен!
    mongod --version
    echo.
    goto :check_service
)

echo 📥 MongoDB не найден. Начинаем установку...
echo.
echo 🌐 Открываем страницу загрузки MongoDB...
echo.
echo 📋 Инструкции:
echo    1. Скачайте MongoDB Community Server MSI
echo    2. Запустите установщик
echo    3. Выберите "Complete" установку
echo    4. ✅ ВАЖНО: Поставьте галочку "Install MongoDB as a Service"
echo    5. Завершите установку
echo.

REM Открываем страницу загрузки
start https://www.mongodb.com/try/download/community

echo.
echo ⏳ Дождитесь установки MongoDB и нажмите любую клавишу...
pause >nul

:check_service
echo.
echo 🔍 Проверяем службу MongoDB...

sc query MongoDB >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ Служба MongoDB не найдена
    echo 💡 Убедитесь, что при установке была выбрана опция "Install as a Service"
    echo.
    goto :create_dirs
)

echo ✅ Служба MongoDB найдена
echo.

REM Запуск службы
echo 🚀 Запускаем MongoDB...
net start MongoDB >nul 2>&1

sc query MongoDB | find "RUNNING" >nul
if %errorLevel% equ 0 (
    echo ✅ MongoDB запущен успешно!
) else (
    echo ⚠️  MongoDB не запущен. Попробуйте вручную: net start MongoDB
)

:create_dirs
echo.
echo 📁 Создаем необходимые директории...

if not exist "%cd%\data" mkdir "%cd%\data"
if not exist "%cd%\data\db" mkdir "%cd%\data\db"
if not exist "%cd%\uploads" mkdir "%cd%\uploads"

echo ✅ Директории созданы
echo.

:test_connection
echo 🔌 Проверяем подключение к MongoDB...
echo.

REM Проверка доступности порта
netstat -an | find ":27017" >nul
if %errorLevel% equ 0 (
    echo ✅ MongoDB слушает на порту 27017
) else (
    echo ⚠️  Порт 27017 не доступен
)

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                    ✅ Установка завершена!                 ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo 📋 Следующие шаги:
echo.
echo    1. Установите зависимости проекта:
echo       npm install
echo.
echo    2. Настройте базу данных:
echo       npm run db:setup
echo.
echo    3. Запустите проект:
echo       npm run dev
echo.
echo 🌐 MongoDB будет доступен на: mongodb://localhost:27017
echo 📊 База данных: mini_shop
echo.

pause

