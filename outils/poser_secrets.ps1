# Pose la cle API Anthropic du monteur sur GitHub (LibertadIA05/monteur-ia). Rien ne s'affiche a l'ecran.
# Le monteur n'utilise plus Mistral : la transcription se fait par Whisper sur le serveur (16/12/2026).
# Le jeton kDrive (deja pose) n'est redemande que s'il manque sur GitHub.
$ErrorActionPreference = "Stop"
$depot = "LibertadIA05/monteur-ia"

function Lire-Secret($invite) {
    $s = Read-Host -AsSecureString $invite
    [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
}

$cle = (Lire-Secret "Colle ta nouvelle cle API Anthropic (sk-ant-...), puis Entree").Trim()
if (-not $cle.StartsWith("sk-ant-")) { throw "ce n'est pas une cle API Anthropic (elle commence par sk-ant-)" }
$cle | gh secret set ANTHROPIC_API_KEY --repo $depot
Write-Host "ANTHROPIC_API_KEY remplacee sur GitHub"

$r = Read-Host "La mettre aussi a la place de l'ancienne dans tes variables Windows ? (o/n)"
if ($r -eq "o") {
    [Environment]::SetEnvironmentVariable("ANTHROPIC_API_KEY", $cle, "User")
    Write-Host "ANTHROPIC_API_KEY remplacee dans tes variables Windows"
}

$secrets = gh secret list --repo $depot
if ($secrets -match "MISTRAL_API_KEY") { gh secret delete MISTRAL_API_KEY --repo $depot; Write-Host "MISTRAL_API_KEY retiree de GitHub" }
if (-not ($secrets -match "KDRIVE_TOKEN")) {
    $jeton = (Lire-Secret "Colle le jeton kDrive (portee drive), puis Entree").Trim()
    $jeton | gh secret set KDRIVE_TOKEN --repo $depot
    [Environment]::SetEnvironmentVariable("KDRIVE_TOKEN", $jeton, "User")
    Write-Host "KDRIVE_TOKEN posee sur GitHub"
}
Write-Host "C'est fini : dis-le a Claude."
