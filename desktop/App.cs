using System;
using System.IO;
using System.Text;
using System.Drawing;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Security.Cryptography;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly:AssemblyTitle("唐小天漫游西工大")]
[assembly:AssemblyProduct("唐小天漫游西工大 · 西北工业大学长安校区")]
[assembly:AssemblyVersion("1.0.0.0")]
[assembly:AssemblyFileVersion("1.0.0.0")]

internal static class Program {
    public const string Title = "唐小天漫游西工大";
    public static readonly string Root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"TangCampus");
    public static bool Test;
    public static readonly string Check = Path.Combine(Root,"Diagnostics");
    public static Stream Resource(string name) {return Assembly.GetExecutingAssembly().GetManifestResourceStream(name);}
    public static byte[] Bytes(string name) {
        using(var stream=Resource(name))
        using(var mem=new MemoryStream()){stream.CopyTo(mem);return mem.ToArray();}
    }
    static Assembly LoadSdk(object sender,ResolveEventArgs request) {
        var name=new AssemblyName(request.Name).Name;
        if(name=="Microsoft.Web.WebView2.Core"||name=="Microsoft.Web.WebView2.WinForms")
            return Assembly.Load(Bytes(name+".dll"));
        return null;
    }
    public static void Log(string line){
        if(Test)File.AppendAllText(Path.Combine(Check,"results.log"),DateTime.Now.ToString("HH:mm:ss.fff")+" "+line+Environment.NewLine,Encoding.UTF8);
    }
    public static void Fail(string message){
        Environment.ExitCode=1;
        if(Test)Log("FAIL "+message);else MessageBox.Show(message,Title,MessageBoxButtons.OK,MessageBoxIcon.Error);
        Application.Exit();
    }
    static string Digest(byte[] b){
        using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(b)).Replace("-","");
    }
    // Managed SDK files load from the application. The only external binary
    // needed by the SDK is its x64 native Microsoft loader.
    static string Loader() {
        var dll=Bytes("WebView2Loader.dll");
        var sum=Digest(dll);
        var dir=Path.Combine(Root,"Runtime",sum.Substring(0,16));
        Directory.CreateDirectory(dir);
        var file=Path.Combine(dir,"WebView2Loader.dll");
        if(!File.Exists(file)||Digest(File.ReadAllBytes(file))!=sum)File.WriteAllBytes(file,dll);
        if(Digest(File.ReadAllBytes(file))!=sum)throw new IOException("运行组件校验未通过。");
        return dir;
    }
    [STAThread] static void Main(string[] args){
        Test=Array.IndexOf(args,"--self-test")>=0;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try{
            if(Test){Directory.CreateDirectory(Check);File.WriteAllText(Path.Combine(Check,"results.log"),"");Log("Starting");}
            AppDomain.CurrentDomain.AssemblyResolve+=LoadSdk;
            Start(Loader());
        }catch(Exception e){Fail(e.ToString());}
    }
    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Start(string path){
        CoreWebView2Environment.SetLoaderDllFolderPath(path);
        using(var app=new GameWindow())Application.Run(app);
    }
}

