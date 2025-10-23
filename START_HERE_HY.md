# 🚀 ՍԿՍԵԼ ԱՅՍՏԵՂԻՑ

## 🎉 Շնորհավորում եմ! Ձեր պրոյեկտը հիմա օգտագործում է MongoDB!

**Կարևոր:** PostgreSQL-ը հեռացված է, և պրոյեկտը հիմա աշխատում է MongoDB-ով։

---

## ⚡ Արագ սկիզբ (3 քայլ)

### Քայլ 1: Տեղադրել MongoDB
```bash
install-mongodb-auto.bat
```
Սա կբացի ներբեռնման էջը և կուղեկցի տեղադրման գործընթացին։

### Քայլ 2: Կարգավորել տվյալների բազան
```bash
npm run db:setup
```
Սա կստեղծի բազան և կլցնի տվյալներով (17 ապրանք, ադմին հաշիվ, օրինակ օգտատերեր)։

### Քայլ 3: Գործարկել հավելվածը
```bash
npm run dev
```
Սա կգործարկի և՛ frontend-ը, և՛ backend-ը միաժամանակ։

✅ **Պատրա՛ստ է!** Բացեք http://localhost:3000

---

## 📋 Ամբողջական ուղեցույց

### Նախադրյալներ

Ստուգեք, որ ունեք:
- ✅ Node.js (v16 կամ ավելի բարձր)
- ✅ npm

### Քայլ առ քայլ տեղադրում

#### 1. MongoDB տեղադրում

**Ավտոմատ եղանակ (Խորհուրդ է տրվում):**
```bash
install-mongodb-auto.bat
```

Սա կ՝
1. Բացի MongoDB ներբեռնման էջը
2. Ուղեկցի տեղադրմանը
3. Ստուգի կապը
4. Ստեղծի անհրաժեշտ թղթապանակները

