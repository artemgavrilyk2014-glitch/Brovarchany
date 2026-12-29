using System;
using System.IO;
using System.Diagnostics;
using System.Windows.Forms;
[assembly:System.Reflection.AssemblyTitle("БРОВАРЧАНИ")]
class Launcher {
 [STAThread] static void Main(){
  string page=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"index.html");
  try {
   if(!File.Exists(page)) throw new IOException("Розпакуйте весь ZIP в одну папку.");
   foreach(var dir in new[]{"ProgramFiles(x86)","ProgramFiles","LOCALAPPDATA"}){
    var root=Environment.GetEnvironmentVariable(dir);
    if(string.IsNullOrEmpty(root))continue;
    var edge=Path.Combine(root,@"Microsoft\Edge\Application\msedge.exe");
    if(File.Exists(edge)){
     Process.Start(edge,"--start-maximized --app=\""+new Uri(page).AbsoluteUri+"\"");
     return;
    }
   }
   Process.Start(new ProcessStartInfo(page){UseShellExecute=true});
  } catch(Exception e){MessageBox.Show(e.Message,"БРОВАРЧАНИ");}
 }
}
