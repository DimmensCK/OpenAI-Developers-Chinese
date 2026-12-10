using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;

// V8.2 local-only reader. It never writes the package and never binds beyond loopback.
public static class DevelopersLocalServerV82
{
    private const string ApplicationId = "openai-developers-zh-v8-2";
    private const string Version = "V8.2";
    private static string root;
    private static string identity;
    private static string packageSha;
    private static long packageBytes;
    private static DateTime packageLastModifiedUtc;
    private static readonly UTF8Encoding Utf8 = new UTF8Encoding(false);
    private static readonly SemaphoreSlim ZipSlots = new SemaphoreSlim(4, 4);
    private static readonly Dictionary<string, string> StaticEtags = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
    private static readonly Dictionary<string, FileFingerprint> IdentityFiles = new Dictionary<string, FileFingerprint>(StringComparer.OrdinalIgnoreCase);
    private static readonly string[] StaticIdentityNames = { "index.html", "app.js", "app.css", "server.cs", "启动.ps1", "README.md" };
    private static int filesChanged;

    private struct FileFingerprint
    {
        public long Length;
        public long ModifiedTicks;
        public FileFingerprint(string path)
        {
            FileInfo info = new FileInfo(path);
            if (!info.Exists) throw new FileNotFoundException("学习文档文件不完整。", path);
            Length = info.Length;
            ModifiedTicks = info.LastWriteTimeUtc.Ticks;
        }
    }

    public static void Run(string directory, int port, string rootIdentity, string packageHash, long packageLength)
    {
        root = Path.GetFullPath(directory);
        identity = rootIdentity;
        packageSha = packageHash;
        packageBytes = packageLength;
        packageLastModifiedUtc = File.GetLastWriteTimeUtc(Path.Combine(root, "content.zip"));
        IdentityFiles.Add("content.zip", new FileFingerprint(Path.Combine(root, "content.zip")));
        foreach (string name in StaticIdentityNames) IdentityFiles.Add(name, new FileFingerprint(Path.Combine(root, name)));
        List<string> actualIdentityParts = new List<string>();
        string actualPackageHash = Sha256File(Path.Combine(root, "content.zip"));
        if (!actualPackageHash.Equals(packageHash, StringComparison.OrdinalIgnoreCase) || IdentityFiles["content.zip"].Length != packageLength)
            throw new InvalidOperationException("内容包在启动过程中发生变化，请重新双击“开始学习.cmd”。");
        actualIdentityParts.Add(actualPackageHash);
        foreach (string name in StaticIdentityNames)
        {
            string path = Path.Combine(root, name);
            string hash = Sha256File(path);
            actualIdentityParts.Add(name + "=" + hash);
            StaticEtags[name] = Quote(hash);
        }
        string actualIdentity = Sha256String(ApplicationId + "|" + Version + "|" + root.ToLowerInvariant() + "|" + String.Join("|", actualIdentityParts.ToArray()));
        if (!actualIdentity.Equals(rootIdentity, StringComparison.OrdinalIgnoreCase) || !FilesAreCurrent())
            throw new InvalidOperationException("网站文件在启动过程中发生变化，请重新双击“开始学习.cmd”。");
        TcpListener listener = new TcpListener(IPAddress.Loopback, port);
        listener.Start(64);
        Console.WriteLine("Listening at http://127.0.0.1:" + port + "/");
        while (true)
        {
            TcpClient client = listener.AcceptTcpClient();
            ThreadPool.QueueUserWorkItem(delegate(object state) { Serve((TcpClient)state); }, client);
        }
    }

