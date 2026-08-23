# פריסת הפרויקט על השרת של הקורס (vmedu483.mtacloud.co.il)

מטרה: להעביר גם את בסיס הנתונים וגם את אפליקציית ה-Node, כך שהכול רץ על השרת
שקיבלתם מ-MTA לצורך הקורס (במקום להסתמך על מנהרת SSH ל-`amitma2` + ngrok על
המחשב האישי, כפי שהיה מוגדר עד עכשיו).

## שלב 1 - התחברות ל-VM

התחברו ב-Remote Desktop (RDP):

- שם שרת: `vmedu483.mtacloud.co.il`
- משתמש: `vmedu483\orse3`
- סיסמה: (הסיסמה שקיבלתם ב-מייל מ-Helpdesk@mta.ac.il)

## שלב 2 - הרצת סקריפט ההתקנה

בתוך ה-VM, פתחו **PowerShell כ-Administrator** (קליק ימני על סמל PowerShell ->
"Run as administrator"), והריצו:

```powershell
iwr https://raw.githubusercontent.com/TomerMalkiman/toolshare-server/main/deploy/setup-vm.ps1 -OutFile setup-vm.ps1
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\setup-vm.ps1
```

הסקריפט (`deploy/setup-vm.ps1` בריפו) עושה אוטומטית:

1. מתקין Node.js ו-Git (דרך `winget`, אם קיים).
2. מתקין XAMPP (MySQL + phpMyAdmin) בהתקנה שקטה.
3. מעלה את שירות MySQL, ומגדיר אותו לעלות אוטומטית גם אחרי ריבוט.
4. יוצר סיסמת root ל-MySQL, בסיס נתונים `toolshare`, ומשתמש ייעודי `toolshare_user`
   עם סיסמה אקראית (הכול מודפס בסוף ההרצה - **שמרו את הפלט!**).
5. משכפל את קוד הפרויקט מ-GitHub לתוך `C:\ToolShare\toolshare-server`.
6. מריץ את `sql/schema.sql` כדי ליצור את 4 הטבלאות.
7. כותב קובץ `.env` מקומי על ה-VM (לא מועלה ל-git) עם `SSH_TUNNEL=false` וחיבור
   ישיר ל-MySQL המקומי - כבר אין צורך במנהרת SSH כי האפליקציה והמסד באותה מכונה.
8. מריץ `npm install`.
9. פותח בחומת האש (Windows Firewall) רק את הפורט של האפליקציה (3000) - **לא**
   פורט 3306 של MySQL, כדי שה-DB יישאר נגיש רק מתוך ה-VM עצמו (עקרון אבטחה
   בסיסי - זהה למה ש-mtacloud עשה לשרת amitma2).
10. מגדיר משימה מתוזמנת (Scheduled Task בשם `ToolShare-App`) שמריצה את
    `node app.js` אוטומטית עם עליית המערכת - כך השרת ימשיך לרוץ גם אחרי
    שתתנתקו מה-RDP, וגם אחרי ריבוט של ה-VM.

בסוף ההרצה תקבלו סיכום עם סיסמת ה-DB שנוצרה. **תעתיקו אותו למקום בטוח.**

## שלב 3 - בדיקה

1. בתוך ה-VM: פתחו דפדפן וגשו ל-`http://localhost:3000` - אמור לעלות דף הבית
   של ToolShare.
2. **ממחשב אחר** (למשל המחשב האישי שלכם, לא דרך ה-RDP): גשו ל-
   `http://vmedu483.mtacloud.co.il:3000`.
   - אם זה עולה - מעולה, זה הלינק להרצת הפרויקט להגשה.
   - אם זה **לא** עולה - כנראה mtacloud חוסם פורטים נכנסים חוץ מ-RDP (בדיוק
     כמו שחסמו את פורט 3306 ל-amitma2 בפרויקט הקודם). במקרה הזה יש לפנות ל-
     Helpdesk (`Helpdesk@mta.ac.il`, 03-6803431) ולבקש פתיחת פורט 3000 נכנס
     (inbound) ל-VM `vmedu483`.

## שלב 4 - עדכון מסמך הארכיטקטורה להגשה

בקובץ `ToolShare - מסמך ארכיטקטורה.docx`, בסעיף 3 ("קישורים ופרטי גישה"),
מחליפים את הפרטים הישנים (amitma2 + ngrok) בפרטים החדשים:

- **קוד המקור (GitHub)**: נשאר אותו דבר - `https://github.com/TomerMalkiman/toolshare-server`
- **לינק להרצת הפרויקט**: `http://vmedu483.mtacloud.co.il:3000` (אחרי שאושר בשלב 3)
- **פרטי התחברות לשרת**: RDP ל-`vmedu483.mtacloud.co.il`, משתמש `orse3`
  (הסיסמה מהמייל של Helpdesk)
- **פרטי התחברות לבסיס הנתונים**: `toolshare` / `toolshare_user` / הסיסמה
  שהודפסה בסוף הרצת `setup-vm.ps1` (או דרך phpMyAdmin: `http://localhost/phpmyadmin`
  בתוך ה-VM עצמו, עם משתמש root והסיסמה שנוצרה)

תגידו לי ואני אעדכן את הניסוח המדויק במסמך (או אכין טקסט מוכן להעתקה) ברגע
שיש לכם את הפרטים הסופיים מהרצת הסקריפט.

## הרצות חוזרות

אפשר להריץ את `setup-vm.ps1` שוב בבטחה (idempotent) - הוא מדלג על התקנות
קיימות (Node/Git/XAMPP), ומעדכן את קוד הפרויקט (`git pull`) ואת ה-`.env`.
כדי לעדכן קוד בלבד בלי להריץ את כל הסקריפט: בתוך ה-VM,
`cd C:\ToolShare\toolshare-server; git pull; npm install; schtasks /end /tn "ToolShare-App"; schtasks /run /tn "ToolShare-App"`.
