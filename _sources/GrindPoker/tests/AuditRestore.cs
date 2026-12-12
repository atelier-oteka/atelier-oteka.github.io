using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Windows.Forms;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.WinForms;

class TestDesktop {
    [STAThread] static int Main(string[] args) {
        string root=Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "profil-"+Guid.NewGuid().ToString("N"));
        string folder=Path.Combine(root,"GrindPoker");
        Directory.CreateDirectory(folder);
        Environment.SetEnvironmentVariable("APPDATA",root);
        Environment.SetEnvironmentVariable("LOCALAPPDATA",root);
        string carnet=Path.Combine(folder,"carnet.json");
        string previous="{\"sessions\":{\"old\":{\"gain\":1,\"buyin\":0.25,\"date\":\"2026-11-01\",\"type\":\"Monster Stack\"}},\"progress\":{}}";
        File.WriteAllText(carnet,previous);
        string oldBackups=Path.Combine(folder,"sauvegardes");Directory.CreateDirectory(oldBackups);
        File.WriteAllText(Path.Combine(oldBackups,"carnet-2026-10-01_10-30-00.json"),previous);
        Type type=Assembly.LoadFrom("GrindPoker.exe").GetType("GrindPoker",true);
        using(var form=(Form)Activator.CreateInstance(type,true)) {
            Func<string,object[],object> call=(name,values)=>type.GetMethod(name,BindingFlags.Instance|BindingFlags.NonPublic).Invoke(form,name=="Save"?new object[]{values[0],false}:values);
            if((string)call("ReadJson",new object[]{carnet})!=previous)throw new Exception("Lecture 1.0.0");
            string copy=(string)call("Backup",new object[]{});
            call("Save",new object[]{"{\"sessions\":{},\"progress\":{}}"});
            call("Save",new object[]{(string)call("ReadJson",new object[]{Path.Combine(oldBackups,copy)})});
            if(File.ReadAllText(carnet)!=previous)throw new Exception("Restauration");
            Console.WriteLine("Lecture, sauvegarde et restauration du carnet : OK");
            form.ShowInTaskbar=false;form.WindowState=FormWindowState.Minimized;form.Opacity=0;
            int exit=2;
            var view=(WebView2)form.Controls[0];
            var timeout=new Timer{Interval=40000};
            timeout.Tick+=(s,e)=>{timeout.Stop();Console.WriteLine("Rendu WebView2 indisponible");Environment.Exit(2);};
            timeout.Start();
            form.Shown+=async(s,e)=>{
                try {
                    for (int n=0;n<150;n++){
                        if(view.CoreWebView2!=null && await view.CoreWebView2.ExecuteScriptAsync("typeof list !== 'undefined' && list.length === 1 && MODE_STOCKAGE === 'api'")=="true")break;
                        await Task.Delay(90);
                    }
                    string result=await view.CoreWebView2.ExecuteScriptAsync("typeof list !== 'undefined' && list.length===1 && list[0].id==='old' && document.title==='Grind Poker'");
                    if(result!="true")throw new Exception("Écran d'accueil : "+result);
                    await view.CoreWebView2.ExecuteScriptAsync("go('tournois');document.getElementById('f-save').click()");
                    for(int n=0;n<60 && await view.CoreWebView2.ExecuteScriptAsync("list.length===2")!="true";n++)await Task.Delay(80);
                    if(await view.CoreWebView2.ExecuteScriptAsync("list.length===2")!="true" || !File.ReadAllText(carnet).Contains("old"))throw new Exception("Écriture");
                    Func<string,Task<string>> js=code=>view.CoreWebView2.ExecuteScriptAsync(code);
                    await js("go('tournois');for(let i=0;i<20;i++) logDecision('pre-open',true,700);store.set('entrainement',tstats);listerSauvegardes()");
                    await Task.Delay(1450);
                    Console.WriteLine("Before "+await js("[list.length,prog().recent.length,Array.from(document.querySelectorAll('#sauv-list tr')).map(r=>r.innerText)]"));
                    await js("let btn=document.querySelector('#sauv-list tr:last-child button');btn.click();btn.click()");
                    await Task.Delay(2250);
                    Console.WriteLine("Restored "+await js("[list.length,prog().recent.length,MODE_STOCKAGE]"));
                    if(await js("list.length===1 && prog().recent.length===0 && MODE_STOCKAGE==='api'")!="true")throw new Exception("État restauré incorrect");
                    Console.WriteLine("Disk contains recent decisions: "+File.ReadAllText(carnet).Contains("2,2,2,2,2"));
                    if(!Directory.GetFiles(oldBackups).Any(f=>File.ReadAllText(f).Contains("2,2,2,2,2")))throw new Exception("État initial manquant");
                    for(int i=0;i<2;i++){
                        view.CoreWebView2.Reload();
                        await Task.Delay(1300);
                        if(await js("list.length===1 && prog().recent.length===0 && done.size===0 && errs.size===0")!="true")throw new Exception("Fusion au redémarrage");
                    }
                    await js("go('tournois');$('g').value=0.3;choisirResultat('itm');$('f-save').click()");
                    await Task.Delay(350);
                    await js("go('tournois');$('g').value=14.94;choisirResultat('itm');$('f-save').click()");
                    await Task.Delay(350);
                    Console.WriteLine("Crossing "+await js("[list.length,replay(chrono()).br,$('br').textContent,$('lim').textContent,$('progtxt').textContent]"));
                    if(await js("replay(chrono()).br===50 && $('lim').textContent.includes('0,50')")!="true")throw new Exception("Palier incorrect");
                    File.WriteAllText(carnet,"{BROKEN");
                    view.CoreWebView2.Reload();
                    await Task.Delay(1650);
                    Console.WriteLine("Broken "+await js("go('tournois');[$('br').textContent,$('sauv-card').hidden,$('toast').textContent]"));
                    Console.WriteLine("Backups available "+Directory.GetFiles(oldBackups).Length);
                    if(await js("!$('storage-error').hidden && !$('sauv-card').hidden && $('sauv-list').querySelectorAll('button').length>=3")!="true" || File.ReadAllText(carnet)!="{BROKEN")throw new Exception("Écriture intempestive");
                    string invalid=Path.Combine(oldBackups,"carnet-illisible.json");
                    File.WriteAllText(invalid,"{\"sessions\":[],\"progress\":{}}");
                    await js("restaurerCopie('carnet-illisible.json')");
                    await Task.Delay(700);
                    if(File.ReadAllText(carnet)!="{BROKEN" || await js("!restauration && !$('storage-error').hidden")!="true")throw new Exception("Copie invalide acceptée");
                    await js("restaurerCopie('carnet-2026-10-01_10-30-00.json')");
                    await Task.Delay(1800);
                    if(File.ReadAllText(carnet)!=previous || await js("list.length===1 && prog().recent.length===0 && $('storage-error').hidden")!="true")throw new Exception("Échec de récupération du carnet");
                    if(!Directory.GetFiles(folder,"illisible-*.json").Any(f=>File.ReadAllText(f)=="{BROKEN"))throw new Exception("Original endommagé perdu");
                    Console.WriteLine("Two reloads, invalid copy, recovery after corruption and archive: OK");
                    exit=0;
                }catch(Exception ex){Console.WriteLine(ex.Message);}
                finally{form.Close();}
            };
            Application.Run(form);return exit;
        }
    }
}