    private static void Serve(TcpClient client)
    {
        using (client)
        using (NetworkStream stream = client.GetStream())
        {
            client.ReceiveTimeout = 5000;
            client.SendTimeout = 30000;
            try
            {
                byte[] headerBuffer = new byte[16384];
                int count = 0;
                while (count < headerBuffer.Length)
                {
                    int one = stream.ReadByte();
                    if (one < 0) return;
                    headerBuffer[count++] = (byte)one;
                    if (count >= 4 && headerBuffer[count - 4] == 13 && headerBuffer[count - 3] == 10 && headerBuffer[count - 2] == 13 && headerBuffer[count - 1] == 10) break;
                }
                if (count == headerBuffer.Length) { Error(stream, 431, "Request Header Fields Too Large", false); return; }
                string request = Encoding.ASCII.GetString(headerBuffer, 0, count);
                string[] lines = request.Split(new[] { "\r\n" }, StringSplitOptions.None);
                string[] first = lines[0].Split(' ');
                if (first.Length != 3 || !first[2].StartsWith("HTTP/1.", StringComparison.Ordinal)) { Error(stream, 400, "Bad Request", false); return; }
                Dictionary<string, string> headers = ParseHeaders(lines);
                bool head = first[0].Equals("HEAD", StringComparison.OrdinalIgnoreCase);
                if (!first[0].Equals("GET", StringComparison.OrdinalIgnoreCase) && !head)
                {
                    DrainBody(stream, headers);
                    SendBytes(stream, 405, "Method Not Allowed", "text/plain; charset=utf-8", Utf8.GetBytes("Only GET and HEAD are available."), head, "no-cache", null, null, "Allow: GET, HEAD\r\n");
                    return;
                }
                string path;
                try { path = Uri.UnescapeDataString(first[1].Split('?')[0]); }
                catch (UriFormatException) { Error(stream, 400, "Bad Request", head); return; }
                if (!path.StartsWith("/", StringComparison.Ordinal) || path.IndexOf('\\') >= 0 || path.IndexOf('\0') >= 0 || path.IndexOf("..", StringComparison.Ordinal) >= 0)
                { Error(stream, 403, "Forbidden", head); return; }
                if (!FilesAreCurrent()) { Changed(stream, head, path == "/__health"); return; }
                if (path == "/__health")
                {
                    string json = "{\"state\":\"ready\",\"appId\":\"" + ApplicationId + "\",\"version\":\"" + Version + "\",\"rootIdentity\":\"" + identity + "\",\"packageSha256\":\"" + packageSha + "\",\"packageBytes\":" + packageBytes + ",\"pid\":" + System.Diagnostics.Process.GetCurrentProcess().Id + "}";
                    SendBytes(stream, 200, "OK", "application/json; charset=utf-8", Utf8.GetBytes(json), head, "no-cache", Quote(Sha256String(json)), packageLastModifiedUtc);
                    return;
                }
                if (path == "/") path = "/index.html";
                string file = path.Substring(1);
                if (file == "index.html" || file == "app.js" || file == "app.css" || file == "README.md")
                {
                    string localPath = Path.Combine(root, file);
                    if (!File.Exists(localPath)) { Error(stream, 404, "Not Found", head); return; }
                    using (FileStream body = new FileStream(localPath, FileMode.Open, FileAccess.Read, FileShare.Read))
                    {
                        if (!FilesAreCurrent()) { Changed(stream, head, false); return; }
                        string mime = Mime(file);
                        string etag = StaticEtags.ContainsKey(file) ? StaticEtags[file] : null;
                        DateTime modified = new DateTime(IdentityFiles[file].ModifiedTicks, DateTimeKind.Utc);
                        if (IsNotModified(headers, etag)) { SendEmpty(stream, 304, "Not Modified", "no-cache", etag, modified); return; }
                        SendHeaders(stream, 200, "OK", mime, body.Length, "no-cache", etag, modified);
                        if (!head) body.CopyTo(stream, 65536);
                    }
                    return;
                }
                if (Regex.IsMatch(path, @"^/data/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(?:json|html)$", RegexOptions.CultureInvariant) || Regex.IsMatch(path, @"^/data/media/[a-zA-Z0-9_-]+\.(?:mp4|png|jpg|jpeg|gif|webp|svg|pdf|mp3|wav)$", RegexOptions.CultureInvariant))
                {
                    if (!ZipSlots.Wait(15000)) { Error(stream, 503, "Service Unavailable", head); return; }
                    try
                    {
                        using (FileStream package = new FileStream(Path.Combine(root, "content.zip"), FileMode.Open, FileAccess.Read, FileShare.Read))
                        using (ZipArchive zip = new ZipArchive(package, ZipArchiveMode.Read))
                        {
                            if (!FilesAreCurrent()) { Changed(stream, head, false); return; }
                            ZipArchiveEntry entry = zip.GetEntry(file);
                            if (entry == null) { Error(stream, 404, "Not Found", head); return; }
                            string etag = Quote(Sha256String(packageSha + ":" + file + ":" + entry.Length));
                            if (IsNotModified(headers, etag)) { SendEmpty(stream, 304, "Not Modified", "no-cache", etag, packageLastModifiedUtc); return; }
                            bool media = file.StartsWith("data/media/", StringComparison.Ordinal);
                            string extra = media ? "Accept-Ranges: bytes\r\n" : null;
                            long start = 0, end = entry.Length - 1;
                            int range = 0;
                            string requestedRange;
                            // Range applies to GET only. HEAD describes the complete selected representation.
                            if (media && !head && headers.TryGetValue("Range", out requestedRange) && IfRangeAllows(headers, etag, packageLastModifiedUtc))
                                range = ParseRange(requestedRange, entry.Length, out start, out end);
                            if (range < 0)
                            {
                                SendBytes(stream, 416, "Range Not Satisfiable", "text/plain; charset=utf-8", Utf8.GetBytes("请求的媒体范围超出文件大小。"), head, "no-cache", etag, packageLastModifiedUtc, extra + "Content-Range: bytes */" + entry.Length + "\r\n");
                                return;
                            }
                            if (range > 0)
                            {
                                using (Stream body = entry.Open())
                                {
                                    SkipBytes(body, start);
                                    SendHeaders(stream, 206, "Partial Content", Mime(file), end - start + 1, "no-cache", etag, packageLastModifiedUtc, extra + "Content-Range: bytes " + start + "-" + end + "/" + entry.Length + "\r\n");
                                    CopyBytes(body, stream, end - start + 1);
                                }
                            }
                            else
                            {
                                SendHeaders(stream, 200, "OK", Mime(file), entry.Length, "no-cache", etag, packageLastModifiedUtc, extra);
                                if (!head) using (Stream body = entry.Open()) body.CopyTo(stream, 65536);
                            }
                        }
                    }
                    finally { ZipSlots.Release(); }
                    return;
                }
                Error(stream, 404, "Not Found", head);
            }
            catch (IOException)
            {
                if (!FilesAreCurrent()) try { Changed(stream, false, false); } catch (Exception) { }
            }
            catch (SocketException) { }
            catch (Exception error)
            {
                Console.Error.WriteLine(DateTime.UtcNow.ToString("o") + " " + error.GetType().Name + ": " + error.Message);
                try { Error(stream, 500, "Internal Server Error", false); } catch (Exception) { }
            }
        }
    }

