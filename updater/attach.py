from pathlib import Path
import re
hits=0
for f in Path('src').rglob('*.smali'):
 s=f.read_text()
 if ' shouldInterceptRequest(' not in s:continue
 a=re.search(r'\.method [^\n]* shouldInterceptRequest\(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;\)Landroid/webkit/WebResourceResponse;\s+\.registers (\d+)',s)
 assert a and 4<=int(a[1])<=15
 s=s[:a.end()]+'''
    invoke-static {p1, p2}, Lua/revazz/updates/Updates;->load(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    move-result-object v0
    if-eqz v0, :bro_original
    return-object v0
    :bro_original
 '''+s[a.end():]
 f.write_text(s)
 hits+=1
assert hits==1,hits
