using System;
using System.IO;
using System.Drawing;
using System.Diagnostics;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly:System.Reflection.AssemblyTitle("БРОВАРЧАНИ")]
[assembly:System.Reflection.AssemblyProduct("БРОВАРЧАНИ")]
[assembly:System.Reflection.AssemblyVersion("2.5.3.0")]
sealed class Game : Form {
 const string Home="https://game.brovarchany.invalid/index.html";
 readonly WebView2 view=new WebView2();
 readonly bool test;
 int mode=-1;
 Rectangle normal;
 [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
 [STAThread] static void Main(string[] args){
  SetProcessDPIAware();
  Application.EnableVisualStyles();
  Application.SetCompatibleTextRenderingDefault(false);
  Application.Run(new Game(Array.IndexOf(args,"--test")>=0));
 }
 Game(bool check){
  test=check;
  Text="БРОВАРЧАНИ";
  Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  BackColor=Color.FromArgb(9,15,24);
  StartPosition=FormStartPosition.CenterScreen;
  var area=Screen.PrimaryScreen.WorkingArea;
  ClientSize=new Size(Math.Min(1280,area.Width*9/10),Math.Min(720,area.Height*9/10));
  MinimumSize=new Size(640,360);
  view.Dock=DockStyle.Fill;
  view.DefaultBackgroundColor=BackColor;
  Controls.Add(view);
  Shown+=StartGame;
 }
 void Display(int next){
  if(next<0||next>2||next==mode)return;
  Screen screen=Screen.FromControl(this);
  if(mode<=0)normal=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
  WindowState=FormWindowState.Normal;
  FormBorderStyle=next==0?FormBorderStyle.Sizable:FormBorderStyle.None;
  Bounds=next==0?normal:next==1?screen.WorkingArea:screen.Bounds;
  mode=next;
  view.Focus();
 }
 void Error(string text){
  if(test){Console.Error.WriteLine(text);File.WriteAllText("test-error.txt",text);Environment.ExitCode=1;}
  else MessageBox.Show(text,Text,MessageBoxButtons.OK,MessageBoxIcon.Error);
  Close();
 }
 static void External(string url){
  Uri u;
  if(Uri.TryCreate(url,UriKind.Absolute,out u)&&u.Scheme=="https"&&
     (u.Host=="t.me"||u.Host=="www.tiktok.com"||u.Host=="www.openstreetmap.org"||u.Host=="creativecommons.org"||u.Host=="opendatacommons.org"||u.Host=="openfreemap.org"||u.Host=="openmaptiles.org"||u.Host=="data.humdata.org"||u.Host=="github.com"||u.Host=="irbis-nbuv.gov.ua")){
   try{Process.Start(new ProcessStartInfo(u.AbsoluteUri){UseShellExecute=true});}catch{}
  }
 }
 async void StartGame(object sender,EventArgs args){
  try{
   string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Brovarchany",test?"Test":"Profile");
   var env=await CoreWebView2Environment.CreateAsync(null,dir);
   await view.EnsureCoreWebView2Async(env);
   var core=view.CoreWebView2;
   core.Settings.AreDefaultContextMenusEnabled=false;
   core.Settings.AreBrowserAcceleratorKeysEnabled=false;
   core.Settings.IsStatusBarEnabled=false;
   core.Settings.IsZoomControlEnabled=false;
   core.Settings.AreDevToolsEnabled=false;
   core.Settings.IsBuiltInErrorPageEnabled=false;
   view.AllowExternalDrop=false;
   core.NewWindowRequested+=(s,e)=>{e.Handled=true;if(e.IsUserInitiated)External(e.Uri);};
   core.NavigationStarting+=(s,e)=>{if(e.Uri!=Home){e.Cancel=true;if(e.IsUserInitiated)External(e.Uri);}};
   core.AddWebResourceRequestedFilter("https://game.brovarchany.invalid/*",CoreWebView2WebResourceContext.All);
   core.WebResourceRequested+=(s,e)=>{
    string name=e.Request.Uri==Home?"GameHtml":"GameIcon";
    var stream=typeof(Game).Assembly.GetManifestResourceStream(name);
    e.Response=env.CreateWebResourceResponse(stream,200,"OK","Content-Type: "+(name=="GameHtml"?"text/html; charset=utf-8":"image/x-icon")+"\r\nCache-Control: no-store");
   };
   core.WebMessageReceived+=(s,e)=>{
    if(e.Source!=Home)return;
    string msg=e.TryGetWebMessageAsString();
    if(msg=="quit")BeginInvoke(new Action(Close));
    else if(msg=="min")WindowState=FormWindowState.Minimized;
    else if(msg=="toggle"){Display(mode==2?0:2);core.PostWebMessageAsString(mode.ToString());}
    else if(msg.StartsWith("mode:")){int n;if(int.TryParse(msg.Substring(5),out n))Display(n);}
    else if(msg.StartsWith("save:")&&msg.Length<=1000005){
     BeginInvoke(new Action(()=>{
      bool ok=false;
      using(var box=new SaveFileDialog{Filter="JSON (*.json)|*.json",FileName="Brovarchany.json"}){
       try{if(box.ShowDialog(this)==DialogResult.OK){File.WriteAllText(box.FileName,msg.Substring(5));ok=true;}}
       catch(IOException ex){MessageBox.Show(ex.Message);}
      }
      core.PostWebMessageAsString(ok?"saved":"cancel");
     }));
    }
   };
   await core.AddScriptToExecuteOnDocumentCreatedAsync(@"if(window===top && location.href==='https://game.brovarchany.invalid/index.html'){
    const send=m=>chrome.webview.postMessage(m);
    let listen,save;
    window.mokrianyDesktop=Object.freeze({listen:f=>listen=f,mode:n=>send('mode:'+n),minimize:()=>send('min'),quit:()=>send('quit'),backup:data=>new Promise(resolve=>{save=resolve;send('save:'+data)})});
    chrome.webview.addEventListener('message',({data})=>{if(data==='saved'||data==='cancel'){if(save)save(data==='saved');save=null}else if(listen)listen(Number(data))});
    addEventListener('keydown',e=>{if(e.code==='F11'||e.altKey&&e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)send('toggle')}},true);
   }");
   core.NavigationCompleted+=async(s,e)=>{
    if(!e.IsSuccess){Error(e.WebErrorStatus.ToString());return;}
    view.Focus();
    if(test){
     await System.Threading.Tasks.Task.Delay(2400);
     string ok=await core.ExecuteScriptAsync("!!(window.mokrianyDesktop && document.querySelector('#trafficStart') && document.querySelector('#exitDesktop') && document.querySelector('#boot').hidden)");
     if(ok!="true"){Error(await core.ExecuteScriptAsync("document.body.innerText.slice(0,500)"));return;}
     Display(0);Display(2);File.WriteAllText("test-ok.txt","Menu and display OK");Close();
    }
   };
   core.Navigate(Home);
  }catch(WebView2RuntimeNotFoundException){Error("Потрібен Microsoft Edge WebView2 Runtime. Встановіть його з сайту Microsoft і повторіть запуск.");}
   catch(Exception ex){Error(ex.ToString());}
 }
}
