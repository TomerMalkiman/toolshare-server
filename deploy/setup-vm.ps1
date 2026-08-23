<#
  setup-vm.ps1
  מריצים פעם אחת, ב-PowerShell שנפתח כ-Administrator, ישירות על ה-VM (vmedu483.mtacloud.co.il).
  הסקריפט: מתקין Node.js + Git + XAMPP (MySQL + phpMyAdmin), משכפל את הריפו, מקים מסד נתונים,
  כותב .env, מתקין את חבילות ה-npm, פותח פורט בחומת האש, ומגדיר את השרת לרוץ אוטומטית (גם אחרי אתחול).

  איך מריצים (ב-RDP, בתוך PowerShell כ-Administrator):
    iwr https://raw.githubusercontent.com/TomerMalkiman/toolshare-server/main/deploy/setup-vm.ps1 -OutFile setup-vm.ps1
    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
    .\setup-vm.ps1
#>

$ErrorActionPreference = 'Stop'
$InstallDir = 'C:\ToolShare'
$RepoDir = Join-Path $InstallDir 'toolshare-server'
$RepoUrl = 'https://github.com/TomerMalkiman/toolshare-server.git'
$AppPort = 3000
$DbName = 'toolshare'
$DbUser = 'toolshare_user'

function Write-Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }

function New-RandomPassword {
    param([int]$Length = 20)
    $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
    -join (1..$Length | ForEach-Object { $chars[(Get-Random -Maximum $chars.Length)] })
}

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)) {
    throw 'יש להריץ את הסקריפט הזה מ-PowerShell שנפתח כ-Administrator (קליק ימני -> Run as administrator).'
}

New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

# 1) Node.js + Git -----------------------------------------------------------
Write-Step 'בודק/מתקין Node.js ו-Git (דרך winget)'
$wingetOk = Get-Command winget -ErrorAction SilentlyContinue
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    if ($wingetOk) {
        winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
    } else {
        Write-Host 'winget לא נמצא. הורד/י והתקן/י ידנית Node.js LTS מ- https://nodejs.org ואז הרץ/י שוב את הסקריפט.' -ForegroundColor Yellow
        throw 'Node.js חסר וללא winget'
    }
}
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    if ($wingetOk) {
        winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements
    } else {
        Write-Host 'winget לא נמצא. הורד/י והתקן/י ידנית Git מ- https://git-scm.com ואז הרץ/י שוב את הסקריפט.' -ForegroundColor Yellow
        throw 'Git חסר וללא winget'
    }
}
# רענון PATH לתהליך הנוכחי אחרי התקנה
$env:Path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path', 'User')

# 2) XAMPP (MySQL + phpMyAdmin) ----------------------------------------------
$xamppMysqlExe = 'C:\xampp\mysql\bin\mysql.exe'
if (-not (Test-Path $xamppMysqlExe)) {
    Write-Step 'מוריד ומתקין XAMPP (MySQL + phpMyAdmin) - זה עלול לקחת כמה דקות'
    $xamppInstaller = Join-Path $InstallDir 'xampp-installer.exe'
    Invoke-WebRequest -Uri 'https://sourceforge.net/projects/xampp/files/latest/download' -OutFile $xamppInstaller -UseBasicParsing
    Start-Process -FilePath $xamppInstaller -ArgumentList '--mode unattended --unattendedmodeui minimal' -Wait
}

# 3) הפעלת MySQL --------------------------------------------------------------
Write-Step 'מפעיל את שירות MySQL של XAMPP'
$mysqldExe = 'C:\xampp\mysql\bin\mysqld.exe'
$mysqldIni = 'C:\xampp\mysql\bin\my.ini'
$mysqlRunning = Get-Process mysqld -ErrorAction SilentlyContinue
if (-not $mysqlRunning) {
    Start-Process -FilePath $mysqldExe -ArgumentList "--defaults-file=$mysqldIni" -WindowStyle Hidden
    Start-Sleep -Seconds 8
}

# משימת אתחול כדי ש-MySQL יעלה אוטומטית גם אחרי ריבוט
schtasks /create /tn "ToolShare-MySQL" /tr "$mysqldExe --defaults-file=$mysqldIni" /sc onstart /ru SYSTEM /rl highest /f | Out-Null

# 4) סיסמת root + יצירת בסיס נתונים + משתמש ----------------------------------
$dbRootPass = New-RandomPassword
$dbAppPass = New-RandomPassword
$sessionSecret = New-RandomPassword -Length 40

