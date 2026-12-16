# Pose les cles du monteur sur GitHub (LibertadIA05/monteur-ia), une fois. Rien ne s'affiche a l'ecran.
# - ANTHROPIC_API_KEY et MISTRAL_API_KEY : reprises de tes variables Windows
# - le jeton kDrive : colle-le quand on te le demande (il est aussi garde dans tes variables Windows, KDRIVE_TOKEN)
# - le numero du kDrive : lu dans l'adresse de ton kDrive ouvert dans le navigateur
$ErrorActionPreference = "Stop"
$depot = "LibertadIA05/monteur-ia"

foreach ($nom in @("ANTHROPIC_API_KEY", "MISTRAL_API_KEY")) {
    $v = [Environment]::GetEnvironmentVariable($nom, "User")
    if (-not $v) { throw "$nom absente de tes variables Windows" }
    $v | gh secret set $nom --repo $depot
    Write-Host "$nom posee sur GitHub"
}

$s = Read-Host -AsSecureString "Colle le jeton kDrive (portee drive), puis Entree"
$jeton = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
if ($jeton.Length -lt 20) { throw "jeton trop court" }
$jeton | gh secret set KDRIVE_TOKEN --repo $depot
[Environment]::SetEnvironmentVariable("KDRIVE_TOKEN", $jeton, "User")
Write-Host "KDRIVE_TOKEN posee sur GitHub et dans tes variables Windows"

$adresse = Read-Host "Colle l'adresse de ton kDrive ouvert dans le navigateur (elle contient /drive/<numero>/)"
if ($adresse -notmatch "/drive/(\d+)") { throw "pas de /drive/<numero>/ dans cette adresse" }
gh variable set KDRIVE_ID --repo $depot --body $Matches[1]
[Environment]::SetEnvironmentVariable("KDRIVE_ID", $Matches[1], "User")
Write-Host ("KDRIVE_ID = {0} pose. C'est fini : dis-le a Claude." -f $Matches[1])
