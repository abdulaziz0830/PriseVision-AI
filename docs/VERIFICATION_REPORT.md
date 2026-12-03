# Demo tekshiruvi

| Tekshiruv | Natija |
|---|---|
| Backend | 15 ta pytest sinovi muvaffaqiyatli. MFA, sessiyalar, ruxsatlar, katalog, sevimlilar va narx ogohlantirishlari qamrab olingan. Starlette TestClient bog‘liqligi eskirgan nom uchun bitta ogohlantirish chiqardi. |
| Narx o‘zgarishi | Maqsadli narxdan pastga tushganda bitta xabar yaratildi. Bir xil narx qayta yuborilganda xabar takrorlanmadi. O‘qilgan holati va ogohlantirishni o‘chirish tekshirildi. |
| Frontendlar | Public Web va Admin Web uchun TypeScript, Vite build va ESLint tekshiruvlari o‘tdi. |
| Mustaqil demo | React interfeysining avtomatik DOM sinovida qidiruv, sevimlini qo‘shish va olib tashlash, uchta taklif, 31 nuqtali tarix, ikki mahsulotni taqqoslash, alert va bildirishnoma amallari o‘tdi. |
| Lokal ishga tushirish | Python 3.12 bilan toza virtual muhitda paketlar o‘rnatildi, ikkita Alembic migratsiyasi bajarildi va dastur ishga tushdi. Katalog, admin, ichki sahifalar va ularning JS/CSS fayllari HTTP orqali tekshirildi. |
| Docker Compose | PostgreSQL, Redis, FastAPI, Celery worker, Celery beat va ikkita Nginx frontend ishga tushdi. Ikkala interfeys orqali API 6 ta mahsulot va 18 ta taklif qaytardi. Sinov muhitida bo‘sh portlar va paketlarni yuklash uchun muhitning TLS sertifikatlar to‘plami ishlatildi. |
| Vizual tekshiruv | Cloud preview brauzerga ulanmagani va brauzer mahalliy faylni ochishni cheklagani sababli vizual tekshiruv tasdiqlanmadi. |

Haqiqiy marketplace feedlari va rasmiy jonli kursning tashqi xizmatdan kelishi ushbu sinovlarga kirmaydi.
