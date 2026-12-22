<#
.SYNOPSIS
    白银之城（Silver Palace）破幕记录本机采集脚本（Windows PowerShell 零依赖版）

.DESCRIPTION
    - 仅以只读方式读取本机 HeSDK 登录缓存与注册表 DeviceUDID，不修改游戏文件、不读游戏内存、不装根证书、不改系统代理。
    - 所有登录态凭证仅在内存中使用并直连官方服务器（国服 loginapi.leyuansu.com / 国际服 login.elementagames.com），绝不打印、落盘或上传第三方。
    - 一次性拉取全 5 个卡池（2001 限时剧目 / 3001 限时独白 / 1001 固定剧目 / 1002 固定独白 / 4001 首演剧目），
      导出本地 JSON 备份，并生成 SP1 压缩导入码复制到剪贴板（可选自动拉起你的 github.io 网页一键导入）。
    - 兼容 Windows 10/11 内置 Windows PowerShell 5.1 与 PowerShell 7+，无需安装 Python 或任何依赖。

.EXAMPLE
    .\fetch_gacha.ps1
    .\fetch_gacha.ps1 -WebUrl "https://<你的用户名>.github.io/<仓库名>/"
    .\fetch_gacha.ps1 -GameDir "D:\SilverPalaceLauncherCN\Silver Palace" -WebUrl "http://127.0.0.1:18081/"
#>
[CmdletBinding()]
param(
    [string]$GameDir = "",
    [string]$WebUrl  = "",
    [string]$OutPath = "",
    [int]$DelayMs    = 450,
    [switch]$NoClipboard,
    [switch]$NoOpenBrowser
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

# 支持通过环境变量传参（方便 irm <url> | iex 场景）
if (-not $GameDir -and $env:SP_GAME_DIR) { $GameDir = $env:SP_GAME_DIR }
if (-not $WebUrl  -and $env:SP_WEB_URL)  { $WebUrl  = $env:SP_WEB_URL }
if (-not $OutPath -and $env:SP_OUT_PATH) { $OutPath = $env:SP_OUT_PATH }
$DelayMs = [Math]::Max(200, [Math]::Min(3000, $DelayMs))

try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    $OutputEncoding = [System.Text.Encoding]::UTF8
} catch {}

try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.SecurityProtocolType]::Tls13
} catch {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
}

