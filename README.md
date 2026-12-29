# БРОВАРЧАНИ

У вкладці Actions виберіть успішну збірку Brovarchany. У розділі Artifacts завантажте потрібний ZIP.

- Android 9+ з WebGL 2. Розпакуйте ZIP і встановіть Brovarchany.apk.
- Windows 10/11. Розпакуйте весь архів і відкрийте Brovarchany.exe. Програма запускає локальну гру в Edge або відкриває HTML через системну асоціацію. Збереження залежать від профілю браузера та шляху до гри.

Архів автора розділено на частини. Відновлення в Linux — `cat source/game.zip.* > brovarchany.zip`. Скрипт `python3 build.py` перевіряє SHA-256, збирає APK з наданого DEX і ресурсів та готує папку Windows. У signature.bin міститься лише готовий блок підпису APK v2 для цієї збірки. Для зміни APK потрібен повторний підпис. Щоб отримати unsigned.apk, перед запуском приберіть signature.bin.

Оригінал — ANTYPKO, мод — Revazz. Авторські повідомлення та ліцензії збережено у assets/Notices та Windows/Notices.
