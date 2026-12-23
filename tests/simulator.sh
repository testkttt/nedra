#!/bin/bash
set -euo pipefail
mkdir -p out
build() { xcodebuild -project ios/Nedra.xcodeproj -scheme Nedra -configuration Release -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$1" CODE_SIGNING_ALLOWED=NO build >"out/$1.log" 2>&1 || { tail -40 "out/$1.log"; exit 1; }; }
build portrait
plutil -replace UISupportedInterfaceOrientations -json '["UIInterfaceOrientationLandscapeRight"]' ios/Nedra/Info.plist
build landscape
ID=com.example.nedra
RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x['isAvailable'] and x['platform']=='iOS'];print(sorted(r,key=lambda x:[int(n) for n in x['version'].split('.')])[-1]['identifier'])")
echo "Система: $RT"
fail=0
run() { # имя устройства, тип, ориентация
  local name="$1" type="$2" o="$3" tag; tag="$(echo "$name-$o" | tr ' ' '_')"
  local u; u=$(xcrun simctl create "$name" "$type" "$RT" 2>/dev/null) || { echo "ПРОПУСК $name: нет для этой системы"; return 0; }
  xcrun simctl boot "$u"; xcrun simctl bootstatus "$u" -b >/dev/null
  xcrun simctl install "$u" "$o/Build/Products/Release-iphonesimulator/Nedra.app"
  local data; data=$(xcrun simctl get_app_container "$u" $ID data)
  local f="$data/Library/Application Support/world.json"
  for pass in 1 2; do
    [ $pass = 2 ] && python3 -c "import json,sys;p=sys.argv[1];d=json.load(open(p));d.pop('selftest',None);json.dump(d,open(p,'w'))" "$f"
    xcrun simctl launch "$u" $ID >/dev/null
    for i in $(seq 1 45); do
      sleep 2
      xcrun simctl io "$u" screenshot "out/$tag-$pass-$(printf %02d $i).png" >/dev/null 2>&1 || true
      grep -q '"selftest"' "$f" 2>/dev/null && break
    done
    if python3 tests/check.py "$f" $pass "$name $o"; then :; else fail=1; fi
    xcrun simctl terminate "$u" $ID || true
    [ -f "$f" ] || break
  done
  # уменьшенные снимки в журнал, чтобы посмотреть их без скачивания
  if [ -z "${NO_SHOTS:-}" ]; then for s in $(ls out/$tag-1-*.png | awk 'NR==2||NR==5||NR==6||NR==9||NR==11||NR==12'); do sips -Z 900 -s format jpeg -s formatOptions 55 "$s" --out /tmp/s.jpg >/dev/null; echo "SHOT $(basename "$s" .png) $(base64 -i /tmp/s.jpg | tr -d '\n')"; done; fi
  xcrun simctl shutdown "$u"; xcrun simctl delete "$u"
}
T=com.apple.CoreSimulator.SimDeviceType
run "iPhone 14 Pro" $T.iPhone-14-Pro portrait
run "iPhone 14 Pro" $T.iPhone-14-Pro landscape
run "iPhone SE" $T.iPhone-SE-3rd-generation landscape
run "iPhone 17 Pro Max" $T.iPhone-17-Pro-Max landscape
exit $fail
