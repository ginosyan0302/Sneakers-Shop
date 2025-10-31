# 🌐 Network Access Configuration

## Նկարագրություն

Այս կոնֆիգուրացիան թույլ է տալիս մուտք գործել կայքին նույն WiFi ցանցում գտնվող այլ սարքերից:

## ✅ Ինչ է արված

1. **Backend Server (server.js)**
   - ✅ Լսում է `0.0.0.0` հասցեով (բոլոր IP-ների համար)
   - ✅ CORS թույլ է տալիս բոլոր լոկալ IP հասցեներ (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
   - ✅ Լոկալ IP-ների համար բացահայտ հասցեներ

2. **Frontend (React)**
   - ✅ Dev server աշխատում է `0.0.0.0`-ի վրա (HOST=0.0.0.0)
   - ✅ API URL ավտոմատ հայտնաբերվում է բրաուզերի հասցեից
   - ✅ Environment variables օգտագործում IP-ի համար

3. **Ավտոմատ Setup Script**
   - ✅ `setup-network.js` - ավտոմատ IP հայտնաբերում
   - ✅ `setup-network.bat` - Windows batch script
   - ✅ Ստեղծում է `.env` ֆայլ client-ի համար

## 🚀 Օգտագործում

### Առաջին անգամ

1. **Գործարկել setup script:**
   ```bash
   # Windows
   setup-network.bat
   
   # կամ ուղղակի
   node setup-network.js
   ```

2. **Վերագործարկել սերվերները:**
   - Stop եղած server-ները (Ctrl+C)
   - Նորից start անել:
     ```bash
     npm run dev
     ```

3. **Ստուգել IP հասցեն:**
   - Script-ը կցույց տա ձեր IP հասցեն
   - Ներկայումս: `192.168.15.103`

### Այլ սարքից մուտք

1. **Պահանջներ:**
   - ✅ Նույն WiFi ցանցում
   - ✅ Firewall-ը չպետք է արգելափակի 3000 և 5000 պորտերը

2. **Բացել բրաուզերում:**
   ```
   http://192.168.15.103:3000
   ```

3. **Եթե IP հասցեն փոխվել է:**
   - Նորից գործարկել `setup-network.bat`
   - Վերագործարկել սերվերները

## 🔧 Խնդիրների լուծում

### CORS սխալ
- ✅ Ստուգել, որ `server.js`-ում CORS-ը թարմացված է
- ✅ Ստուգել, որ backend-ը լսում է `0.0.0.0`-ի վրա

### Connection refused
- ✅ Ստուգել Windows Firewall-ը
- ✅ Ստուգել, որ server-ները աշխատում են
- ✅ Ստուգել, որ IP հասցեն ճիշտ է

### API-ն չի աշխատում
- ✅ Բացել browser console-ը
- ✅ Ստուգել `🔌 API Base URL:` log-ը
- ✅ Ստուգել, որ `.env` ֆայլը ստեղծված է

## 📝 Technical Details

### IP Հայտնաբերում
Script-ը փնտրում է:
1. `192.168.x.x` հասցե (ընտանիքի WiFi)
2. `10.x.x.x` հասցե (enterprise networks)
3. `172.16-31.x.x` հասցե (private networks)

### API URL Priority
1. `REACT_APP_API_URL` environment variable (ամենաբարձր)
2. `REACT_APP_NETWORK_IP` + port (from .env)
3. Browser hostname (եթե IP հասցե է)
4. `localhost:5000` (default fallback)

### CORS Allowed Origins
- `localhost` (բոլոր պորտեր)
- `127.0.0.1` (բոլոր պորտեր)
- `192.168.x.x` (բոլոր պորտեր)
- `10.x.x.x` (բոլոր պորտեր)
- `172.16-31.x.x` (բոլոր պորտեր)

## 🎯 Հաջողություն!

Հիմա կարող եք թեստ անել այլ կոմպով նույն WiFi ցանցում:

```
http://192.168.15.103:3000
```

