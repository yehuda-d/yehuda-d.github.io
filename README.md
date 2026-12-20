# יהודה דייויס – דף נחיתה

דף נחיתה אישי לשירותי בניית אתרים ודפי נחיתה לעסקים קטנים ועצמאים.
HTML, CSS ו-JavaScript נקיים, בלי ספריות ובלי שלב build.

## מבנה הקבצים

| קובץ | תפקיד |
|------|-------|
| `index.html` | כל התוכן והסקשנים של הדף, כולל תגיות SEO ו-Open Graph |
| `styles.css` | העיצוב (mobile-first) |
| `script.js` | אנימציות גלילה, קישורי וואטסאפ והטופס |
| `favicon.svg` | האייקון בלשונית הדפדפן |
| `og-image.png` | התמונה שמופיעה כשמשתפים את הקישור (1200×630) |

## צפייה מקומית

פותחים את `index.html` בדפדפן, או מריצים שרת קטן:

```bash
python -m http.server 8000
```

ונכנסים ל-http://localhost:8000

## מה לעדכן

- **כתובת האתר:** כרגע `https://yehuda-d.github.io/`. אם תחבר דומיין משלך, מחליפים אותה ב-`index.html` (canonical, og:url, og:image ו-JSON-LD).
- **תיק עבודות:** בכל כרטיס פרויקט ב-`index.html` מחליפים את `<div class="photo-img placeholder">` בתמונה:
  `<img class="photo-img" src="images/project-1.webp" alt="תיאור" loading="lazy" width="800" height="600">`
  ומעדכנים את שם הפרויקט, התיאור וה-`href` של הקישור.
- **טופס יצירת קשר:** כברירת מחדל הטופס פותח וואטסאפ עם השם והטלפון של הפונה.
  כדי לקבל את הפניות למייל במקום זה, נרשמים ב-[Formspree](https://formspree.io) (חינם עד 50 פניות בחודש)
  ומדביקים את כתובת הטופס ב-`FORM_ENDPOINT` שבראש `script.js`.
- **מספר וואטסאפ:** `WA_NUMBER` בראש `script.js`, וגם בקישורי `wa.me` וב-`tel:` שב-`index.html`.