**Ձեռքով տեղադրում:**
1. Գնացեք [mongodb.com/download](https://www.mongodb.com/try/download/community)
2. Ներբեռնեք **MongoDB Community Server** (Windows)
3. Գործարկեք `.msi` ֆայլը
4. Ընտրեք **"Complete"** տեղադրում
5. ✅ **Կարևոր:** Նշեք **"Install MongoDB as a Service"**
6. Ավարտեք տեղադրումը

#### 2. Ստուգել MongoDB-ն

```bash
# Ստուգել կարգավիճակը
check-mongodb.bat

# Կամ ձեռքով
mongod --version
```

Եթե MongoDB-ն չի գործարկված:
```bash
net start MongoDB
```

#### 3. Պրոյեկտի կարգավորում

Զայրացույցները արդեն տեղադրված են, բայց եթե ոչ՝
```bash
npm install
```

#### 4. Տվյալների բազայի կարգավորում

```bash
# Ստուգել կապը
npm run db:test

# Լցնել տվյալները
npm run db:setup
```

Սա կստեղծի՝
- ✅ **17 ապրանք** (մարզական կոշիկներ)
- ✅ **Ադմին հաշիվ** (admin/admin123)
- ✅ **Օրինակ օգտատերեր**
- ✅ **Օրինակ պատվերներ**

#### 5. Գործարկել հավելվածը

```bash
# Frontend + Backend միասին
npm run dev
```

Կամ առանձին՝
```bash
# Միայն Backend
npm run server

# Միայն Frontend
npm run client
```

---

## 🌐 Հասանելի հասցեներ

- **Frontend (Օգտատերերի կայք)**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Ադմին վահանակ**: http://localhost:3000/admin

---

## 👤 Լռելյայն հավատարմագրեր

### Ադմին
- **Username**: admin
- **Password**: admin123
- **Email**: admin@minishop.com

### Թեստ օգտատեր
- **Email**: test@example.com
- **Password**: test123

⚠️ **Կարևոր:** Փոխեք այս հավատարմագրերը production-ում!

---

## 🛠️ Օգտակար հրամաններ

### Տվյալների բազա

```bash
# Ստուգել կապը
npm run db:test

# Լցնել տվյալները
npm run db:seed

# Ամբողջական կարգավորում
npm run db:setup

# Մաքրել և վերալցնել
npm run db:reset
```

### Հավելված

```bash
# Մշակման ռեժիմ (frontend + backend)
npm run dev

# Միայն backend
npm run server

# Միայն frontend
npm run client

# Production build
npm run build

# Production գործարկում
npm start
```

### MongoDB ծառայություն

```bash
# Ստուգել կարգավիճակը
check-mongodb.bat

# Գործարկել
start-mongodb.bat
# Կամ: net start MongoDB

# Կանգնեցնել
net stop MongoDB

# Վերագործարկել
net stop MongoDB && net start MongoDB
```

### MongoDB Shell

```bash
# Մտնել shell
mongosh

# Հրամաններ shell-ում
show dbs                    # Բոլոր բազաները
use mini_shop              # Անցնել mini_shop բազային
show collections           # Բոլոր collection-ները

# Տվյալների դիտում
db.products.find()                          # Բոլոր ապրանքները
db.products.findOne({ featured: true })    # Մեկ featured ապրանք
db.products.countDocuments()               # Ապրանքների քանակը
db.users.find().pretty()                   # Բոլոր օգտատերերը
db.orders.find().sort({ createdAt: -1 })  # Պատվերները (նորից հին)

# Ելք
exit
```

---

## 📊 Պրոյեկտի կառուցվածք

```
mini-shop/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Վերաօգտագործելի բաղադրիչներ
│   │   ├── pages/         # Էջեր
│   │   ├── context/       # React Context (Auth, Cart)
│   │   ├── services/      # API ծառայություններ
│   │   └── utils/         # Օգտակար ֆունկցիաներ
│   └── public/            # Ստատիկ ֆայլեր
├── server/                # Express backend
│   ├── models/           # Mongoose մոդելներ
│   ├── routes/           # API routes
│   ├── controllers/      # Կոնտրոլերներ
│   ├── middleware/       # Middleware
│   ├── config/           # Կարգավորումներ
│   └── seeders/          # Տվյալների seed-ներ
├── data/                 # JSON seed տվյալներ
├── uploads/              # Վերբեռնված նկարներ
├── config.env           # Միջավայրի փոփոխականներ
└── README.md            # Ցուցումներ
```

---

## ❓ Խնդիրների լուծում

### MongoDB-ին չի կարողանում միանալ

**Ախտանիշ:** `Error: connect ECONNREFUSED`

**Լուծում:**
```bash
# 1. Ստուգել MongoDB-ի կարգավիճակը
check-mongodb.bat

# 2. Գործարկել ծառայությունը
net start MongoDB

# 3. Ստուգել պորտը
netstat -an | findstr :27017

# 4. Ստուգել config.env
# MONGODB_URI=mongodb://localhost:27017/mini_shop
```

### Պորտի կոնֆլիկտ

**Ախտանիշ:** Port already in use

**Լուծում:**
```bash
# Գտնել գործընթացը
netstat -ano | findstr :5000
netstat -ano | findstr :3000

# Սպանել գործընթացը (փոխարինել PID-ը)
taskkill /PID <PID> /F
```

### MongoDB-ը չի գտնվում

**Ախտանիշ:** `'mongod' is not recognized`

**Լուծում:**
Ավելացրեք MongoDB-ն PATH-ում՝
```
C:\Program Files\MongoDB\Server\7.0\bin
```

### Տվյալների բազան դատարկ է

**Ախտանիշ:** No data after setup

**Լուծում:**
```bash
# Ստուգել JSON ֆայլերը
dir data\*.json

# Վերալցնել
npm run db:reset
```

---

## 📚 Փաստաթղթեր

### Կարդացեք ավելին:
- 📖 **README.md** - Ընդհանուր ցուցումներ
- 📥 **INSTALL_MONGODB_WINDOWS.md** - MongoDB տեղադրում
- 🍃 **MONGODB_SETUP_GUIDE.md** - Մանրամասն ուղեցույց
- 📊 **PROGRESS.md** - Զարգացման պատմություն

### Օգտակար հղումներ:
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Guide](https://mongoosejs.com/docs/)
- [React Documentation](https://react.dev/)

---

## ✨ Հիմնական հնարավորություններ

### Օգտատերերի համար:
- ✅ Գրանցում և մուտք
- ✅ Ապրանքների կատալոգ
- ✅ Որոնում և ֆիլտրում
- ✅ Զամբյուղ
- ✅ Պատվերի ձևակերպում
- ✅ Պատվերների պատմություն
- ✅ Անձնական պրոֆիլ

### Ադմինի համար:
- ✅ Վահանակ (Dashboard)
- ✅ Ապրանքների կառավարում
- ✅ Պատվերների կառավարում
- ✅ Վիճակագրություն
- ✅ Օգտատերերի կառավարում

---

## 🎯 Հաջորդ քայլեր

1. ✅ **Տեղադրել MongoDB** → `install-mongodb-auto.bat`
2. ✅ **Լցնել տվյալները** → `npm run db:setup`
3. ✅ **Գործարկել** → `npm run dev`
4. 🌐 **Բացել** → http://localhost:3000
5. 👨‍💼 **Մուտք որպես ադմին** → admin/admin123

---

## 🆘 Օգնություն

Եթե հարցեր կամ խնդիրներ ունեք՝
1. Ստուգեք `README.md`
2. Կարդացեք `MONGODB_SETUP_GUIDE.md`
3. Գործարկեք `npm run db:test`
4. Ստուգեք `check-mongodb.bat`

---

## 🎉 Շնորհավոր!

Ձեր Mini Shop պրոյեկտը հիմա օգտագործում է **MongoDB**!

**Առավելություններ:**
- 🚀 Ավելի պարզ տեղադրում
- 📦 JSON-native (կատարյալ է Node.js-ի համար)
- 🔧 Ճկուն սխեմա
- ☁️ Cloud-ready (MongoDB Atlas)
- ⚡ Արագ զարգացում

**Կարևոր փոփոխություններ:**
- ❌ Հեռացված՝ PostgreSQL + Sequelize
- ✅ Ավելացված՝ MongoDB + Mongoose
- ✅ Բոլոր մոդելները և կոնտրոլերները թարմացված են
- ✅ Նոր տեղադրման սկրիպտներ
- ✅ Թարմացված փաստաթղթերը

---

**Վերջին թարմացում**: Հոկտեմբեր 23, 2025  
**Տարբերակ**: 2.0.0 (MongoDB)  
**Կարգավիճակ**: ✅ Պատրաստ է օգտագործման

**Հաջողություն! 🚀**

