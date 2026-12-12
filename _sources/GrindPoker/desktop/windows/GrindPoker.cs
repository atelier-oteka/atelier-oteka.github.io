using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("GrindPoker")]
[assembly: AssemblyCompany("L'Atelier d'Oteka")]
[assembly: AssemblyProduct("GrindPoker")]
[assembly: AssemblyFileVersion("1.2.0.0")]
[assembly: AssemblyVersion("1.2.0.0")]

internal sealed class GrindPoker : Form {
    const string Origin = "https://127.0.0.1";
    readonly WebView2 view = new WebView2();
    readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = 16 * 1024 * 1024 };
    readonly string folder = Path.Combine(Environment.GetEnvironmentVariable("APPDATA") ?? Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "GrindPoker");
    string Notebook { get { return Path.Combine(folder, "carnet.json"); } }
    string Backups { get { return Path.Combine(folder, "sauvegardes"); } }
    DateTime lastBackup = DateTime.MinValue;
    static readonly Encoding Utf8 = new UTF8Encoding(false);

    [STAThread]
    static void Main() {
        bool first;
        using (var mutex = new Mutex(true, @"Local\Oteka.GrindPoker.Desktop", out first)) {
            if (!first) { MessageBox.Show("GrindPoker est déjà ouvert.", "GrindPoker"); return; }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new GrindPoker());
        }
    }

    GrindPoker() {
        Text = "Grind Poker " + Application.ProductVersion; Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        MinimumSize = new Size(760, 520); WindowState = FormWindowState.Maximized;
        view.Dock = DockStyle.Fill; Controls.Add(view); Shown += Initialize;
    }

    async void Initialize(object sender, EventArgs args) {
        try {
            var profile = Path.Combine(Environment.GetEnvironmentVariable("LOCALAPPDATA") ?? Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "GrindPoker", "WebView2");
            var env = await CoreWebView2Environment.CreateAsync(null, profile);
            await view.EnsureCoreWebView2Async(env);
            var core = view.CoreWebView2;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.IsWebMessageEnabled = false;
            core.NavigationStarting += (s, e) => { if (!e.Uri.StartsWith(Origin + "/", StringComparison.Ordinal)) e.Cancel = true; };
            core.NewWindowRequested += (s, e) => e.Handled = true;
            core.AddWebResourceRequestedFilter(Origin + "/*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += Serve;
            core.Navigate(Origin + "/index.html");
        } catch (Exception ex) {
            MessageBox.Show("Impossible d’ouvrir GrindPoker. Vérifie que Microsoft Edge WebView2 Runtime est installé.\n\n" + ex.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }

    Dictionary<string, object> Parse(string text) {
        Dictionary<string, object> result;
        try { result = json.DeserializeObject(text) as Dictionary<string, object>; }
        catch (ArgumentException ex) { throw new InvalidDataException("JSON illisible", ex); }
        catch (InvalidOperationException ex) { throw new InvalidDataException("JSON illisible", ex); }
        if (result == null) throw new InvalidDataException();
        return result;
    }

    static bool IsAmount(object value) {
        return (value is int || value is long || value is decimal || value is double)
            && Convert.ToDouble(value) >= 0 && Convert.ToDouble(value) < 90071992547409d;
    }

    static int EvalNumber(Dictionary<string,object> row, string key, int min, int max) {
        object value;
        if (!row.TryGetValue(key,out value) || !(value is int) || (int)value < min || (int)value > max)
            throw new InvalidDataException("Évaluation invalide.");
        return (int)value;
    }

    static void ValidateEvaluation(object value) {
        var row = value as Dictionary<string,object>;
        object date;
        DateTime day;
        if (row == null || !row.TryGetValue("date",out date)
            || !DateTime.TryParseExact(date as string,"yyyy-MM-dd",System.Globalization.CultureInfo.InvariantCulture,
                System.Globalization.DateTimeStyles.None,out day))
            throw new InvalidDataException("Date d’évaluation invalide.");
        int total = EvalNumber(row,"tot",1,Int32.MaxValue);
        EvalNumber(row,"ok",0,total);
        EvalNumber(row,"score",0,100);
        EvalNumber(row,"lv",0,4);
    }

    static void ValidateSessions(object source) {
        object field;
            var sessions = source as Dictionary<string, object>;
            if (sessions == null) throw new InvalidDataException();
            foreach (var value in sessions.Values) {
                var row = value as Dictionary<string, object>;
                DateTime date;
                if (row == null || !row.TryGetValue("date", out field)
                    || !DateTime.TryParseExact(field as string, "yyyy-MM-dd",
                        System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out date)
                    || !row.TryGetValue("buyin", out field) || !IsAmount(field)
                    || !row.TryGetValue("gain", out field) || !IsAmount(field))
                    throw new InvalidDataException();
            }
    }

    static void ValidatePeriod(Dictionary<string,object> period) {
        object capital, id;
        if (period == null || !period.TryGetValue("capitalCents",out capital)
            || !(capital is int || capital is long) || Convert.ToInt64(capital)<0
            || Convert.ToInt64(capital)>9007199254740991L
            || !period.TryGetValue("id",out id) || String.IsNullOrEmpty(id as string))
            throw new InvalidDataException("Capital ou période invalide.");
    }

    void ValidateNotebook(string text) {
        var data = Parse(text);
        object field;
        if (data.Count > 0 && !data.ContainsKey("sessions") && !data.ContainsKey("progress"))
            throw new InvalidDataException();
        if (data.TryGetValue("sessions",out field)) ValidateSessions(field);
        if (data.TryGetValue("bankroll",out field)) {
            var current=field as Dictionary<string,object>;
            ValidatePeriod(current);
            if (!current.TryGetValue("archives",out field) || !(field is object[])) throw new InvalidDataException();
            foreach (var item in (object[])field) {
                var previous=item as Dictionary<string,object>;
                ValidatePeriod(previous);
                DateTime moment;
                if (!previous.TryGetValue("closedAt",out field) || !DateTime.TryParse(field as string,out moment)
                    || !previous.TryGetValue("sessions",out field)) throw new InvalidDataException();
                ValidateSessions(field);
            }
        }
        if (data.TryGetValue("progress", out field)) {
            var progress = field as Dictionary<string, object>;
            if (progress == null) throw new InvalidDataException();
            if (!progress.TryGetValue("ecole", out field)) return;
            var school = field as Dictionary<string, object>;
            if (school == null) throw new InvalidDataException();
            foreach (string key in new[]{"coursFaits","erreursQ","erreursMains"})
                if (school.TryGetValue(key, out field) && !(field is object[])) throw new InvalidDataException();
            if (!school.TryGetValue("entrainement", out field)) return;
            var training = field as Dictionary<string, object>;
            if (training == null) throw new InvalidDataException();
            if (!training.TryGetValue("_prog", out field)) return;
            var stats = field as Dictionary<string, object>;
            if (stats == null) throw new InvalidDataException();
            foreach (string key in new[]{"recent","evals","misses"})
                if (stats.TryGetValue(key, out field) && !(field is object[])) throw new InvalidDataException();
            if (stats.TryGetValue("evals",out field))
                foreach (var evaluation in (object[])field) ValidateEvaluation(evaluation);
            foreach (string key in new[]{"days","cats","free"})
                if (stats.TryGetValue(key, out field) && !(field is Dictionary<string, object>)) throw new InvalidDataException();
        }
    }

    void Save(string text, bool restoring = false) {
        ValidateNotebook(text);
        Directory.CreateDirectory(folder);
        string temp = Path.Combine(folder, Guid.NewGuid() + ".tmp");
        try {
            File.WriteAllText(temp, text, Utf8);
            if (File.Exists(Notebook)) {
                string previous = null;
                if (restoring) {
                    Directory.CreateDirectory(Backups);
                    previous = Path.Combine(Backups, NewBackupName());
                    try { ReadJson(Notebook); }
                    catch (InvalidDataException) { previous = Path.Combine(folder, "illisible-" + Guid.NewGuid() + ".json"); }
                }
                File.Replace(temp, Notebook, previous);
                if (previous != null) {
                    try { File.SetLastWriteTimeUtc(previous, DateTime.UtcNow); }
                    catch (IOException) { /* La copie existe déjà. */ }
                    catch (UnauthorizedAccessException) { /* Conserver sa date d’origine. */ }
                }
            } else File.Move(temp, Notebook);
        } finally { if (File.Exists(temp)) File.Delete(temp); }
    }

    FileInfo[] Copies() {
        if (!Directory.Exists(Backups)) return new FileInfo[0];
        return new DirectoryInfo(Backups).GetFiles("carnet-*.json").OrderByDescending(f => f.LastWriteTimeUtc).ThenByDescending(f => f.Name).ToArray();
    }

    static string NewBackupName() {
        return "carnet-" + DateTime.Now.ToString("yyyy-MM-dd_HH-mm-ss.fffffff") + "-" + Guid.NewGuid().ToString("N").Substring(0, 6) + ".json";
    }

    string Backup() {
        ReadJson(Notebook);
        Directory.CreateDirectory(Backups);
        string name = NewBackupName();
        string path = Path.Combine(Backups, name);
        File.Copy(Notebook, path, false);
        File.SetLastWriteTimeUtc(path, DateTime.UtcNow);
        foreach (var old in Copies().Skip(20)) old.Delete();
        return name;
    }

    static string Revision(string text) {
        using(var sha=System.Security.Cryptography.SHA256.Create())
            return Convert.ToBase64String(sha.ComputeHash(Utf8.GetBytes(text)));
    }

    string CurrentNotebook() {
        try { return ReadJson(Notebook); }
        catch (FileNotFoundException) { return "{}"; }
        catch (DirectoryNotFoundException) { return "{}"; }
    }

    // Sauvegarder même un premier carnet vide. Une copie non relue ne permet jamais la bascule.
    void ResetBankroll(string next, string revision) {
        string original=CurrentNotebook();
        if (revision!=Revision(original)) throw new InvalidDataException("Carnet modifié.");
        ValidateNotebook(next);
        Directory.CreateDirectory(Backups);
        string name=NewBackupName().Replace(".json","-avant-reset.json");
        string copy=Path.Combine(Backups,name);
        string temporary=copy+".tmp";
        try {
            File.WriteAllText(temporary,original,Utf8);
            if (ReadJson(temporary)!=original || CurrentNotebook()!=original)
                throw new InvalidDataException("Échec du contrôle de la copie.");
            File.Move(temporary,copy);
        } finally { if (File.Exists(temporary)) File.Delete(temporary); }
        Save(next);
        lastBackup=DateTime.UtcNow;
    }

    string ReadJson(string path) {
        string text = File.ReadAllText(path, Utf8); ValidateNotebook(text); return text;
    }

    void Serve(object sender, CoreWebView2WebResourceRequestedEventArgs e) {
        var req = e.Request;
        string path = new Uri(req.Uri).AbsolutePath;
        int code = 200;
        Stream body = null;
        string contentType = "application/json; charset=utf-8";
        string result = "{}", revision=null;
        try {
            switch (req.Method + " " + path) {
            case "GET /index.html":
            case "GET /logo.svg":
                body = Assembly.GetExecutingAssembly().GetManifestResourceStream(path.Substring(1));
                if (body == null) throw new FileNotFoundException();
                contentType = path == "/index.html" ? "text/html; charset=utf-8" : "image/svg+xml";
                break;
            case "GET /api/donnees":
                result=CurrentNotebook();
                revision=Revision(result);
                break;
            case "POST /api/bankroll":
                using (var reader = new StreamReader(req.Content, Utf8)) {
                    string next=reader.ReadToEnd();
                    ResetBankroll(next,req.Headers.GetHeader("X-Carnet"));
                    revision=Revision(next);
                }
                break;
            case "PUT /api/donnees":
                // Ne jamais remplacer automatiquement un carnet devenu illisible depuis son ouverture.
                if (File.Exists(Notebook)) ReadJson(Notebook);
                using (var reader = new StreamReader(req.Content, Utf8)) {
                    string next=reader.ReadToEnd();
                    Save(next);
                    revision=Revision(next);
                }
                if (DateTime.UtcNow - lastBackup >= TimeSpan.FromMinutes(15)) {
                    try { Backup(); lastBackup = DateTime.UtcNow; }
                    catch (IOException) { /* Le carnet est déjà enregistré. La copie sera retentée. */ }
                    catch (UnauthorizedAccessException) { /* Le dossier de copies peut être indisponible. */ }
                }
                break;
            case "GET /api/sauvegardes":
                result = json.Serialize(Copies().Select(f => new {nom = f.Name, date = f.LastWriteTime.ToString("dd/MM/yyyy HH:mm"), taille = f.Length}).ToArray());
                break;
            case "POST /api/sauvegarder":
                result = json.Serialize(new {nom = Backup()}); break;
            case "POST /api/restaurer":
                string name;
                using (var reader = new StreamReader(req.Content, Utf8)) {
                    object value;
                    name = Parse(reader.ReadToEnd()).TryGetValue("nom", out value) ? value as string : null;
                }
                var copy = Copies().FirstOrDefault(f => f.Name == name);
                if (copy == null) throw new FileNotFoundException();
                result = ReadJson(copy.FullName);
                Save(result, true);
                lastBackup = DateTime.UtcNow;
                break;
            default: code = 404; break;
            }
        } catch (FileNotFoundException) { code = 404; } catch (Exception) { code = 500; }
        if (body == null) body = new MemoryStream(Utf8.GetBytes(code == 200 ? result : "{}"));
        e.Response = view.CoreWebView2.Environment.CreateWebResourceResponse(body, code, code == 200 ? "OK" : "Erreur", "Content-Type: " + contentType + "\r\nCache-Control: no-store"+(revision==null?"":"\r\nX-Carnet: "+revision));
    }
}