    private static bool FilesAreCurrent()
    {
        if (Interlocked.CompareExchange(ref filesChanged, 0, 0) != 0) return false;
        try
        {
            foreach (KeyValuePair<string, FileFingerprint> entry in IdentityFiles)
            {
                FileFingerprint current = new FileFingerprint(Path.Combine(root, entry.Key));
                if (current.Length != entry.Value.Length || current.ModifiedTicks != entry.Value.ModifiedTicks)
                { Interlocked.Exchange(ref filesChanged, 1); return false; }
            }
            return true;
        }
        catch (IOException) { Interlocked.Exchange(ref filesChanged, 1); return false; }
        catch (UnauthorizedAccessException) { Interlocked.Exchange(ref filesChanged, 1); return false; }
    }

    private static void Changed(NetworkStream stream, bool head, bool health)
    {
        if (health)
        {
            string json = "{\"state\":\"changed\",\"appId\":\"" + ApplicationId + "\",\"version\":\"" + Version + "\",\"pid\":" + System.Diagnostics.Process.GetCurrentProcess().Id + ",\"message\":\"网站文件已更新，请重新双击开始学习.cmd。\"}";
            SendBytes(stream, 409, "Conflict", "application/json; charset=utf-8", Utf8.GetBytes(json), head, "no-store", null, null);
            return;
        }
        string html = "<!doctype html><html lang=\"zh-CN\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>请重新打开学习文档</title><body style=\"max-width:620px;margin:12vh auto;padding:28px;font:17px/1.8 system-ui;background:#171717;color:#e8e8e8\"><h1 style=\"font-size:26px\">文档文件已更新</h1><p>当前页面对应的旧服务已暂停读取，以避免混用不同版本的文件。</p><p>请重新双击工程根目录的 <strong>开始学习.cmd</strong>，在新打开的页面继续学习。</p><p>阅读记录仍保留在原浏览器中；如新页面的端口不同，请在原版的“阅读进度”导出后导入新版。更新前建议先导出一份进度备份。</p></body></html>";
        SendBytes(stream, 409, "Conflict", "text/html; charset=utf-8", Utf8.GetBytes(html), head, "no-store", null, null);
    }

