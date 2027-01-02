package ua.revazz.updates;
import android.webkit.*;
import android.content.Context;
import android.os.*;
import android.util.Base64;
import android.widget.Toast;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.concurrent.*;

public final class Updates {
 static final int BASE=269;
 static final String HOST="https://brovarchany.piledquince128.chatgpt.site/";
 static final String LOCAL="https://appassets.androidplatform.net/";
 static final String KEY="MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwWGpdxDDFJNWEMUoHS1MKAWFDzNroUNhkSGgxDe3eGThAN5xsjvJVJXdayMuvElpIZMsHGrxuHHAm7/wLH6bvzODSAx96gdJ7VvftEesXTkgnu6FQOal2fMHTbRON+Q7d3GmSDfVHCxX9sgoN75iJOEN33MIxbbABVdsU6tWn0rEc63o7CTA1N5d1HEQP/ehECNM4iYuJNyc7+PMeL6i8KDBu8stm1aXJqoFaGILUgJnJdtFAdZDQeiNe/CypYBbJ88GjtNNU+PezjKbNjwaPJ0sraDtHV0OXNsiI6mlHHFRgD9tyTHUlJZwktLahGzeNgCoU3GbcJIM7MMGQI2nvQIDAQAB";
 static final String[] names={"game.bin","audio26.js"};
 static File root;
 static Context app;
 static volatile String[] active;
 static volatile String status="loading";
 static boolean started;
 static volatile boolean downloading;
 static final ExecutorService pool=Executors.newSingleThreadExecutor();
 static String[] verify(byte[] raw)throws Exception{
  String[] a=new String(raw,"US-ASCII").trim().split("\n");
  if(a.length!=4||!a[0].matches("[1-9][0-9]{2,8}")||!a[1].matches("[0-9a-f]{64}")||!a[2].matches("[0-9a-f]{64}"))throw new IOException();
  Signature sig=Signature.getInstance("SHA256withRSA");
  sig.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(KEY,0))));
  sig.update(("Brovarchany/v1\n"+a[0]+"\n"+a[1]+"\n"+a[2]+"\n").getBytes("US-ASCII"));
  if(!sig.verify(Base64.decode(a[3],0)))throw new IOException();
  return a;
 }
 static File file(String hash){return new File(root,hash+".bin");}
 static void copy(InputStream in,OutputStream out,int limit)throws IOException{
  byte[] b=new byte[65536]; int n;
  while((n=in.read(b))!=-1){if((limit-=n)<0)throw new IOException();out.write(b,0,n);}
 }
 static void get(String path,OutputStream out,int max)throws Exception{
  HttpURLConnection c=(HttpURLConnection)new URL(HOST+path+"?build="+System.currentTimeMillis()).openConnection();
  c.setInstanceFollowRedirects(false);c.setUseCaches(false);c.setConnectTimeout(3500);c.setReadTimeout(12000);
  try{if(c.getResponseCode()!=200)throw new IOException();try(InputStream in=c.getInputStream()){copy(in,out,max);}}
  finally{c.disconnect();}
 }
 static boolean valid(File f,String hash)throws Exception{
  if(!f.isFile())return false;
  MessageDigest d=MessageDigest.getInstance("SHA-256");
  try(InputStream in=Vault.open(f,hash)){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)d.update(b,0,n);}
  StringBuilder h=new StringBuilder();for(byte b:d.digest())h.append(Integer.toHexString((b&255)+256).substring(1));
  return hash.equals(h.toString());
 }
 static String[] cached(){
  try(FileInputStream in=new FileInputStream(new File(root,"current"))){
   ByteArrayOutputStream b=new ByteArrayOutputStream();copy(in,b,2048);String[] a=verify(b.toByteArray());
   if(Integer.parseInt(a[0])>BASE&&valid(file(a[1]),a[1])&&valid(file(a[2]),a[2]))return a;
  }catch(Exception ignored){}
  return null;
 }
 static String[] check(String[] old){
  try{
   ByteArrayOutputStream b=new ByteArrayOutputStream();get("release.txt",b,2048);String[] a=verify(b.toByteArray());
   if(Integer.parseInt(a[0])<=(old==null?BASE:Integer.parseInt(old[0])))return old;
   downloading=true;notice("Завантажуємо оновлення гри…");
   for(int i=0;i<2;i++){
    File target=file(a[i+1]);if(valid(target,a[i+1]))continue;
    File tmp=new File(root,"partial");
    HttpURLConnection source=(HttpURLConnection)new URL(HOST+names[i]+"?build="+a[0]).openConnection();
    source.setUseCaches(false);source.setInstanceFollowRedirects(false);source.setConnectTimeout(10000);source.setReadTimeout(30000);
    try{if(source.getResponseCode()!=200)throw new IOException();
     try(InputStream in=source.getInputStream()){Vault.store(in,tmp,a[i+1]);}
    }finally{source.disconnect();}
    if(!valid(tmp,a[i+1])||!tmp.renameTo(target))throw new IOException();
   }
   File tmp=new File(root,"next");
   try(FileOutputStream out=new FileOutputStream(tmp)){out.write(b.toByteArray());out.getFD().sync();}
   if(!tmp.renameTo(new File(root,"current")))throw new IOException();
   return a;
  }catch(Exception ignored){if(old!=null&&downloading)notice("Поки запускаємо поточну версію.");return old;}
 }
 static void notice(String msg){new Handler(Looper.getMainLooper()).post(()->Toast.makeText(app,msg,Toast.LENGTH_LONG).show());}
 static synchronized void start(Context c){
  if(started)return;started=true;app=c.getApplicationContext();
  root=new File(app.getNoBackupFilesDir(),"drive-v2");root.mkdirs();
  pool.execute(()->{
   try{
    Vault.init(root);
    String[] old=cached();
    if(old!=null){active=old;status="ready";}
    File[] files=root.listFiles();
    if(files!=null)for(File f:files)if(f.getName().endsWith(".bin")&&(old==null||(!f.equals(file(old[1]))&&!f.equals(file(old[2])))))f.delete();
    String[] next=check(old);
    if(next==null){status="error";return;}
    if(old==null){active=next;status="ready";}
    else if(next!=old)notice("Оновлення завантажено. Перезапусти гру.");
    File[] previous=new File(app.getFilesDir(),"updates-v1").listFiles();
    if(previous!=null)for(File f:previous)if(f.getName().matches("[0-9a-f]{64}\\.bin|partial|current|next"))f.delete();
   }catch(Exception failure){if(active==null)status="error";}
  });
 }
 public static WebResourceResponse load(WebView view,WebResourceRequest req){
  try{
   String url=req.getUrl().toString();
   boolean html=url.equals(LOCAL+"index.html")&&req.isForMainFrame();
   if(!html&&!url.equals(LOCAL+"audio26.js"))return null;
   start(view.getContext());if(active==null)return null;
   InputStream in=Vault.open(file(active[html?1:2]),active[html?1:2]);
   if(html){
    String channel=app.getPackageName().endsWith(".drive")?"android-lite":"android";
    String tag="<!DOCTYPE html><script>window.broInstall='"+channel+"'</script>";
    byte[] prefix="<!DOCTYPE html>".getBytes("UTF-8");
    for(byte b:prefix)if(in.read()!=b){in.close();return null;}
    in=new SequenceInputStream(new ByteArrayInputStream(tag.getBytes("UTF-8")),in);
   }
   WebResourceResponse response=new WebResourceResponse(html?"text/html":"application/javascript","UTF-8",in);
   response.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control","no-store"));
   return response;
  }catch(Exception ignored){return null;}
 }
 public static void bind(WebView w){w.getSettings().setCacheMode(WebSettings.LOAD_NO_CACHE);w.addJavascriptInterface(new Race(w),"RevazzRace");}
 public static class Race{
  final WebView w;
  final java.util.concurrent.atomic.AtomicBoolean busy=new java.util.concurrent.atomic.AtomicBoolean();
  @android.webkit.JavascriptInterface public String bootStatus(){return status;}
  @android.webkit.JavascriptInterface public void retryBoot(){
   synchronized(Updates.class){if("error".equals(status)){status="loading";started=false;start(app);}}
  }
  Race(WebView view){w=view;}
  @android.webkit.JavascriptInterface public void sync(int id,String body){
   if(body==null||body.length()>1500||!busy.compareAndSet(false,true))return;
   new Thread(()->{
    int status=503;String result="{}";HttpURLConnection c=null;
    try{
     c=(HttpURLConnection)new URL("https://brovarchany-online.piledquince128.chatgpt.site/sync").openConnection();
     c.setRequestMethod("POST");c.setInstanceFollowRedirects(false);c.setConnectTimeout(2500);c.setReadTimeout(3000);c.setDoOutput(true);
     c.setRequestProperty("Content-Type","application/json");c.setRequestProperty("Origin","https://brovarchany.piledquince128.chatgpt.site");
     try(OutputStream stream=c.getOutputStream()){stream.write(body.getBytes("UTF-8"));}
     int code=c.getResponseCode();
     try(InputStream in=code>=400?c.getErrorStream():c.getInputStream()){
      ByteArrayOutputStream out=new ByteArrayOutputStream();copy(in,out,20000);
      result=out.toString("UTF-8");status=code;
     }
    }catch(Exception ignored){}finally{if(c!=null)c.disconnect();busy.set(false);}
    final String code="window.broResponse?.("+id+","+status+","+org.json.JSONObject.quote(result)+")";
    w.post(()->{if((LOCAL+"index.html").equals(w.getUrl()))w.evaluateJavascript(code,null);});
   }).start();
  }
 }
}
