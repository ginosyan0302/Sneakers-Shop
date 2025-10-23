# 🍃 MongoDB Setup Guide for Mini Shop

## 📋 Quick Start (3 шага)

### 1. Установка MongoDB
```bash
# Запустите автоматический установщик
install-mongodb-auto.bat
```

### 2. Настройка базы данных
```bash
# Тест подключения
npm run db:test

# Загрузка данных (products, users, orders)
npm run db:setup
```

### 3. Запуск приложения
```bash
# Запуск frontend + backend
npm run dev
```

✅ **Готово!** Приложение доступно на http://localhost:3000

---

## 📖 Подробная инструкция

### Вариант 1: Локальный MongoDB (Рекомендуется для разработки)

#### Шаг 1: Установка MongoDB на Windows

**Автоматическая установка:**
```bash
install-mongodb-auto.bat
```

**Ручная установка:**
1. Скачайте [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Запустите `.msi` установщик
3. Выберите **"Complete"** установку
4. ✅ **Важно**: Поставьте галочку **"Install MongoDB as a Service"**
5. Завершите установку

#### Шаг 2: Проверка установки

```bash
# Проверить версию
mongod --version

# Проверить статус службы
check-mongodb.bat

# Или вручную
sc query MongoDB
```

#### Шаг 3: Запуск MongoDB

MongoDB автоматически запускается как служба Windows.

**Управление службой:**
```bash
# Запуск
net start MongoDB

# Остановка
net stop MongoDB

# Перезапуск
net stop MongoDB && net start MongoDB
```

#### Шаг 4: Настройка приложения

Файл `config.env` уже настроен:
```env
MONGODB_URI=mongodb://localhost:27017/mini_shop
```

#### Шаг 5: Заполнение данными

```bash
# Тест подключения
npm run db:test

# Загрузка всех данных
npm run db:setup
```

Это создаст:
- ✅ 17 продуктов (кроссовки)
- ✅ Админ аккаунт (admin/admin123)
- ✅ Тестовые пользователи
- ✅ Примеры заказов

---

### Вариант 2: MongoDB Atlas (Cloud)

**Преимущества:**
- Бесплатный tier (512 MB)
- Не нужно устанавливать локально
- Автоматические бэкапы
- Доступ из любого места

**Шаги:**

1. **Регистрация**
   - Перейдите на [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
   - Создайте аккаунт

2. **Создание кластера**
   - Выберите **"Build a Database"**
   - Выберите **"M0 FREE"** tier
   - Выберите ближайший регион
   - Нажмите **"Create"**

3. **Настройка доступа**
   - **Database Access**: Создайте пользователя БД
   - **Network Access**: Добавьте IP `0.0.0.0/0` (для разработки)

4. **Получение строки подключения**
   - Нажмите **"Connect"**
   - Выберите **"Connect your application"**
   - Скопируйте Connection String

5. **Обновите config.env**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mini_shop
   ```
   Замените `username` и `password` на ваши данные

6. **Тест подключения**
   ```bash
   npm run db:test
   npm run db:setup
   ```

---

## 🛠️ Полезные команды

### Управление MongoDB

```bash
# Проверка статуса
check-mongodb.bat

# Запуск службы
start-mongodb.bat

# Остановка
net stop MongoDB

# Проверка порта
netstat -an | findstr :27017
```

### MongoDB Shell (mongosh)

```bash
# Запуск
mongosh

# Внутри mongosh:
show dbs                    # Список баз данных
use mini_shop              # Переключиться на БД
show collections           # Список коллекций

# Примеры запросов:
db.products.find()                          # Все продукты
db.products.findOne({ featured: true })    # Один featured продукт
db.products.countDocuments()               # Количество продуктов
db.users.find().pretty()                   # Все пользователи (красиво)
db.orders.find().sort({ createdAt: -1 })  # Заказы (новые сначала)

# Выход
exit
```

### Приложение

```bash
# Тест базы данных
npm run db:test

# Загрузка данных
npm run db:seed

# Полная настройка (seed)
npm run db:setup

# Очистка и пересоздание
npm run db:reset

# Запуск приложения
npm run dev                 # Frontend + Backend
npm run server              # Только Backend
npm run client              # Только Frontend
```

---

## 📊 Структура базы данных

### Collections (Коллекции)

#### 1. products
```javascript
{
  _id: "prod_xxx",
  name: "Nike Air Max 270",
  brand: "Nike",
  price: 150,
  originalPrice: 200,
  discount: 25,
  description: "...",
  images: ["/uploads/img1.jpg"],
  sizes: ["7", "8", "9", "10"],
  colors: ["Black", "White"],
  category: "Running",
  stockQuantity: 50,
  featured: true,
  inStock: true,
  onSale: true,
  createdAt: Date,
  updatedAt: Date
}
```

#### 2. users
```javascript
{
  _id: "user_xxx",
  name: "John Doe",
  email: "john@example.com",
  password: "$2a$10$...",  // hashed
  phone: "+1234567890",
  address: "123 Main St",
  createdAt: Date,
  updatedAt: Date
}
```

#### 3. admins
```javascript
{
  _id: "admin_xxx",
  username: "admin",
  email: "admin@minishop.com",
  password: "$2a$10$...",  // hashed
  name: "Admin User",
  createdAt: Date,
  updatedAt: Date
}
```

#### 4. orders
```javascript
{
  _id: "order_xxx",
  userId: "user_xxx",  // может быть null для гостей
  customerName: "John Doe",
  customerEmail: "john@example.com",
  customerPhone: "+1234567890",
  shippingAddress: "123 Main St",
  items: [
    {
      product: "prod_xxx",
      productName: "Nike Air Max",
      productBrand: "Nike",
      productImage: "/uploads/img.jpg",
      quantity: 2,
      size: "9",
      color: "Black",
      price: 150
    }
  ],
  totalAmount: 300,
  paymentMethod: "card",  // cash | card | online
  status: "pending",       // pending | confirmed | shipped | delivered | cancelled
  notes: "Leave at door",
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔍 Индексы

Для оптимальной производительности созданы индексы:

### Products
- `{ name: 'text', description: 'text' }` - Полнотекстовый поиск
- `{ category: 1 }` - Быстрая фильтрация по категории
- `{ featured: 1 }` - Featured продукты
- `{ price: 1 }` - Сортировка по цене

### Users
- `{ email: 1 }` - Unique index для email

### Admins
- `{ username: 1 }` - Unique index для username
- `{ email: 1 }` - Unique index для email

### Orders
- `{ userId: 1 }` - Заказы пользователя
- `{ status: 1 }` - Фильтрация по статусу
- `{ createdAt: -1 }` - Сортировка по дате

---

## 🚀 Производительность

### Рекомендации:

1. **Используйте projection** (выбор полей)
   ```javascript
   Product.find({}, 'name price images')  // Только нужные поля
   ```

2. **Лимитируйте результаты**
   ```javascript
   Product.find().limit(20)
   ```

3. **Используйте lean()** для быстрого чтения
   ```javascript
   Product.find().lean()  // Возвращает plain objects
   ```

4. **Пагинация**
   ```javascript
   Product.find()
     .skip((page - 1) * limit)
     .limit(limit)
   ```

5. **Агрегация** для сложных запросов
   ```javascript
   Order.aggregate([
     { $match: { status: 'delivered' } },
     { $group: { _id: null, total: { $sum: '$totalAmount' } } }
   ])
   ```

---

## ❓ Решение проблем

### MongoDB не подключается

**Проблема**: `MongoServerError: connect ECONNREFUSED`

**Решение**:
```bash
# 1. Проверить, запущен ли MongoDB
check-mongodb.bat

# 2. Запустить службу
net start MongoDB

# 3. Проверить порт
netstat -an | findstr :27017

# 4. Проверить config.env
# MONGODB_URI=mongodb://localhost:27017/mini_shop
```

### Ошибка доступа

**Проблема**: Access denied

**Решение**:
- Запустите PowerShell/CMD **от имени администратора**
- Проверьте права пользователя Windows

### Порт занят

**Проблема**: Port 27017 already in use

**Решение**:
```bash
# Найти процесс
netstat -ano | findstr :27017

# Убить процесс (замените PID)
taskkill /PID <PID> /F
```

### MongoDB не найден

**Проблема**: `mongod is not recognized`

**Решение**:
Добавьте MongoDB в PATH:
1. Откройте "Environment Variables"
2. Добавьте в PATH:
   ```
   C:\Program Files\MongoDB\Server\7.0\bin
   ```

### База данных пустая

**Проблема**: No data after db:setup

**Решение**:
```bash
# Проверить наличие JSON файлов
dir data\*.json

# Пересоздать данные
npm run db:reset
```

---

## 📚 Дополнительные ресурсы

### Документация:
- [MongoDB Official Docs](https://docs.mongodb.com/)
- [Mongoose Guide](https://mongoosejs.com/docs/guide.html)
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)

### Инструменты:
- **MongoDB Compass**: GUI для MongoDB ([скачать](https://www.mongodb.com/products/compass))
- **Studio 3T**: Продвинутый MongoDB IDE
- **mongosh**: Официальная командная строка

### Обучение:
- [MongoDB University](https://university.mongodb.com/) - Бесплатные курсы
- [Mongoose Getting Started](https://mongoosejs.com/docs/)

---

## 🎉 Готово!

После успешной настройки у вас будет:

✅ MongoDB запущен локально или в облаке  
✅ База данных `mini_shop` с данными  
✅ 17 продуктов в каталоге  
✅ Админ панель доступна  
✅ API endpoints работают  
✅ Frontend подключен к backend  

**Следующие шаги:**
1. Откройте http://localhost:3000
2. Войдите как админ (admin/admin123)
3. Начните разработку!

Удачи! 🚀

