[CmdletBinding()]
param([Parameter(Mandatory=$true)][ValidateNotNullOrEmpty()][string]$OutputPath)
$ErrorActionPreference = 'Stop'
$exportSource = @'
using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

public static class DevelopersStaticExportV82
{
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    private static extern bool CreateDirectoryW(string name, IntPtr security);
    private sealed class Item { public string Name, Hash; public uint Crc, Packed; public long Length, Offset, End; public byte[] RawName; public ushort Flags, Method; }
    public sealed class Result { public string OutputPath, PackageSha256, IndexSha256, CssSha256, JsSha256; public int Files, ContentEntries, VerifiedFiles; public long Bytes; public bool NoJekyll, Uploaded; }
    private static readonly uint[] CrcTable = MakeCrcTable();
    private static uint[] MakeCrcTable() { uint[] t=new uint[256]; for(uint i=0;i<256;i++){uint n=i;for(int k=0;k<8;k++)n=(n&1)!=0 ? 0xedb88320U^(n>>1) : n>>1;t[i]=n;}return t; }
    private static string Hex(byte[] b) { StringBuilder s=new StringBuilder(b.Length*2);foreach(byte n in b)s.Append(n.ToString("x2"));return s.ToString(); }
    private static string HashFile(string p) { using(FileStream f=File.OpenRead(p))using(SHA256 h=SHA256.Create())return Hex(h.ComputeHash(f)); }
    private static bool Exists(string p) { try { File.GetAttributes(p);return true; }catch(FileNotFoundException){return false;}catch(DirectoryNotFoundException){return false;} }
    private static bool InTree(string p,string root) { return p.Equals(root,StringComparison.OrdinalIgnoreCase)||p.StartsWith(root+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase); }
    private static void NoReparseAncestors(string p) { for(string n=p;!String.IsNullOrEmpty(n);n=Path.GetDirectoryName(n)){if((File.GetAttributes(n)&FileAttributes.ReparsePoint)!=0)throw new InvalidDataException("输出路径不能经过目录链接或联接点："+n);string parent=Path.GetDirectoryName(n);if(parent==n)break;} }
    private static byte[] ReadExact(BinaryReader r,int count) { byte[] b=r.ReadBytes(count);if(b.Length!=count)throw new InvalidDataException("ZIP 记录不完整。");return b; }
    private static bool Equal(byte[] a,byte[] b) { if(a.Length!=b.Length)return false;for(int i=0;i<a.Length;i++)if(a[i]!=b[i])return false;return true; }
    private static string Name(byte[] bytes,ushort flags) { if((flags&0x800)!=0)return new UTF8Encoding(false,true).GetString(bytes);foreach(byte b in bytes)if(b>=128)throw new InvalidDataException("ZIP 文件名编码不明确。");return Encoding.ASCII.GetString(bytes); }
    private static void SafeName(string n)
    {
        if(!Regex.IsMatch(n,@"^data/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(?:json|html|mp4|png|jpg|jpeg|gif|webp|svg|pdf|mp3|wav)$",RegexOptions.CultureInvariant))throw new InvalidDataException("ZIP 含有不支持或不安全的路径："+n);
        foreach(string part in n.Split('/'))if(Regex.IsMatch(part.Split('.')[0],@"^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$",RegexOptions.IgnoreCase|RegexOptions.CultureInvariant))throw new InvalidDataException("ZIP 含 Windows 保留文件名："+n);
    }
    private static List<Item> ReadDirectory(FileStream f)
    {
        if(f.Length<22)throw new InvalidDataException("ZIP 文件不完整。");
        int tailLength=(int)Math.Min(f.Length,65557);byte[] tail=new byte[tailLength];f.Position=f.Length-tailLength;if(f.Read(tail,0,tailLength)!=tailLength)throw new InvalidDataException("无法完整读取 ZIP 尾部。");
        int at=-1;for(int i=tail.Length-22;i>=0;i--)if(BitConverter.ToUInt32(tail,i)==0x06054b50U&&i+22+BitConverter.ToUInt16(tail,i+20)==tail.Length){at=i;break;}
        if(at<0)throw new InvalidDataException("ZIP 缺少合法的结束记录，或附有多余尾部数据。");
        ushort disk=BitConverter.ToUInt16(tail,at+4),cdDisk=BitConverter.ToUInt16(tail,at+6),onDisk=BitConverter.ToUInt16(tail,at+8),count=BitConverter.ToUInt16(tail,at+10);
        uint size=BitConverter.ToUInt32(tail,at+12),offset=BitConverter.ToUInt32(tail,at+16);long end=f.Length-tailLength+at;
        if(disk!=0||cdDisk!=0||onDisk!=count||count==65535||size==UInt32.MaxValue||offset==UInt32.MaxValue)throw new InvalidDataException("只支持当前内容包使用的单卷、非 ZIP64 格式。");
        if((long)offset+size!=end)throw new InvalidDataException("ZIP 中央目录范围不一致。");
        List<Item> items=new List<Item>();HashSet<string> names=new HashSet<string>(StringComparer.OrdinalIgnoreCase);long total=0;
        using(BinaryReader r=new BinaryReader(f,Encoding.UTF8,true))
        {
            f.Position=offset;
            for(int i=0;i<count;i++)
            {
                byte[] h=ReadExact(r,46);if(BitConverter.ToUInt32(h,0)!=0x02014b50U)throw new InvalidDataException("ZIP 中央目录记录不合法。");
                Item x=new Item();x.Flags=BitConverter.ToUInt16(h,8);x.Method=BitConverter.ToUInt16(h,10);x.Crc=BitConverter.ToUInt32(h,16);x.Packed=BitConverter.ToUInt32(h,20);x.Length=BitConverter.ToUInt32(h,24);x.Offset=BitConverter.ToUInt32(h,42);
                int nl=BitConverter.ToUInt16(h,28),el=BitConverter.ToUInt16(h,30),cl=BitConverter.ToUInt16(h,32);uint attr=BitConverter.ToUInt32(h,38);int unixType=(int)((attr>>16)&0xf000);
                if((x.Flags&1)!=0||(x.Method!=0&&x.Method!=8)||x.Length==UInt32.MaxValue||x.Packed==UInt32.MaxValue||BitConverter.ToUInt16(h,34)!=0||(attr&16)!=0||(unixType!=0&&unixType!=0x8000))throw new InvalidDataException("ZIP 含加密、链接、目录或不支持的条目。");
                x.RawName=ReadExact(r,nl);x.Name=Name(x.RawName,x.Flags);SafeName(x.Name);if(!names.Add(x.Name))throw new InvalidDataException("ZIP 含重复或大小写冲突路径："+x.Name);
                ReadExact(r,el+cl);total+=x.Length;if(x.Length>536870912L||total>1073741824L)throw new InvalidDataException("ZIP 解压体积超过导出工具的安全上限。");items.Add(x);
            }
            if(f.Position!=(long)offset+size)throw new InvalidDataException("ZIP 中央目录长度不符。");
            foreach(Item x in items)
            {
                if(x.Offset<0||x.Offset>=offset)throw new InvalidDataException("ZIP 本地记录超出范围。");f.Position=x.Offset;byte[] h=ReadExact(r,30);
                if(BitConverter.ToUInt32(h,0)!=0x04034b50U||BitConverter.ToUInt16(h,6)!=x.Flags||BitConverter.ToUInt16(h,8)!=x.Method)throw new InvalidDataException("ZIP 本地记录与目录不符："+x.Name);
                int nl=BitConverter.ToUInt16(h,26),el=BitConverter.ToUInt16(h,28);if(!Equal(ReadExact(r,nl),x.RawName))throw new InvalidDataException("ZIP 本地文件名不符。");ReadExact(r,el);x.End=f.Position+x.Packed;
                if(x.End>offset)throw new InvalidDataException("ZIP 压缩数据越界。");
                if((x.Flags&8)==0&&(BitConverter.ToUInt32(h,14)!=x.Crc||BitConverter.ToUInt32(h,18)!=x.Packed||BitConverter.ToUInt32(h,22)!=x.Length))throw new InvalidDataException("ZIP 本地长度或 CRC 记录不符。");
            }
            List<Item> ordered=new List<Item>(items);ordered.Sort(delegate(Item a,Item b){return a.Offset.CompareTo(b.Offset);});for(int i=1;i<ordered.Count;i++)if(ordered[i].Offset<ordered[i-1].End)throw new InvalidDataException("ZIP 本地记录相互重叠。");
        }
        if(items.Count==0)throw new InvalidDataException("内容包为空。");return items;
    }
    private static string CopyChecked(Stream input,Stream output,Item x)
    {
        byte[] buffer=new byte[65536];long length=0;uint crc=0xffffffffU;
        using(SHA256 h=SHA256.Create())
        {
            int n;while((n=input.Read(buffer,0,buffer.Length))>0){length+=n;if(length>x.Length)throw new InvalidDataException("ZIP 条目展开长度超过声明："+x.Name);for(int i=0;i<n;i++)crc=(crc>>8)^CrcTable[(crc^buffer[i])&255];h.TransformBlock(buffer,0,n,buffer,0);output.Write(buffer,0,n);}
            h.TransformFinalBlock(new byte[0],0,0);if(length!=x.Length||(crc^0xffffffffU)!=x.Crc)throw new InvalidDataException("ZIP CRC 或展开长度校验失败："+x.Name);return Hex(h.Hash);
        }
    }
    public static Result Export(string sourcePath,string outputPath)
    {
        string rawOutput=outputPath.Replace('/', '\\');
        if(rawOutput.StartsWith(@"\\?\",StringComparison.Ordinal)||rawOutput.StartsWith(@"\\.\",StringComparison.Ordinal))throw new InvalidOperationException("请使用普通盘符或相对输出路径，不支持设备命名空间路径。");
        string source=Path.GetFullPath(sourcePath).TrimEnd(Path.DirectorySeparatorChar),project=Path.GetDirectoryName(source),output=Path.GetFullPath(outputPath).TrimEnd(Path.DirectorySeparatorChar);
        if(InTree(output,project))throw new InvalidOperationException("请把静态网页版导出到工程外的新目录。");
        if(Exists(output))throw new IOException("输出目录或文件已存在，拒绝覆盖："+output);string parent=Path.GetDirectoryName(output);
        if(String.IsNullOrEmpty(parent)||!Directory.Exists(parent))throw new DirectoryNotFoundException("输出目录的父目录必须已经存在。");NoReparseAncestors(parent);
        string package=Path.Combine(source,"content.zip");string packageHash=HashFile(package);string[] webNames={"index.html","app.css","app.js"};Dictionary<string,byte[]> web=new Dictionary<string,byte[]>();Dictionary<string,string> hashes=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
        foreach(string n in webNames){string path=Path.Combine(source,n);if((File.GetAttributes(path)&FileAttributes.ReparsePoint)!=0)throw new InvalidDataException("网页源文件不能是链接。");web.Add(n,File.ReadAllBytes(path));using(SHA256 h=SHA256.Create())hashes.Add(n,Hex(h.ComputeHash(web[n])));}
        string staging=null;long bytes=0;int verified=0;List<Item> items;
        using(FileStream f=new FileStream(package,FileMode.Open,FileAccess.Read,FileShare.Read))
        {
            items=ReadDirectory(f);f.Position=0;
            using(ZipArchive z=new ZipArchive(f,ZipArchiveMode.Read,true))
            {
                if(z.Entries.Count!=items.Count)throw new InvalidDataException("ZIP 条目数量不符。");
                for(int i=0;i<items.Count;i++){Item x=items[i];ZipArchiveEntry e=z.Entries[i];if(e.FullName!=x.Name||e.Length!=x.Length||e.CompressedLength!=x.Packed)throw new InvalidDataException("ZIP 解码结果与目录不符。");using(Stream body=e.Open())x.Hash=CopyChecked(body,Stream.Null,x);}
                if(Exists(output))throw new IOException("输出目录已在检查期间出现，拒绝覆盖。");
                staging=output+".__building_"+Guid.NewGuid().ToString("N");if(!CreateDirectoryW(staging,IntPtr.Zero))throw new IOException("无法建立本次专用导出临时目录。");
                try
                {
                    foreach(string n in webNames){string path=Path.Combine(staging,n);using(FileStream target=new FileStream(path,FileMode.CreateNew,FileAccess.Write,FileShare.None))target.Write(web[n],0,web[n].Length);bytes+=web[n].Length;if(HashFile(path)!=hashes[n])throw new IOException("网页文件字节校验失败。");verified++;}
                    for(int i=0;i<items.Count;i++){Item x=items[i];string path=Path.GetFullPath(Path.Combine(staging,x.Name.Replace('/',Path.DirectorySeparatorChar)));if(!InTree(path,staging))throw new InvalidDataException("展开目标越界。");Directory.CreateDirectory(Path.GetDirectoryName(path));using(Stream body=z.Entries[i].Open())using(FileStream target=new FileStream(path,FileMode.CreateNew,FileAccess.Write,FileShare.None)){if(CopyChecked(body,target,x)!=x.Hash)throw new InvalidDataException("ZIP 预检与导出字节不同。");}if(HashFile(path)!=x.Hash)throw new IOException("导出文件字节校验失败："+x.Name);bytes+=x.Length;verified++;}
                    string marker=Path.Combine(staging,".nojekyll");using(FileStream t=new FileStream(marker,FileMode.CreateNew,FileAccess.Write,FileShare.None)){}if(new FileInfo(marker).Length!=0)throw new IOException(".nojekyll 校验失败。");verified++;
                    foreach(string n in webNames)if(HashFile(Path.Combine(source,n))!=hashes[n])throw new IOException("网页源文件在导出期间更新，请重新导出。");if(HashFile(package)!=packageHash)throw new IOException("内容包在导出期间更新。");
                    if(Exists(output))throw new IOException("输出目录已在导出期间出现，拒绝覆盖。");Directory.Move(staging,output);staging=null;
                }
                catch(Exception e){throw new IOException("导出未完成；既有目录未覆盖。本次临时目录保留供检查："+staging,e);}
            }
        }
        return new Result{OutputPath=output,PackageSha256=packageHash,IndexSha256=hashes["index.html"],CssSha256=hashes["app.css"],JsSha256=hashes["app.js"],Files=items.Count+4,ContentEntries=items.Count,VerifiedFiles=verified,Bytes=bytes,NoJekyll=true,Uploaded=false};
    }
}
'@
if (-not ('DevelopersStaticExportV82' -as [type])) {
    if ($PSVersionTable.PSEdition -eq 'Core') { Add-Type -TypeDefinition $exportSource }
    else { Add-Type -TypeDefinition $exportSource -ReferencedAssemblies 'System.IO.Compression.dll','System.IO.Compression.FileSystem.dll','System.Core.dll' }
}
[DevelopersStaticExportV82]::Export($PSScriptRoot,$OutputPath) | Select-Object OutputPath,PackageSha256,IndexSha256,CssSha256,JsSha256,Files,ContentEntries,VerifiedFiles,Bytes,NoJekyll,Uploaded
