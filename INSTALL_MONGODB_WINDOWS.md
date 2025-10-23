# 📦 Установка MongoDB на Windows

## 🎯 Быстрая установка

### Вариант 1: Автоматическая установка (РЕКОМЕНДУЕТСЯ)

Просто запустите файл:
```bash
install-mongodb-auto.bat
```

Скрипт автоматически:
- ✅ Скачает MongoDB Community Edition
- ✅ Установит MongoDB
- ✅ Создаст папки для данных
- ✅ Запустит MongoDB как службу Windows
- ✅ Проверит подключение

---

### Вариант 2: Ручная установка

#### Шаг 1: Скачать MongoDB
1. Перейдите на [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Выберите:
   - **Version**: Latest (например, 7.0.x)
   - **Platform**: Windows
   - **Package**: MSI
3. Нажмите **Download**

#### Шаг 2: Установить MongoDB
1. Запустите скачанный `.msi` файл
2. Выберите **Complete** установку
3. **Важно**: Поставьте галочку **"Install MongoDB as a Service"**
4. Оставьте настройки по умолчанию
5. Дождитесь завершения установки

#### Шаг 3: Проверка установки
Откройте PowerShell и выполните:
```powershell
mongod --version
```

Если видите версию MongoDB — установка успешна!

---

## 🚀 Запуск MongoDB

### Автоматический запуск (как служба Windows)
MongoDB уже запущен автоматически как служба Windows.

Проверить статус:
```bash
check-mongodb.bat
```

### Ручной запуск (если нужно)
```bash
start-mongodb.bat
```

---

## 🔧 Настройка для Mini Shop

### 1. Проверить подключение
```bash
npm run db:test
```

### 2. Создать базу данных и заполнить данными
```bash
npm run db:setup
```

---

## 📊 Структура MongoDB для проекта

```
mini_shop (database)
  ├── products (collection)    - Товары (кроссовки)
  ├── users (collection)       - Пользователи
  ├── admins (collection)      - Администраторы
  └── orders (collection)      - Заказы
```

---

## 🛠️ Полезные команды

### Проверка статуса MongoDB
```bash
sc query MongoDB
```

### Остановка MongoDB
```bash
net stop MongoDB
```

### Запуск MongoDB
```bash
net start MongoDB
```

### MongoDB Shell (командная строка)
```bash
mongosh
```

Внутри mongosh:
```javascript
// Показать все базы данных
show dbs

// Переключиться на mini_shop
use mini_shop

// Показать все коллекции
show collections

// Найти все продукты
db.products.find()

// Выйти
exit
```

---

## 🌐 MongoDB Atlas (облачная альтернатива)

Если не хотите устанавливать локально, используйте бесплатный MongoDB Atlas:

1. Зарегистрируйтесь на [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Создайте бесплатный кластер (M0 Free Tier)
3. Получите строку подключения (Connection String)
4. Вставьте в `config.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mini_shop
   ```

**Преимущества Atlas:**
- ✅ Не нужно устанавливать ничего локально
- ✅ Автоматические бэкапы
- ✅ Доступ из любого места
- ✅ Бесплатно до 512 МБ

---

## ❓ Решение проблем

### MongoDB не запускается
1. Проверьте, не занят ли порт 27017:
   ```bash
   netstat -ano | findstr :27017
   ```
2. Перезапустите службу:
   ```bash
   net stop MongoDB
   net start MongoDB
   ```

### Ошибка доступа
Запустите PowerShell **от имени администратора**

### MongoDB не найден
Добавьте в PATH:
```
C:\Program Files\MongoDB\Server\7.0\bin
```

---

## 🎉 Готово!

После установки MongoDB запустите проект:

```bash
npm run dev
```

Проект автоматически подключится к MongoDB! 🚀