# ============================================================================
# 1. 内嵌最小 C# 加密辅助类（Win32 DPAPI + CNG ECDH-P256 + AES-256-GCM + MMKV）
# ============================================================================
if (-not ([System.Management.Automation.PSTypeName]'SilverPalaceHelper').Type) {
$csharpSource = @'
using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;

public static class SilverPalaceHelper {
    public const string SdkServerPubB64 =
        "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE" +
        "kd8yy112w3su3dipez5r14KmsZ1U7Yz4lWB6KOwQgbSg5i2/c6c1qwPaVvNngZq5TNw6itYAlIn7U5MrLcT5GQ==";
    public const string GachaSecret = "x8flJNZFMnUbEoJtueR2cyr0ytNEfs7h";

    private const uint BCRYPT_ECDH_PUBLIC_P256_MAGIC = 0x314B4345; // "ECK1"
    private const uint BCRYPT_AUTH_MODE_INFO_VERSION = 1;
    private static readonly byte[] P256SpkiPrefix = new byte[] {
        0x30, 0x59, 0x30, 0x13, 0x06, 0x07, 0x2A, 0x86, 0x48, 0xCE, 0x3D, 0x02, 0x01,
        0x06, 0x08, 0x2A, 0x86, 0x48, 0xCE, 0x3D, 0x03, 0x01, 0x07, 0x03, 0x42, 0x00, 0x04
    };

    [StructLayout(LayoutKind.Sequential)]
    private struct DATA_BLOB {
        public int cbData;
        public IntPtr pbData;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct BCRYPT_BUFFER {
        public uint cbBuffer;
        public uint BufferType;
        public IntPtr pvBuffer;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct BCRYPT_BUFFER_DESC {
        public uint ulVersion;
        public uint cBuffers;
        public IntPtr pBuffers;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO {
        public uint cbSize;
        public uint dwInfoVersion;
        public IntPtr pbNonce;
        public uint cbNonce;
        public IntPtr pbAuthData;
        public uint cbAuthData;
        public IntPtr pbTag;
        public uint cbTag;
        public IntPtr pbMacContext;
        public uint cbMacContext;
        public uint cbAAD;
        public ulong cbData;
        public uint dwFlags;
    }

    [DllImport("crypt32.dll", SetLastError = true)]
    private static extern bool CryptUnprotectData(
        ref DATA_BLOB pDataIn, IntPtr ppszDataDescr, IntPtr pOptionalEntropy,
        IntPtr pvReserved, IntPtr pPromptStruct, int dwFlags, ref DATA_BLOB pDataOut);

    [DllImport("kernel32.dll")]
    private static extern IntPtr LocalFree(IntPtr hMem);

    [DllImport("bcrypt.dll", CharSet = CharSet.Unicode)]
    private static extern int BCryptOpenAlgorithmProvider(out IntPtr phAlg, string pszAlgId, string pszImpl, uint dwFlags);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptCloseAlgorithmProvider(IntPtr hAlg, uint dwFlags);

    [DllImport("bcrypt.dll", CharSet = CharSet.Unicode)]
    private static extern int BCryptSetProperty(IntPtr hObj, string pszProperty, byte[] pbInput, int cbInput, uint dwFlags);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptGenerateKeyPair(IntPtr hAlg, out IntPtr phKey, uint dwLength, uint dwFlags);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptFinalizeKeyPair(IntPtr hKey, uint dwFlags);

    [DllImport("bcrypt.dll", CharSet = CharSet.Unicode)]
    private static extern int BCryptExportKey(IntPtr hKey, IntPtr hExportKey, string pszBlobType, byte[] pbOutput, int cbOutput, out int pcbResult, uint dwFlags);

    [DllImport("bcrypt.dll", CharSet = CharSet.Unicode)]
    private static extern int BCryptImportKeyPair(IntPtr hAlg, IntPtr hImportKey, string pszBlobType, out IntPtr phKey, byte[] pbInput, int cbInput, uint dwFlags);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptDestroyKey(IntPtr hKey);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptSecretAgreement(IntPtr hPrivKey, IntPtr hPubKey, out IntPtr phSecret, uint dwFlags);

    [DllImport("bcrypt.dll", CharSet = CharSet.Unicode)]
    private static extern int BCryptDeriveKey(IntPtr hSharedSecret, string pwszKDF, ref BCRYPT_BUFFER_DESC pParameterList, byte[] pbDerivedKey, int cbDerivedKey, out int pcbResult, uint dwFlags);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptDestroySecret(IntPtr hSecret);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptGenerateSymmetricKey(IntPtr hAlg, out IntPtr phKey, IntPtr pbKeyObj, int cbKeyObj, byte[] pbSecret, int cbSecret, uint dwFlags);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptEncrypt(IntPtr hKey, byte[] pbInput, int cbInput, ref BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO pPaddingInfo, IntPtr pbIV, int cbIV, byte[] pbOutput, int cbOutput, out int pcbResult, uint dwFlags);

    [DllImport("bcrypt.dll")]
    private static extern int BCryptDecrypt(IntPtr hKey, byte[] pbInput, int cbInput, ref BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO pPaddingInfo, IntPtr pbIV, int cbIV, byte[] pbOutput, int cbOutput, out int pcbResult, uint dwFlags);

    private static void EnsureOk(int status, string op) {
        if (status != 0) throw new InvalidOperationException(op + " 失败 (NTSTATUS=0x" + status.ToString("X8") + ")");
    }

    public static byte[] ReadFileShared(string path) {
        using (var fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
        using (var ms = new MemoryStream()) {
            fs.CopyTo(ms);
            return ms.ToArray();
        }
    }

    public static byte[] DpapiUnprotect(byte[] encrypted) {
        IntPtr inPtr = Marshal.AllocHGlobal(encrypted.Length);
        Marshal.Copy(encrypted, 0, inPtr, encrypted.Length);
        var inBlob = new DATA_BLOB { cbData = encrypted.Length, pbData = inPtr };
        var outBlob = new DATA_BLOB();
        try {
            if (!CryptUnprotectData(ref inBlob, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero, 0, ref outBlob)) {
                throw new InvalidOperationException("DPAPI 解密失败 (Win32Error=" + Marshal.GetLastWin32Error() + ")");
            }
            byte[] res = new byte[outBlob.cbData];
            Marshal.Copy(outBlob.pbData, res, 0, outBlob.cbData);
            return res;
        } finally {
            Marshal.FreeHGlobal(inPtr);
            if (outBlob.pbData != IntPtr.Zero) LocalFree(outBlob.pbData);
        }
    }

    private static ulong ReadVarint(byte[] buf, ref int pos) {
        ulong val = 0;
        int shift = 0;
        while (pos < buf.Length) {
            byte b = buf[pos++];
            val |= (ulong)(b & 0x7F) << shift;
            if ((b & 0x80) == 0) break;
            shift += 7;
            if (shift > 63) break;
        }
        return val;
    }

    public static string DecryptOnekeyUserInfo(string dataDir, out Dictionary<string, string> kvItems) {
        kvItems = new Dictionary<string, string>(StringComparer.Ordinal);
        byte[] kv  = ReadFileShared(Path.Combine(dataDir, "HeSDK"));
        byte[] crc = ReadFileShared(Path.Combine(dataDir, "HeSDK.crc"));
        if (kv.Length < 8 || crc.Length < 16) throw new InvalidOperationException("HeSDK 缓存文件不完整。");

        uint ver = BitConverter.ToUInt32(crc, 4);
        uint size;
        if (ver >= 4 && crc.Length >= 36) {
            uint s28 = BitConverter.ToUInt32(crc, 28);
            uint s32 = BitConverter.ToUInt32(crc, 32);
            size = (s28 > 0 && 4 + s28 <= kv.Length) ? s28 : s32;
        } else {
            size = BitConverter.ToUInt32(kv, 0);
        }

        int end = Math.Min(kv.Length, (int)(4 + size));
        int pos = 4;
        ReadVarint(kv, ref pos); // 跳过 MMKV 头部长度

        while (pos < end) {
            int klen = (int)ReadVarint(kv, ref pos);
            if (klen <= 0 || klen > 300 || pos + klen > end) break;
            string key = Encoding.UTF8.GetString(kv, pos, klen);
            pos += klen;

            int vlen = (int)ReadVarint(kv, ref pos);
            if (vlen < 0 || pos + vlen > end) break;
            if (vlen > 0) {
                int vpos = pos;
                int slen = (int)ReadVarint(kv, ref vpos);
                if (slen > 0 && vpos + slen <= pos + vlen) {
                    string val = Encoding.UTF8.GetString(kv, vpos, slen);
                    if (!string.IsNullOrEmpty(val)) kvItems[key] = val;
                }
            }
            pos += vlen;
        }

        string b64Cipher;
        if (!kvItems.TryGetValue("HeSDKAccount.HeSDKUserInfo_onekey", out b64Cipher) || string.IsNullOrEmpty(b64Cipher)) {
            throw new InvalidOperationException("未在 HeSDK 缓存中找到登录态，请先登录一次游戏主界面。");
        }

        byte[] mkRaw = DpapiUnprotect(ReadFileShared(Path.Combine(dataDir, ".kv_mk.bin")));
        string mkHex;
        using (var sha = SHA256.Create()) {
            mkHex = BitConverter.ToString(sha.ComputeHash(mkRaw)).Replace("-", "").ToLowerInvariant();
        }
        byte[] aesKey = Encoding.ASCII.GetBytes(mkHex.Substring(0, 24));
        byte[] aesIv  = Encoding.ASCII.GetBytes(mkHex.Substring(24, 16));
        byte[] cipher = Convert.FromBase64String(b64Cipher);

        using (var aes = Aes.Create()) {
            aes.Mode = CipherMode.CBC;
            aes.Padding = PaddingMode.PKCS7;
            aes.Key = aesKey;
            aes.IV = aesIv;
            using (var dec = aes.CreateDecryptor()) {
                byte[] plain = dec.TransformFinalBlock(cipher, 0, cipher.Length);
                return Encoding.UTF8.GetString(plain);
            }
        }
    }

    public static void EcdhP256DeriveKey(string serverSpkiB64, out byte[] symKey32, out string clientSpkiB64) {
        byte[] srvSpki = Convert.FromBase64String(serverSpkiB64);
        if (srvSpki.Length != 91 || srvSpki[26] != 0x04) {
            throw new InvalidOperationException("服务端 P-256 SPKI 公钥格式无效。");
        }
        byte[] srvBlob = new byte[72];
        BitConverter.GetBytes(BCRYPT_ECDH_PUBLIC_P256_MAGIC).CopyTo(srvBlob, 0);
        BitConverter.GetBytes((uint)32).CopyTo(srvBlob, 4);
        Buffer.BlockCopy(srvSpki, 27, srvBlob, 8, 64);

        IntPtr hAlg = IntPtr.Zero, hCli = IntPtr.Zero, hSrv = IntPtr.Zero, hSec = IntPtr.Zero;
        IntPtr pHash = IntPtr.Zero, pBuf = IntPtr.Zero;
        try {
            EnsureOk(BCryptOpenAlgorithmProvider(out hAlg, "ECDH_P256", null, 0), "Open(ECDH_P256)");
            EnsureOk(BCryptGenerateKeyPair(hAlg, out hCli, 256, 0), "GenerateKeyPair");
            EnsureOk(BCryptFinalizeKeyPair(hCli, 0), "FinalizeKeyPair");

            int expLen;
            EnsureOk(BCryptExportKey(hCli, IntPtr.Zero, "ECCPUBLICBLOB", null, 0, out expLen, 0), "ExportKey(size)");
            byte[] cliBlob = new byte[expLen];
            EnsureOk(BCryptExportKey(hCli, IntPtr.Zero, "ECCPUBLICBLOB", cliBlob, cliBlob.Length, out expLen, 0), "ExportKey");

            byte[] cliSpki = new byte[P256SpkiPrefix.Length + 64];
            Buffer.BlockCopy(P256SpkiPrefix, 0, cliSpki, 0, P256SpkiPrefix.Length);
            Buffer.BlockCopy(cliBlob, 8, cliSpki, P256SpkiPrefix.Length, 64);
            clientSpkiB64 = Convert.ToBase64String(cliSpki);

            EnsureOk(BCryptImportKeyPair(hAlg, IntPtr.Zero, "ECCPUBLICBLOB", out hSrv, srvBlob, srvBlob.Length, 0), "ImportKeyPair");
            EnsureOk(BCryptSecretAgreement(hCli, hSrv, out hSec, 0), "SecretAgreement");

            string hashName = "SHA256";
            pHash = Marshal.StringToHGlobalUni(hashName);
            var buf = new BCRYPT_BUFFER {
                cbBuffer = (uint)((hashName.Length + 1) * 2),
                BufferType = 0, // KDF_HASH_ALGORITHM
                pvBuffer = pHash
            };
            pBuf = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(BCRYPT_BUFFER)));
            Marshal.StructureToPtr(buf, pBuf, false);
            var desc = new BCRYPT_BUFFER_DESC { ulVersion = 0, cBuffers = 1, pBuffers = pBuf };

            symKey32 = new byte[32];
            int outLen;
            EnsureOk(BCryptDeriveKey(hSec, "HASH", ref desc, symKey32, symKey32.Length, out outLen, 0), "DeriveKey(SHA256)");
        } finally {
            if (pBuf != IntPtr.Zero) Marshal.FreeHGlobal(pBuf);
            if (pHash != IntPtr.Zero) Marshal.FreeHGlobal(pHash);
            if (hSec != IntPtr.Zero) BCryptDestroySecret(hSec);
            if (hSrv != IntPtr.Zero) BCryptDestroyKey(hSrv);
            if (hCli != IntPtr.Zero) BCryptDestroyKey(hCli);
            if (hAlg != IntPtr.Zero) BCryptCloseAlgorithmProvider(hAlg, 0);
        }
    }

    public static byte[] AesGcmEncrypt(byte[] key, byte[] nonce12, byte[] plaintext) {
        IntPtr hAlg = IntPtr.Zero, hKey = IntPtr.Zero, pNonce = IntPtr.Zero, pTag = IntPtr.Zero;
        try {
            EnsureOk(BCryptOpenAlgorithmProvider(out hAlg, "AES", null, 0), "Open(AES)");
            byte[] gcmMode = Encoding.Unicode.GetBytes("ChainingModeGCM\0");
            EnsureOk(BCryptSetProperty(hAlg, "ChainingMode", gcmMode, gcmMode.Length, 0), "SetProperty(GCM)");
            EnsureOk(BCryptGenerateSymmetricKey(hAlg, out hKey, IntPtr.Zero, 0, key, key.Length, 0), "GenerateSymmetricKey");

            pNonce = Marshal.AllocHGlobal(12);
            Marshal.Copy(nonce12, 0, pNonce, 12);
            pTag = Marshal.AllocHGlobal(16);

            var info = new BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO {
                cbSize = (uint)Marshal.SizeOf(typeof(BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO)),
                dwInfoVersion = BCRYPT_AUTH_MODE_INFO_VERSION,
                pbNonce = pNonce, cbNonce = 12,
                pbTag = pTag, cbTag = 16
            };

            byte[] cipher = new byte[plaintext.Length];
            int outLen;
            EnsureOk(BCryptEncrypt(hKey, plaintext, plaintext.Length, ref info, IntPtr.Zero, 0, cipher, cipher.Length, out outLen, 0), "AesGcmEncrypt");

            byte[] tag = new byte[16];
            Marshal.Copy(pTag, tag, 0, 16);

            byte[] packed = new byte[12 + outLen + 16];
            Buffer.BlockCopy(nonce12, 0, packed, 0, 12);
            Buffer.BlockCopy(cipher, 0, packed, 12, outLen);
            Buffer.BlockCopy(tag, 0, packed, 12 + outLen, 16);
            return packed;
        } finally {
            if (pTag != IntPtr.Zero) Marshal.FreeHGlobal(pTag);
            if (pNonce != IntPtr.Zero) Marshal.FreeHGlobal(pNonce);
            if (hKey != IntPtr.Zero) BCryptDestroyKey(hKey);
            if (hAlg != IntPtr.Zero) BCryptCloseAlgorithmProvider(hAlg, 0);
        }
    }

    public static byte[] AesGcmDecrypt(byte[] key, byte[] packed) {
        if (packed.Length < 28) throw new InvalidOperationException("密文长度不足。");
        int clen = packed.Length - 28;
        byte[] nonce = new byte[12];
        byte[] cipher = new byte[clen];
        byte[] tag = new byte[16];
        Buffer.BlockCopy(packed, 0, nonce, 0, 12);
        Buffer.BlockCopy(packed, 12, cipher, 0, clen);
        Buffer.BlockCopy(packed, 12 + clen, tag, 0, 16);

        IntPtr hAlg = IntPtr.Zero, hKey = IntPtr.Zero, pNonce = IntPtr.Zero, pTag = IntPtr.Zero;
        try {
            EnsureOk(BCryptOpenAlgorithmProvider(out hAlg, "AES", null, 0), "Open(AES)");
            byte[] gcmMode = Encoding.Unicode.GetBytes("ChainingModeGCM\0");
            EnsureOk(BCryptSetProperty(hAlg, "ChainingMode", gcmMode, gcmMode.Length, 0), "SetProperty(GCM)");
            EnsureOk(BCryptGenerateSymmetricKey(hAlg, out hKey, IntPtr.Zero, 0, key, key.Length, 0), "GenerateSymmetricKey");

            pNonce = Marshal.AllocHGlobal(12);
            Marshal.Copy(nonce, 0, pNonce, 12);
            pTag = Marshal.AllocHGlobal(16);
            Marshal.Copy(tag, 0, pTag, 16);

            var info = new BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO {
                cbSize = (uint)Marshal.SizeOf(typeof(BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO)),
                dwInfoVersion = BCRYPT_AUTH_MODE_INFO_VERSION,
                pbNonce = pNonce, cbNonce = 12,
                pbTag = pTag, cbTag = 16
            };

            byte[] plain = new byte[clen];
            int outLen;
            EnsureOk(BCryptDecrypt(hKey, cipher, clen, ref info, IntPtr.Zero, 0, plain, plain.Length, out outLen, 0), "AesGcmDecrypt");
            if (outLen != clen) {
                byte[] trimmed = new byte[outLen];
                Buffer.BlockCopy(plain, 0, trimmed, 0, outLen);
                return trimmed;
            }
            return plain;
        } finally {
            if (pTag != IntPtr.Zero) Marshal.FreeHGlobal(pTag);
            if (pNonce != IntPtr.Zero) Marshal.FreeHGlobal(pNonce);
            if (hKey != IntPtr.Zero) BCryptDestroyKey(hKey);
            if (hAlg != IntPtr.Zero) BCryptCloseAlgorithmProvider(hAlg, 0);
        }
    }

    public static string Md5Hex(string text) {
        using (var md5 = MD5.Create()) {
            byte[] hash = md5.ComputeHash(Encoding.UTF8.GetBytes(text));
            return BitConverter.ToString(hash).Replace("-", "").ToLowerInvariant();
        }
    }
}
'@
    Add-Type -TypeDefinition $csharpSource -Language CSharp
}

# ============================================================================
# 2. HTTP 与辅助函数（显式 UTF-8 读取，彻底避开 PS 5.1 乱码问题）
# ============================================================================
function Invoke-Utf8Http {
    param(
        [Parameter(Mandatory)][string]$Url,
        [string]$Method = "GET",
        [hashtable]$Headers = @{},
        [string]$Body = $null,
        [int]$TimeoutMs = 20000
    )
    $req = [System.Net.HttpWebRequest]::Create($Url)
    $req.Method = $Method
    $req.Timeout = $TimeoutMs
    $req.ReadWriteTimeout = $TimeoutMs
    $req.AutomaticDecompression = [System.Net.DecompressionMethods]::GZip -bor [System.Net.DecompressionMethods]::Deflate

    foreach ($k in $Headers.Keys) {
        $v = [string]$Headers[$k]
        switch ($k.ToLowerInvariant()) {
            "content-type" { $req.ContentType = $v }
            "accept"       { $req.Accept = $v }
            "user-agent"   { $req.UserAgent = $v }
            default        { $req.Headers[$k] = $v }
        }
    }

    if ($Method -ne "GET" -and -not [string]::IsNullOrEmpty($Body)) {
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($Body)
        $req.ContentLength = $bytes.Length
        $stream = $req.GetRequestStream()
        try { $stream.Write($bytes, 0, $bytes.Length) } finally { $stream.Dispose() }
    }

    $resp = $req.GetResponse()
    try {
        $reader = New-Object System.IO.StreamReader($resp.GetResponseStream(), [System.Text.Encoding]::UTF8)
        try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
    } finally {
        $resp.Close()
    }
}

function Find-GameDirs {
    param([string]$ManualDir)
    $found = New-Object System.Collections.Generic.List[string]
    if ($ManualDir) {
        if (Test-Path -LiteralPath $ManualDir) { $found.Add($ManualDir) }
        return $found
    }

    $launchers = @("SilverPalaceLauncherCN", "SilverPalaceLauncherGlobal", "SilverPalaceLauncherEpic")
    foreach ($l in $launchers) {
        $bind = Join-Path (Join-Path $env:APPDATA $l) "game_install_binding.conf.dat"
        if (Test-Path -LiteralPath $bind) {
            $txt = Get-Content -LiteralPath $bind -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
            if ($txt) {
                foreach ($m in [regex]::Matches($txt, '"([^"]*(?:Silver\s*Palace|SilverPalace)[^"]*)"', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)) {
                    $p = $m.Groups[1].Value -replace '\\\\', '\'
                    if ((Test-Path -LiteralPath $p) -and -not $found.Contains($p)) {
                        $found.Add($p)
                    }
                }
            }
        }
    }
    return $found
}

function Find-HeSdkDataDir {
    param([string]$RootDir)
    $specs = @(
        @("SilverPalace\Saved\HeSDK\Data", $false),
        @("SilverPalace\Saved\HeSDKGlobal\Data", $true),
        @("Saved\HeSDK\Data", $false),
        @("Saved\HeSDKGlobal\Data", $true),
        @("", ($RootDir -match 'Global'))
    )
    foreach ($sp in $specs) {
        $cand = if ($sp[0]) { Join-Path $RootDir $sp[0] } else { $RootDir }
        if ((Test-Path -LiteralPath (Join-Path $cand "HeSDK")) -and
            (Test-Path -LiteralPath (Join-Path $cand "HeSDK.crc")) -and
            (Test-Path -LiteralPath (Join-Path $cand ".kv_mk.bin"))) {
            return @{ DataDir = $cand; IsGlobal = [bool]$sp[1] }
        }
    }
    return $null
}

function Resolve-DeviceUdid {
    param([bool]$IsGlobal, [string]$FallbackKey)
    $regPaths = if ($IsGlobal) {
        @(
            "HKLM:\Software\Happyelements\SilverPalaceLauncherGlobal",
            "HKLM:\Software\WOW6432Node\Happyelements\SilverPalaceLauncherGlobal",
            "HKCU:\Software\Happyelements\SilverPalaceLauncherGlobal",
            "HKLM:\Software\Happyelements\Epic GamesSilverPalaceLauncherEpic",
            "HKCU:\Software\Happyelements\Epic GamesSilverPalaceLauncherEpic"
        )
    } else {
        @(
            "HKLM:\Software\Happyelements\SilverPalaceLauncherCN",
            "HKLM:\Software\WOW6432Node\Happyelements\SilverPalaceLauncherCN",
            "HKCU:\Software\Happyelements\SilverPalaceLauncherCN"
        )
    }

    foreach ($rp in $regPaths) {
        try {
            if (Test-Path $rp) {
                $val = (Get-ItemProperty -Path $rp -Name "DeviceUDID" -ErrorAction Stop).DeviceUDID
                if ($val -and $val.Trim()) { return $val.Trim() }
            }
        } catch {}
    }

    if ($FallbackKey) { return $FallbackKey }
    throw "未能从注册表读取 DeviceUDID，请确认已通过官方启动器启动过游戏。"
}

function Load-HeSdkSession {
    param([string]$RootDir)
    $loc = Find-HeSdkDataDir -RootDir $RootDir
    if ($null -eq $loc) { return $null }

    $kv = $null
    $userJson = [SilverPalaceHelper]::DecryptOnekeyUserInfo($loc.DataDir, [ref]$kv)
    $u = $userJson | ConvertFrom-Json

    $roleId  = if ($kv.ContainsKey("HeSDKUserInfo.HeSDKGameRoleId"))   { $kv["HeSDKUserInfo.HeSDKGameRoleId"] } else { "" }
    $userId  = if ($kv.ContainsKey("HeSDKUserInfo.HeSDKGameUserId"))   { $kv["HeSDKUserInfo.HeSDKGameUserId"] } else { "" }
    $srvId   = if ($kv.ContainsKey("HeSDKUserInfo.HeSDKGameServerId")) { $kv["HeSDKUserInfo.HeSDKGameServerId"] } else { "" }
    $notify  = if ($kv.ContainsKey("HeSDKUserInfo.HeSDKGameNotifyId")) { $kv["HeSDKUserInfo.HeSDKGameNotifyId"] } else { "" }
    $bundle  = if ($kv.ContainsKey("HeSDKMetaInfo.LastBundleId"))      { $kv["HeSDKMetaInfo.LastBundleId"] } else { "" }
    $gameVer = if ($kv.ContainsKey("HeSDKMetaInfo.LastVersion"))       { $kv["HeSDKMetaInfo.LastVersion"] } else { "1.0.0.0" }
    $instKey = if ($kv.ContainsKey("HeSDKDC.InstallKey"))              { $kv["HeSDKDC.InstallKey"] } else { "" }

    $cTok = [string]$u.ChannelToken
    $hTok = [string]$u.HeiToken
    if (-not ($cTok -and $hTok -and $roleId -and $userId)) {
        throw "HeSDK 缓存缺少必要字段，请先登录进入游戏主界面后再试。"
    }

    $isGlobal = $loc.IsGlobal -or ($bundle -match 'elementagames') -or ($notify -and ($notify -notmatch '_cn'))
    $udid = Resolve-DeviceUdid -IsGlobal $isGlobal -FallbackKey $instKey

    if ($isGlobal) {
        $regMatch = [regex]::Match($notify.Trim(), 'official_([a-z0-9]+)$', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $region = if ($regMatch.Success) { $regMatch.Groups[1].Value.ToLowerInvariant() } else { "asia" }
        $sdkBase = "https://login.elementagames.com/v3"
        $dcAppId = "silver_pcen_prod"
        $gachaHost = "pd-release-$region-gacha.silverpalacegame.com"
        $lang = "c_zhtw"
        $defChannel = "google"
    } else {
        $region = "cn"
        $sdkBase = "https://loginapi.leyuansu.com/v3"
        $dcAppId = "silver_pccn_prod"
        $gachaHost = "pd-release-cn-gacha.happyelement.com.cn"
        $lang = "c_zh"
        $defChannel = "he"
    }

    $chName = if ($u.ChannelName) { [string]$u.ChannelName } else { $defChannel }

    return [pscustomobject]@{
        GameRoot     = $RootDir
        DataDir      = $loc.DataDir
        IsGlobal     = $isGlobal
        SdkBaseUrl   = $sdkBase
        DcAppId      = $dcAppId
        GachaHost    = $gachaHost
        Region       = $region
        Lang         = $lang
        RoleId       = $roleId
        ServerId     = $srvId
        UserId       = $userId
        ChannelName  = $chName
        ChannelToken = $cTok
        HeiToken     = $hTok
        Udid         = $udid
        GameVersion  = $gameVer
    }
}

function Request-OneTimeTicket {
    param($Session)
    $symKey = $null
    $cliPubB64 = $null
    [SilverPalaceHelper]::EcdhP256DeriveKey([SilverPalaceHelper]::SdkServerPubB64, [ref]$symKey, [ref]$cliPubB64)

    $payloadJson = ([ordered]@{
        channelToken = $Session.ChannelToken
        heiToken     = $Session.HeiToken
        udid         = $Session.Udid
        channelName  = $Session.ChannelName
    } | ConvertTo-Json -Compress)

    $plainBytes = [System.Text.Encoding]::UTF8.GetBytes($payloadJson)
    $nonce = New-Object byte[] 12
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($nonce) } finally { $rng.Dispose() }

    $encBytes = [SilverPalaceHelper]::AesGcmEncrypt($symKey, $nonce, $plainBytes)
    $b64Body = [Convert]::ToBase64String($encBytes)

    $headers = @{
        "Content-Type"              = "application/json"
        "Accept"                    = "application/json"
        "Lys-Service"               = "app"
        "Lys-Client-Pub"            = $cliPubB64
        "lys-request-base64encoded" = "true"
        "sdk-udid"                  = $Session.Udid
        "sdk-appid"                 = "silver"
        "sdk-channelname"           = $Session.ChannelName
        "sdk-gameversion"           = $Session.GameVersion
        "sdk-platform"              = "windows"
        "Lys-TraceId"               = ([Guid]::NewGuid().ToString("N"))
        "Lys-DcAppId"               = $Session.DcAppId
        "Lys-SessionId"             = ([Guid]::NewGuid().ToString("N").ToUpperInvariant())
        "Lys-PageSource"            = "login"
    }

    $respText = Invoke-Utf8Http -Url "$($Session.SdkBaseUrl)/api/v3/passport/authorize" -Method "POST" -Headers $headers -Body $b64Body
    $doc = $respText | ConvertFrom-Json
    if ($doc.code -ne 0) {
        throw "官方鉴权未通过 (code=$($doc.code): $($doc.message))，请重新登录一次游戏后再试。"
    }
    $decPlain = [SilverPalaceHelper]::AesGcmDecrypt($symKey, [Convert]::FromBase64String([string]$doc.data))
    $auth = ([System.Text.Encoding]::UTF8.GetString($decPlain)) | ConvertFrom-Json
    if (-not $auth.ticket) { throw "鉴权响应中未返回一次性 ticket。" }
    return [string]$auth.ticket
}

function Get-PoolAccess {
    param($Session, [string]$PoolId, [string]$Ticket)
    $tzSec = [int]([System.TimeZoneInfo]::Local.GetUtcOffset([DateTimeOffset]::UtcNow).TotalSeconds)
    $ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds().ToString()

    $params = [ordered]@{
        inapp      = "1"
        lang       = $Session.Lang
        packtype   = "release"
        pool_id    = $PoolId
        region     = $Session.Region
        role_id    = $Session.RoleId
        ticket     = $Ticket
        timeoffset = "$tzSec"
        timestamp  = $ts
        udid       = $Session.Udid
        user_id    = $Session.UserId
        world_id   = $Session.ServerId
    }

    $parts = foreach ($k in ($params.Keys | Sort-Object)) {
        "$k=$([System.Uri]::EscapeDataString([string]$params[$k]))"
    }
    $formatted = $parts -join "&"
    $sign = [SilverPalaceHelper]::Md5Hex($formatted + [SilverPalaceHelper]::GachaSecret)
    $origin = "https://$($Session.GachaHost)"
    $redirectUrl = "$origin/gacha/redirect?$formatted&sign=$sign"

    $html = Invoke-Utf8Http -Url $redirectUrl
    $mTok = [regex]::Match($html, 'GACHA_ACCESS_TOKEN\s*=\s*"([^"]+)"')
    if (-not $mTok.Success) { throw "未能从抽卡页面解析到临时访问令牌。" }

    $mList = [regex]::Match($html, 'GACHA_LIST_URL\s*=\s*"([^"]+)"')
    $listPath = if ($mList.Success) { $mList.Groups[1].Value } else { "/server/index.php/gacha/get_list" }
    $listUrl = if ($listPath.StartsWith("http")) { $listPath } else { "$origin$listPath" }

    return @{ Token = $mTok.Groups[1].Value; ListUrl = $listUrl }
}

function Get-PoolRecords {
    param([string]$ListUrl, [string]$BearerToken, [string]$PoolId, [int]$StepDelayMs)
    $records = New-Object System.Collections.Generic.List[object]
    $seenCursors = New-Object 'System.Collections.Generic.HashSet[string]'
    $page = 1
    $cursor = ""
    $poolName = ""

    while ($page -le 500) {
        if ($page -gt 1) { Start-Sleep -Milliseconds $StepDelayMs }
        $tsMs = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
        $encCur = [System.Uri]::EscapeDataString($cursor)
        $url = "${ListUrl}?page=${page}&cursor=${encCur}&t=${tsMs}"

        $payload = $null
        for ($attempt = 0; $attempt -lt 4; $attempt++) {
            try {
                $body = Invoke-Utf8Http -Url $url -Headers @{ Authorization = "Bearer $BearerToken" }
                $payload = $body | ConvertFrom-Json
                if ($null -ne $payload -and $payload.code -eq 429) {
                    $waitMs = ($attempt + 1) * 1500
                    Write-Host "    [限流] pool=$PoolId 第 $page 页等待 $([Math]::Round($waitMs/1000.0,1))s 后重试..." -ForegroundColor Yellow
                    Start-Sleep -Milliseconds $waitMs
                    continue
                }
                break
            } catch [System.Net.WebException] {
                $status = 0
                if ($_.Exception.Response) {
                    try { $status = [int]$_.Exception.Response.StatusCode } catch {}
                    try { $_.Exception.Response.Close() } catch {}
                }
                if ($status -in @(429, 500, 502, 503, 504) -and $attempt -lt 3) {
                    $waitMs = ($attempt + 1) * 1500
                    Write-Host "    [HTTP $status] pool=$PoolId 第 $page 页等待 $([Math]::Round($waitMs/1000.0,1))s 后重试..." -ForegroundColor Yellow
                    Start-Sleep -Milliseconds $waitMs
                    continue
                }
                throw
            }
        }

        if ($null -eq $payload -or $payload.code -ne 0 -or $null -eq $payload.data) { break }
        $rows = $payload.data.log_data
        if ($null -eq $rows -or $rows.Count -eq 0) { break }

        foreach ($row in $rows) {
            if (-not $poolName -and $row.pool_type_name) { $poolName = [string]$row.pool_type_name }
            $records.Add([ordered]@{
                pool_type_name = [string]$row.pool_type_name
                item_name      = [string]$row.item_name
                item_type_name = [string]$row.item_type_name
                date           = [string]$row.date
                level          = [int]$row.level
            })
        }

        $nextCur = if ($payload.data.PSObject.Properties['next_cursor'] -and $payload.data.next_cursor) {
            [string]$payload.data.next_cursor
        } else { "" }

        if (-not $nextCur -or -not $seenCursors.Add($nextCur)) { break }
        $cursor = $nextCur
        $page++
    }

    return @{
        PoolName = $poolName
        Records  = @($records.ToArray())
    }
}

function New-SP1Token {
    param([hashtable]$CompactPayload)
    $json = $CompactPayload | ConvertTo-Json -Depth 10 -Compress
    $rawBytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $ms = New-Object System.IO.MemoryStream
    try {
        $gz = New-Object System.IO.Compression.GZipStream($ms, [System.IO.Compression.CompressionMode]::Compress, $true)
        try { $gz.Write($rawBytes, 0, $rawBytes.Length) } finally { $gz.Dispose() }
        $b64 = [Convert]::ToBase64String($ms.ToArray()).Replace('+', '-').Replace('/', '_').TrimEnd('=')
        return "SP1:$b64"
    } finally {
        $ms.Dispose()
    }
}

# ============================================================================
# 3. 主流程
# ============================================================================
Write-Host ""
Write-Host "============================================================" -ForegroundColor DarkYellow
Write-Host "  白银之城 · 破幕记录本机采集脚本 (PowerShell 零依赖版)" -ForegroundColor Yellow
Write-Host "  只读本地缓存 · 免开游戏 · 免装证书 · 凭证不出本机" -ForegroundColor Gray
Write-Host "============================================================" -ForegroundColor DarkYellow
Write-Host ""

Write-Host "[1/3] 正在查找本机《白银之城》HeSDK 登录缓存..." -ForegroundColor Cyan
$dirs = Find-GameDirs -ManualDir $GameDir
if ($dirs.Count -eq 0) {
    throw "未自动检测到《白银之城》安装目录，请使用 -GameDir `"<游戏根目录>`" 手动指定。"
}

$session = $null
foreach ($d in $dirs) {
    try {
        $cand = Load-HeSdkSession -RootDir $d
        if ($null -ne $cand) {
            $session = $cand
            break
        }
    } catch {
        Write-Host "  [跳过] $d : $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

if ($null -eq $session) {
    throw "未找到有效的 HeSDK 登录缓存，请确认已登录过游戏主界面。"
}

$maskedUid = if ($session.RoleId.Length -gt 5) {
    $session.RoleId.Substring(0, 3) + "****" + $session.RoleId.Substring($session.RoleId.Length - 2)
} else { $session.RoleId }
Write-Host "  [OK] 游戏目录：$($session.GameRoot)" -ForegroundColor Green
Write-Host "  [OK] 检测到账号 UID=$maskedUid | 区服=$($session.Region.ToUpperInvariant()) | 接口=$($session.GachaHost)" -ForegroundColor Green
Write-Host ""

Write-Host "[2/3] 正在直连官方接口拉取全 5 个卡池..." -ForegroundColor Cyan
$poolSpecs = @(
    @{ Id = "2001"; Name = "限时剧目" },
    @{ Id = "3001"; Name = "限时独白" },
    @{ Id = "1001"; Name = "固定剧目" },
    @{ Id = "1002"; Name = "固定独白" },
    @{ Id = "4001"; Name = "首演剧目" }
)

$poolsOut = [ordered]@{}
$compactPools = [ordered]@{}
$totalCount = 0

for ($i = 0; $i -lt $poolSpecs.Count; $i++) {
    $sp = $poolSpecs[$i]
    if ($i -gt 0) { Start-Sleep -Milliseconds $DelayMs }
    try {
        $ticket = Request-OneTimeTicket -Session $session
        $access = Get-PoolAccess -Session $session -PoolId $sp.Id -Ticket $ticket
        $res = Get-PoolRecords -ListUrl $access.ListUrl -BearerToken $access.Token -PoolId $sp.Id -StepDelayMs $DelayMs
        $title = if ($res.PoolName) { $res.PoolName } else { $sp.Name }
        $recs = $res.Records

        $poolsOut[$sp.Id] = [ordered]@{
            pool_id   = $sp.Id
            pool_name = $title
            count     = $recs.Count
            records   = $recs
        }
        $totalCount += $recs.Count

        if ($recs.Count -gt 0) {
            $compactRecs = foreach ($r in $recs) {
                [ordered]@{ p = $r.pool_type_name; n = $r.item_name; t = $r.item_type_name; d = $r.date; l = $r.level }
            }
            $compactPools[$sp.Id] = [ordered]@{
                pool_id   = $sp.Id
                pool_name = $title
                records   = @($compactRecs)
            }
        }

        $fives = @($recs | Where-Object { $_.level -ge 3 } | ForEach-Object {
            if ($_.level -eq 4) { "$($_.item_name)(UP)" } else { "$($_.item_name)" }
        })
        $hint = if ($fives.Count -gt 0) { " | 5★($($fives.Count)): $($fives -join ', ')" } else { "" }
        Write-Host ("  [OK] {0} ({1}): {2} 抽{3}" -f $title, $sp.Id, $recs.Count, $hint) -ForegroundColor Green
    } catch {
        Write-Host ("  [WARN] {0} ({1}) 拉取失败: {2}" -f $sp.Name, $sp.Id, $_.Exception.Message) -ForegroundColor Yellow
    }
}

if ($poolsOut.Count -eq 0) {
    throw "未能抓取到任何卡池数据，请检查网络连接或重新登录一次游戏后再试。"
}

$exportedAt = [DateTimeOffset]::UtcNow.ToString("o")
$exportObj = [ordered]@{
    format      = "silver-palace-gacha-raw"
    version     = 1
    exported_at = $exportedAt
    region      = $session.Region
    lang        = $session.Lang
    role_id     = $session.RoleId
    total_count = $totalCount
    pools       = $poolsOut
}

if (-not $OutPath) {
    $baseDir = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
    $OutPath = Join-Path $baseDir "gacha_records_$($session.RoleId).json"
}
$jsonOut = $exportObj | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText($OutPath, $jsonOut, (New-Object System.Text.UTF8Encoding($false)))

$sp1Token = New-SP1Token -CompactPayload ([ordered]@{
    format      = "silver-palace-gacha-compact"
    version     = 1
    exported_at = $exportedAt
    region      = $session.Region
    role_id     = $session.RoleId
    pools       = $compactPools
})

if (-not $NoClipboard) {
    try { Set-Clipboard -Value $sp1Token } catch {}
}

Write-Host ""
Write-Host "[3/3] 采集完成！" -ForegroundColor Green
Write-Host "  共获取记录：$totalCount 抽（横跨 $($poolsOut.Count) 个卡池）" -ForegroundColor White
Write-Host "  JSON 备份 ：$OutPath" -ForegroundColor Gray
if (-not $NoClipboard) {
    Write-Host "  导入码已复制到剪贴板（SP1 长度 $($sp1Token.Length) 字符），回到分析页按 Ctrl+V 即可导入！" -ForegroundColor Cyan
}

if ($WebUrl -and -not $NoOpenBrowser) {
    $cleanBase = ($WebUrl -split '#', 2)[0]
    $encTok = [System.Uri]::EscapeDataString($sp1Token)
    if ($encTok.Length -le 24000) {
        $target = "$cleanBase#import=$encTok"
        Write-Host "  正在打开分析网页并自动导入..." -ForegroundColor Cyan
        Start-Process $target
    } else {
        Write-Host "  记录较多，正在打开分析网页，打开后直接按 Ctrl+V 即可导入..." -ForegroundColor Cyan
        Start-Process $cleanBase
    }
}
Write-Host ""
