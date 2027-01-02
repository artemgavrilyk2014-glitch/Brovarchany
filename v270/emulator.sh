set -eux
adb(){ timeout -k 2 18 adb "$@"; }
mkdir -p screens
adb shell settings put system screen_off_timeout 600000
adb shell wm size 480x920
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
  sleep 26
  adb shell pidof "$pkg" || { adb logcat -d -b crash | tail -30;exit 1; }
  adb exec-out screencap -p > "screens/$mode-$phase.png"
  echo "RESULT $mode $phase"
  adb logcat -d -b crash | tail -25
  adb logcat -d |grep -E 'chromium.*(Uncaught|WebAssembly|Error|WebGL)|FATAL EXCEPTION|KeyStoreException'|tail -9 || true
  adb shell dumpsys meminfo "$pkg" | grep TOTAL | head -2 || true
  adb shell am force-stop "$pkg"
 done
done
