package ua.revazz.updates;
import android.security.keystore.KeyProperties;
import android.security.keystore.KeyGenParameterSpec;
import java.io.*;
import java.security.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import java.nio.charset.StandardCharsets;

// A random installation key, sealed by the non-exportable Android Keystore key.
// Authenticate blocks independently to bound memory even for 19 MB sound banks.
final class Vault {
 private static final int BLOCK=262144;
 private static final String ALIAS="ua.revazz.bro.assets.v2", AES="AES/GCM/NoPadding";
 private static SecretKey device;
 private static final SecureRandom random=new SecureRandom();
 static synchronized void init(File root)throws Exception {
  KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
  if(!ks.containsAlias(ALIAS)){
   KeyGenerator kg=KeyGenerator.getInstance("AES","AndroidKeyStore");
   kg.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
    .setKeySize(256).setBlockModes(KeyProperties.BLOCK_MODE_GCM)
    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
   kg.generateKey();
  }
  SecretKey master=(SecretKey)ks.getKey(ALIAS,null);
  File key=new File(root,"install.key");
  if(key.length()==60){
   try(DataInputStream in=new DataInputStream(new FileInputStream(key))){
    byte[] iv=new byte[12],enc=new byte[48];in.readFully(iv);in.readFully(enc);
    Cipher c=Cipher.getInstance(AES);c.init(Cipher.DECRYPT_MODE,master,new GCMParameterSpec(128,iv));
    device=new SecretKeySpec(c.doFinal(enc),"AES");return;
   }catch(AEADBadTagException lost){if(!key.delete())throw new IOException();}
  }
  byte[] local=new byte[32];random.nextBytes(local);
  Cipher c=Cipher.getInstance(AES);c.init(Cipher.ENCRYPT_MODE,master);
  File temp=new File(root,"install.tmp");
  try(FileOutputStream out=new FileOutputStream(temp)){
   out.write(c.getIV());out.write(c.doFinal(local));out.getFD().sync();
  }
  if(!temp.renameTo(key))throw new IOException();
  device=new SecretKeySpec(local,"AES");
 }
 private static Cipher cipher(boolean seal,String hash,int index,byte[] iv)throws Exception{
  Cipher c=Cipher.getInstance(AES);
  c.init(seal?Cipher.ENCRYPT_MODE:Cipher.DECRYPT_MODE,device,new GCMParameterSpec(128,iv));
  c.updateAAD((hash+"/"+index).getBytes(StandardCharsets.US_ASCII));return c;
 }
 static void store(InputStream src,File file,String hash)throws Exception{
  try(DataOutputStream out=new DataOutputStream(new BufferedOutputStream(new FileOutputStream(file)))){
   byte[] buf=new byte[BLOCK],iv=new byte[12];int count=0;
   while(true){
    int n=0,r;
    while(n<BLOCK&&(r=src.read(buf,n,BLOCK-n))!=-1)n+=r;
    if(count>128||count==128&&n!=0)throw new IOException();
    random.nextBytes(iv);
    byte[] data=cipher(true,hash,count++,iv).doFinal(buf,0,n);
    out.writeInt(n);out.write(iv);out.write(data);
    if(n==0)return;
   }
  }
 }
 static InputStream open(File file,String hash)throws IOException{
  return new InputStream(){
   final DataInputStream in=new DataInputStream(new BufferedInputStream(new FileInputStream(file)));
   byte[] block=new byte[0];int pos,index;boolean done;
   private boolean more()throws IOException{
    if(pos<block.length)return true;
    if(done)return false;
    int n=in.readInt();
    if(n<0||n>BLOCK||index>128)throw new IOException();
    byte[] iv=new byte[12],encrypted=new byte[n+16];in.readFully(iv);in.readFully(encrypted);
    try{block=cipher(false,hash,index++,iv).doFinal(encrypted);}catch(Exception e){throw new IOException(e);}
    pos=0;done=n==0;
    if(done&&in.read()!=-1)throw new IOException();
    return !done;
   }
   public int read()throws IOException{return more()?block[pos++]&255:-1;}
   public int read(byte[] b,int off,int len)throws IOException{
    if(len==0)return 0;if(!more())return -1;
    int n=Math.min(len,block.length-pos);System.arraycopy(block,pos,b,off,n);pos+=n;return n;
   }
   public void close()throws IOException{in.close();}
  };
 }
}
