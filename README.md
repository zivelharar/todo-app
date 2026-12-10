<div dir="rtl">

# 📝 רשימת משימות — Next.js + MongoDB

אפליקציית To Do פשוטה: אתר של עמוד אחד, וצד שרת (API) שמתחבר למסד נתונים ב-MongoDB.
אפשר להוסיף, לערוך ולמחוק משימות. כל שינוי נשמר במסד הנתונים, ולכן המשימות נשארות גם אחרי רענון של הדף.

## ✨ מה האפליקציה עושה

- בכניסה הראשונה מוצג רק כפתור **"+ הוסף משימה חדשה"**
- **הוספה**: לוחצים על הכפתור, כותבים את הטקסט ולוחצים "הוסף"
- **עריכה**: לוחצים "ערוך", משנים את הטקסט ולוחצים "שמור"
- **מחיקה**: לוחצים "מחק"
- כל פעולה שולחת בקשה ל-API, והשרת שומר את השינוי ב-MongoDB
- בלי הרשמה ובלי התחברות

## 🛠️ טכנולוגיות

- **Next.js 15** (App Router): האתר וה-API באותו פרויקט
- **TypeScript**
- **MongoDB Atlas**, עם הספרייה הרשמית `mongodb`

## 📁 מבנה הפרויקט

</div>

```
app/
  page.tsx                  # the only page (client side)
  layout.tsx, globals.css   # layout, RTL and styles
  api/todos/route.ts        # GET (list), POST (create)
  api/todos/[id]/route.ts   # PUT (edit), DELETE (delete)
lib/
  mongodb.ts                # single shared MongoDB connection
  todos.ts                  # helpers: mapping and validation
.env.example                # example environment variables (no secrets)
```

<div dir="rtl">

## 🔌 API

| פעולה | בקשה | גוף הבקשה |
|---|---|---|
| קבלת כל המשימות | `GET /api/todos` | — |
| יצירת משימה | `POST /api/todos` | `{ "text": "..." }` |
| עריכת משימה | `PUT /api/todos/:id` | `{ "text": "..." }` |
| מחיקת משימה | `DELETE /api/todos/:id` | — |

## 🚀 איך מריצים

### 1. מורידים את הפרויקט ומתקינים את התלויות

</div>

```bash
git clone https://github.com/zivelharar/todo-app.git
cd todo-app
npm install
```

<div dir="rtl">

### 2. מגדירים את החיבור למסד הנתונים

יוצרים בתיקייה הראשית קובץ בשם `.env.local`, על בסיס `.env.example`:

</div>

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@your-cluster.mongodb.net/
MONGODB_DB=todo_app
```

<div dir="rtl">

- את כתובת החיבור לוקחים מ-MongoDB Atlas: **Connect ← Drivers**
- ב-Atlas, תחת **Network Access**, צריך לאשר את כתובת ה-IP של המחשב
- ⚠️ הקובץ `.env.local` כבר נמצא ב-`.gitignore`. **לא מעלים אותו ל-GitHub.**

### 3. מריצים

</div>

```bash
npm run dev
```

<div dir="rtl">

פותחים את http://localhost:3000 🎉

אין צורך ליצור את מסד הנתונים מראש. MongoDB יוצר את `todo_app` ואת האוסף `todos` אוטומטית כשנוצרת המשימה הראשונה.

</div>