Write-Step 'מגדיר סיסמת root ל-MySQL ויוצר בסיס נתונים + משתמש ייעודי'
# ב-XAMPP טרי לסיסמת root אין ססמה - ניסיון ראשון בלי סיסמה, ואם כבר מוגדרת נופל חזרה עם הסיסמה שנוצרה בעבר
$rootHasNoPassword = $true
try {
    & $xamppMysqlExe -u root -e "SELECT 1;" 2>$null | Out-Null
} catch { $rootHasNoPassword = $false }

if ($rootHasNoPassword) {
    & 'C:\xampp\mysql\bin\mysqladmin.exe' -u root password "$dbRootPass"
} else {
    Write-Host 'ל-root כבר יש סיסמה מהרצה קודמת של הסקריפט הזה - יש להזין אותה ידנית אם משהו נכשל בהמשך.' -ForegroundColor Yellow
}

$sqlSetup = @"
CREATE DATABASE IF NOT EXISTS $DbName CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS '$DbUser'@'localhost' IDENTIFIED BY '$dbAppPass';
GRANT ALL PRIVILEGES ON $DbName.* TO '$DbUser'@'localhost';
FLUSH PRIVILEGES;
"@
$sqlSetupFile = Join-Path $InstallDir 'setup.sql'
Set-Content -Path $sqlSetupFile -Value $sqlSetup -Encoding UTF8
& $xamppMysqlExe -u root -p"$dbRootPass" -e "source $sqlSetupFile"

# 5) שכפול הריפו ---------------------------------------------------------------
Write-Step 'משכפל את קוד הפרויקט מ-GitHub'
if (Test-Path $RepoDir) {
    Push-Location $RepoDir
    git pull
    Pop-Location
} else {
    git clone $RepoUrl $RepoDir
}

# הרצת סכמת הטבלאות (4 טבלאות עצמאיות)
& $xamppMysqlExe -u root -p"$dbRootPass" $DbName -e "source $RepoDir\sql\schema.sql"

# 6) קובץ .env ------------------------------------------------------------------
Write-Step 'כותב קובץ .env על ה-VM (מקומי, לא ב-git)'
$envContent = @"
PORT=$AppPort
SESSION_SECRET=$sessionSecret

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=$DbName
DB_USER=$DbUser
DB_PASS=$dbAppPass

SSH_TUNNEL=false
"@
Set-Content -Path (Join-Path $RepoDir '.env') -Value $envContent -Encoding UTF8

# 7) התקנת חבילות npm -----------------------------------------------------------
Write-Step 'מריץ npm install'
Push-Location $RepoDir
npm install --omit=dev
Pop-Location

# 8) חומת אש - פתיחת פורט האפליקציה בלבד (MySQL נשאר מקומי בלבד) ----------------
Write-Step 'פותח פורט באפליקציה בחומת האש (Windows Firewall)'
if (-not (Get-NetFirewallRule -DisplayName 'ToolShare App' -ErrorAction SilentlyContinue)) {
    New-NetFirewallRule -DisplayName 'ToolShare App' -Direction Inbound -Protocol TCP -LocalPort $AppPort -Action Allow | Out-Null
}

# 9) הרצת השרת כמשימה מתוזמנת (עולה אוטומטית, גם אחרי ריבוט/ניתוק RDP) ----------
Write-Step 'מגדיר את השרת לרוץ אוטומטית'
$nodeExe = (Get-Command node).Source
$startCmd = Join-Path $RepoDir 'start-app.cmd'
Set-Content -Path $startCmd -Value "@echo off`r`ncd /d `"$RepoDir`"`r`n`"$nodeExe`" app.js`r`n" -Encoding ASCII
schtasks /create /tn "ToolShare-App" /tr "$startCmd" /sc onstart /ru SYSTEM /rl highest /f | Out-Null
schtasks /run /tn "ToolShare-App" | Out-Null

Start-Sleep -Seconds 3
Write-Step 'סיכום'
Write-Host "בסיס נתונים: $DbName | משתמש: $DbUser | סיסמה: $dbAppPass"
Write-Host "סיסמת root של MySQL: $dbRootPass  (שמור/י את זה - נדרש להתחברות ידנית ב-phpMyAdmin/CLI)"
Write-Host "האפליקציה אמורה לרוץ כעת על: http://localhost:$AppPort  (בתוך ה-VM)"
Write-Host "בדקו גישה חיצונית מהדפדפן במחשב אחר: http://vmedu483.mtacloud.co.il:$AppPort"
Write-Host "אם הגישה החיצונית לא עובדת - כנראה mtacloud חוסם את הפורט הזה כלפי חוץ; יש לפנות ל-Helpdesk (Helpdesk@mta.ac.il, 03-6803431) לבקש פתיחת פורט $AppPort נכנס ל-VM." -ForegroundColor Yellow