internal sealed class GameWindow : Form {
    const string Home="https://campus.local/";
    readonly WebView2 view=new WebView2();
    FormWindowState savedState;
    Rectangle savedBounds;
    bool full,testing;
    readonly Timer timeout=new Timer{Interval=110000};
    protected override bool ShowWithoutActivation {get{return Program.Test;}}
    public GameWindow(){
        Text=Program.Title+"  ·  长安校区";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        MinimumSize=new Size(870,530);AutoScaleMode=AutoScaleMode.None;
        var work=Screen.PrimaryScreen.WorkingArea;
        ClientSize=new Size(Math.Min(work.Width-48,1440),Math.Min(work.Height-96,864));
        StartPosition=FormStartPosition.CenterScreen;
        BackColor=Color.FromArgb(16,37,55);
        if(Program.Test){
            ClientSize=new Size(1280,720);ShowInTaskbar=false;
            StartPosition=FormStartPosition.Manual;Location=new Point(work.Right-2,work.Bottom-2);
            timeout.Tick+=delegate{timeout.Stop();Program.Fail("自检超时");};timeout.Start();
        }
        view.DefaultBackgroundColor=BackColor;view.Dock=DockStyle.Fill;
        Controls.Add(view);Shown+=Start;
        FormClosed+=delegate{timeout.Dispose();view.Dispose();};
    }
    void Fullscreen(){
        if(!full){
            savedState=WindowState;savedBounds=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
            var bounds=Screen.FromControl(this).Bounds;
            WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=bounds;
        }else{
            FormBorderStyle=FormBorderStyle.Sizable;Bounds=savedBounds;WindowState=savedState;
        }
        full=!full;view.Focus();
    }
    // This virtual origin is resolved entirely in memory. No local port,
    // file-system mapping, remote navigation or external downloads are needed.
    void Serve(object sender,CoreWebView2WebResourceRequestedEventArgs e){
        string url=e.Request.Uri;
        var env=view.CoreWebView2.Environment;
        string name=url.StartsWith(Home,StringComparison.Ordinal)?url.Substring(Home.Length):"";
        Stream s=name.IndexOfAny(new[]{'/','\\','?','#','%'})>=0?null:Program.Resource("game."+name);
        if(s==null){
            e.Response=env.CreateWebResourceResponse(null,404,"Not Found","Content-Type: text/plain");
            return;
        }
        string content=name.EndsWith(".jpg")?"image/jpeg":name.EndsWith(".png")?"image/png":
            name.EndsWith(".js")?"text/javascript; charset=utf-8":name.EndsWith(".html")?"text/html; charset=utf-8":"text/plain; charset=utf-8";
        string headers="Content-Type: "+content+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff";
        if(name=="index.html")headers+="\r\nContent-Security-Policy: default-src 'none'; img-src 'self' blob: data:; script-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
        e.Response=env.CreateWebResourceResponse(s,200,"OK",headers);
    }
    async void Start(object sender,EventArgs args){
        try{
            var options=new CoreWebView2EnvironmentOptions();
            string folder=Path.Combine(Program.Root,Program.Test?"TestProfile":"Profile");
            var env=await CoreWebView2Environment.CreateAsync(null,folder,options);
            if(IsDisposed)return;
            await view.EnsureCoreWebView2Async(env);
            if(IsDisposed)return;
            var core=view.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled=false;core.Settings.AreDevToolsEnabled=false;
            core.Settings.IsZoomControlEnabled=false;core.Settings.IsPinchZoomEnabled=false;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;core.Settings.IsStatusBarEnabled=false;
            core.Settings.AreHostObjectsAllowed=false;core.Settings.IsSwipeNavigationEnabled=false;
            core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested+=Serve;
            core.NavigationStarting+=(s,e)=>{if(e.Uri!=Home+"index.html")e.Cancel=true;};
            core.NewWindowRequested+=(s,e)=>{e.Handled=true;};
            core.PermissionRequested+=(s,e)=>{e.State=CoreWebView2PermissionState.Deny;};
            core.ProcessFailed+=(s,e)=>{
                if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited||
                   e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited)
                   Program.Fail("游戏窗口意外关闭。请重新运行游戏，尝试切换至流畅档。");
            };
            core.WebMessageReceived+=Message;
            core.DownloadStarting+=(s,e)=>{e.Cancel=true;};
            await core.AddScriptToExecuteOnDocumentCreatedAsync(
              "addEventListener('error',e=>{if(e.message)chrome.webview.postMessage('error:'+e.message)});"+
              "addEventListener('unhandledrejection',e=>chrome.webview.postMessage('error:'+String(e.reason)))");
            if(Program.Test)await core.AddScriptToExecuteOnDocumentCreatedAsync(
                "localStorage.removeItem('txt.game.4');localStorage.setItem('txt.game.4',JSON.stringify({sound:false,quality:1}));");
            Program.Log("runtime "+env.BrowserVersionString);
            core.Navigate(Home+"index.html");
            if(!Program.Test)view.Focus();
        }catch(WebView2RuntimeNotFoundException){
            Program.Fail("系统缺少 Microsoft Edge WebView2 运行时。请安装微软 WebView2 Evergreen x64 后重新启动游戏。");
        }catch(Exception e){if(!IsDisposed)Program.Fail("窗口初始化失败。\n"+e.ToString());}
    }
    void SaveFile(string value){
        try{
            bool photo=value.StartsWith("photo:");
            string ext=photo?"png":"json";
            var name="唐小天漫游西工大-存档";
            byte[] data;
            if(photo){
                int sep=value.IndexOf('\n');
                if(sep<7||sep>180||value.Length>64000000)throw new InvalidDataException();
                name=value.Substring(6,sep-6);
                foreach(char c in Path.GetInvalidFileNameChars())name=name.Replace(c,'-');
                data=Convert.FromBase64String(value.Substring(sep+1));
                if(data.Length<32||data[0]!=137||data[1]!=80||data[2]!=78||data[3]!=71)throw new InvalidDataException();
            }else{
                if(value.Length>65536||!value.StartsWith("save:{"))throw new InvalidDataException();
                data=Encoding.UTF8.GetBytes(value.Substring(5));
            }
            if(Program.Test){
                File.WriteAllBytes(Path.Combine(Program.Check,photo?"photo.png":"progress.json"),data);
                Program.Log("saved "+ext+" "+data.Length);
                return;
            }
            using(var box=new SaveFileDialog()){
                box.Title=photo?"保存校园照片":"导出游戏存档";
                box.InitialDirectory=Environment.GetFolderPath(photo?Environment.SpecialFolder.MyPictures:Environment.SpecialFolder.MyDocuments);
                box.Filter=photo?"PNG 图像|*.png":"游戏存档|*.json";
                box.FileName=name+"."+ext;box.DefaultExt=ext;box.RestoreDirectory=true;
                if(box.ShowDialog(this)==DialogResult.OK){
                    if(!String.Equals(Path.GetExtension(box.FileName),"."+ext,StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("请使用 ."+ext+" 扩展名。");
                    File.WriteAllBytes(box.FileName,data);
                }
            }
        }catch(Exception ex){
            if(Program.Test)Program.Fail(ex.ToString());else MessageBox.Show(this,"未能保存文件。\n"+ex.Message,Program.Title);
        }
    }
    async void Message(object sender,CoreWebView2WebMessageReceivedEventArgs e){
        if(e.Source!=Home+"index.html"||IsDisposed)return;
        try{
            var msg=e.TryGetWebMessageAsString();
            if(msg.StartsWith("photo:")||msg.StartsWith("save:")){
                BeginInvoke((MethodInvoker)delegate{SaveFile(msg);});return;
            }
            if(msg=="fullscreen"){Fullscreen();return;}
            if(msg.StartsWith("error:")){Program.Fail(msg.Substring(6));return;}
            if(!Program.Test)return;
            Program.Log(msg);
            if(msg=="ready"&&!testing){
                testing=true;
                await view.CoreWebView2.ExecuteScriptAsync(Encoding.UTF8.GetString(Program.Bytes("selfcheck.js")));
            }else if(msg=="capture"){
                using(var stream=File.Create(Path.Combine(Program.Check,"window.png")))
                    await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
                await view.CoreWebView2.ExecuteScriptAsync("window.snapshotDone=true");
            }else if(msg=="OK"){timeout.Stop();Close();}
        }catch(Exception err){if(!IsDisposed)Program.Fail(err.ToString());}
    }
}