    private static bool IfRangeAllows(Dictionary<string, string> headers, string etag, DateTime modified)
    {
        string value;
        if (!headers.TryGetValue("If-Range", out value)) return true;
        value = value.Trim();
        if (value.StartsWith("\"", StringComparison.Ordinal)) return value.Equals(etag, StringComparison.Ordinal);
        if (value.StartsWith("W/", StringComparison.OrdinalIgnoreCase)) return false;
        DateTime date;
        if (!DateTime.TryParse(value, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal, out date)) return false;
        return modified.Ticks / TimeSpan.TicksPerSecond == date.ToUniversalTime().Ticks / TimeSpan.TicksPerSecond;
    }

    // 0: ignore unsupported unit/multipart; -1: invalid or unsatisfiable; 1: one satisfiable range.
    private static int ParseRange(string value, long length, out long start, out long end)
    {
        start = 0; end = length - 1;
        value = value.Trim();
        if (!value.StartsWith("bytes=", StringComparison.OrdinalIgnoreCase)) return 0;
        string spec = value.Substring(6).Trim();
        if (spec.IndexOf(',') >= 0) return 0;
        int dash = spec.IndexOf('-');
        if (dash < 0 || spec.IndexOf('-', dash + 1) >= 0 || length <= 0) return -1;
        string left = spec.Substring(0, dash).Trim(), right = spec.Substring(dash + 1).Trim();
        long number;
        if (left.Length == 0)
        {
            if (!Int64.TryParse(right, NumberStyles.None, CultureInfo.InvariantCulture, out number) || number <= 0) return -1;
            start = Math.Max(0, length - number);
            return 1;
        }
        if (!Int64.TryParse(left, NumberStyles.None, CultureInfo.InvariantCulture, out start) || start >= length) return -1;
        if (right.Length == 0) return 1;
        if (!Int64.TryParse(right, NumberStyles.None, CultureInfo.InvariantCulture, out end) || end < start) return -1;
        end = Math.Min(end, length - 1);
        return 1;
    }

    private static void SkipBytes(Stream input, long remaining)
    {
        byte[] buffer = new byte[65536];
        while (remaining > 0)
        {
            int read = input.Read(buffer, 0, (int)Math.Min(remaining, buffer.Length));
            if (read <= 0) throw new EndOfStreamException("媒体数据不完整。");
            remaining -= read;
        }
    }

    private static void CopyBytes(Stream input, Stream output, long remaining)
    {
        byte[] buffer = new byte[65536];
        while (remaining > 0)
        {
            int read = input.Read(buffer, 0, (int)Math.Min(remaining, buffer.Length));
            if (read <= 0) throw new EndOfStreamException("媒体数据不完整。");
            output.Write(buffer, 0, read); remaining -= read;
        }
    }

    private static Dictionary<string, string> ParseHeaders(string[] lines)
    {
        Dictionary<string, string> result = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        for (int i = 1; i < lines.Length; i++)
        {
            int colon = lines[i].IndexOf(':');
            if (colon > 0) result[lines[i].Substring(0, colon).Trim()] = lines[i].Substring(colon + 1).Trim();
        }
        return result;
    }

    private static void DrainBody(NetworkStream stream, Dictionary<string, string> headers)
    {
        int remaining;
        if (!headers.ContainsKey("Content-Length") || !Int32.TryParse(headers["Content-Length"], out remaining) || remaining <= 0 || remaining > 65536) return;
        byte[] ignored = new byte[4096];
        while (remaining > 0) { int read = stream.Read(ignored, 0, Math.Min(remaining, ignored.Length)); if (read <= 0) break; remaining -= read; }
    }

