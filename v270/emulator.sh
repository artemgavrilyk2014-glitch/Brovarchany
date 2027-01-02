set -eu
mkdir -p screens
adb shell settings put system screen_off_timeout 600000
adb shell wm size 600x1120
adb shell input keyevent 82
adb logcat -c
for mode in Lite Normal;do
 pkg=ua.revazz.brovarchany.drive
 if [ "$mode" = Normal ]; then pkg=ua.revazz.brovarchany.stand;fi
 adb shell svc wifi enable
 adb shell svc data enable
 adb install -r "v270/Brovarchany-2.7.0-$mode.apk"
 for phase in online offline;do
  if [ "$phase" = offline ]; then
   adb shell svc wifi disable
   adb shell svc data disable
  fi
  adb shell monkey -p "$pkg" -c android.intent.category.LAUNCHER 1 >/dev/null
  for n in $(seq 1 4);do
   sleep 8
   adb shell pidof "$pkg" >/dev/null || { adb logcat -d -b crash | tail -60;exit 1; }
   timeout 6 adb shell uiautomator dump /sdcard/screen.xml >/dev/null 2>&1 || true
   adb exec-out cat /sdcard/screen.xml > "screens/$mode-$phase.xml" || true
   if grep -Eq 'Шашки|Подорожі|Нова пошта|Лавина|Гараж' "screens/$mode-$phase.xml"; then break;fi
  done
  adb exec-out screencap -p > "screens/$mode-$phase.png"
  echo "RESULT $mode $phase"
  grep -oE 'text="[^"]{1,95}"' "screens/$mode-$phase.xml"|head -9 || true
  adb logcat -d -b crash | tail -25
  adb logcat -d |grep -E 'chromium.*(Uncaught|WebAssembly|Error|WebGL)|FATAL EXCEPTION|KeyStoreException'|tail -9 || true
  adb shell dumpsys meminfo "$pkg" | grep TOTAL | head -2 || true
  adb shell am force-stop "$pkg"
 done
done