    private static bool IsNotModified(Dictionary<string, string> headers, string etag)
    {
        string value;
        if (etag == null || !headers.TryGetValue("If-None-Match", out value)) return false;
        foreach (string candidate in value.Split(','))
        {
            string token = candidate.Trim();
            if (token == "*") return true;
            if (token.StartsWith("W/", StringComparison.OrdinalIgnoreCase)) token = token.Substring(2).Trim();
            if (token.Equals(etag, StringComparison.Ordinal)) return true;
        }
        return false;
    }

    private static void Error(NetworkStream stream, int status, string reason, bool head)
    { SendBytes(stream, status, reason, "text/plain; charset=utf-8", Utf8.GetBytes(status == 500 ? "本地学习服务暂时无法读取文件。请确认网站文件完整后，重新双击开始学习.cmd；若仍有问题，请保留 LocalAppData 下的错误日志。" : reason + "."), head, "no-cache", null, null); }

    private static void SendEmpty(NetworkStream stream, int status, string reason, string cache, string etag, DateTime modified)
    { SendHeaders(stream, status, reason, null, -1, cache, etag, modified); stream.Flush(); }

    private static void SendBytes(NetworkStream stream, int status, string reason, string mime, byte[] body, bool head, string cache, string etag, DateTime? modified, string extraHeaders = null)
    { SendHeaders(stream, status, reason, mime, body.LongLength, cache, etag, modified, extraHeaders); if (!head && body.Length > 0) stream.Write(body, 0, body.Length); stream.Flush(); }

    private static void SendHeaders(NetworkStream stream, int status, string reason, string mime, long length, string cache, string etag, DateTime? modified, string extraHeaders = null)
    {
        StringBuilder header = new StringBuilder();
        header.Append("HTTP/1.1 ").Append(status).Append(' ').Append(reason).Append("\r\n");
        if (!String.IsNullOrEmpty(mime)) header.Append("Content-Type: ").Append(mime).Append("\r\n");
        if (length >= 0) header.Append("Content-Length: ").Append(length).Append("\r\n");
        header.Append("Connection: close\r\nCache-Control: ").Append(cache).Append("\r\n");
        if (!String.IsNullOrEmpty(etag)) header.Append("ETag: ").Append(etag).Append("\r\n");
        if (modified.HasValue) header.Append("Last-Modified: ").Append(modified.Value.ToUniversalTime().ToString("R")).Append("\r\n");
        if (!String.IsNullOrEmpty(extraHeaders)) header.Append(extraHeaders);
        header.Append("X-Content-Type-Options: nosniff\r\nReferrer-Policy: no-referrer\r\n");
        header.Append("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; font-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'\r\n\r\n");
        byte[] encoded = Encoding.ASCII.GetBytes(header.ToString());
        stream.Write(encoded, 0, encoded.Length);
    }

    private static string Mime(string file)
    {
        string extension = Path.GetExtension(file).ToLowerInvariant();
        if (extension == ".html") return "text/html; charset=utf-8";
        if (extension == ".json") return "application/json; charset=utf-8";
        if (extension == ".js") return "text/javascript; charset=utf-8";
        if (extension == ".css") return "text/css; charset=utf-8";
        if (extension == ".mp4") return "video/mp4";
        if (extension == ".mp3") return "audio/mpeg";
        if (extension == ".wav") return "audio/wav";
        if (extension == ".pdf") return "application/pdf";
        if (extension == ".svg") return "image/svg+xml";
        if (extension == ".jpg" || extension == ".jpeg") return "image/jpeg";
        if (extension == ".png") return "image/png";
        if (extension == ".gif") return "image/gif";
        if (extension == ".webp") return "image/webp";
        return "application/octet-stream";
    }

    private static string Sha256File(string path)
    { using (FileStream stream = File.OpenRead(path)) using (SHA256 sha = SHA256.Create()) return Hex(sha.ComputeHash(stream)); }
    private static string Sha256String(string value)
    { using (SHA256 sha = SHA256.Create()) return Hex(sha.ComputeHash(Utf8.GetBytes(value))); }
    private static string Hex(byte[] bytes)
    { StringBuilder b = new StringBuilder(bytes.Length * 2); foreach (byte value in bytes) b.Append(value.ToString("x2")); return b.ToString(); }
    private static string Quote(string value) { return "\"" + value + "\""; }
}


