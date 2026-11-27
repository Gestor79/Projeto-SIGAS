<#
  ============================================================================
  SIGAS — Verificação do escopo de envio do clasp (guard do item C06)
  ============================================================================
  Confere que o conjunto de arquivos que o clasp enviaria ao Apps Script é
  EXATAMENTE a lista esperada.

  Uso (a partir da raiz do projeto):
      powershell -ExecutionPolicy Bypass -File verificar-escopo-clasp.ps1

  Saída:
      exit 0 -> escopo correto
      exit 1 -> escopo divergente (NÃO faça `clasp push` antes de corrigir)

  Contexto: sem .claspignore + skipSubdirectories, o clasp enviava backup/**
  (funções duplicadas -> projeto quebrado) e scripts externos (require/process,
  proibidos no V8). Este script impede a regressão.
  ============================================================================
#>
$ErrorActionPreference = 'Stop'

$Esperado = @(
  'appsscript.json',
  'Agents.js',
  'anvisa.js',
  'config.js',
  'diagnosticos.js',
  'index.html',
  'mdFornecedores.js',
  'mdlicitados.js',
  'mdusuarios.js',
  'menuPrincipal.html',
  'moduloFornecedores.html',
  'moduloLicitados.html',
  'moduloUsuarios.html',
  'sigasMemory.js',
  'testeSistema.js',
  'telaTestes.html',
  'testesNavegador.html',
  'testesRunner.js',
  'uteis.js'
)

$Proibidos = @(
  'package.json',
  'package-lock.json',
  '.clasprc.json',
  '.clasp.json',
  'sigasMemory.md',
  'README.md'
)

Write-Host ''
Write-Host '=== SIGAS — verificacao do escopo do clasp ===' -ForegroundColor Cyan

if (-not (Get-Command clasp -ErrorAction SilentlyContinue)) {
  Write-Host 'ERRO: clasp nao encontrado. Instale com: npm install -g @google/clasp' -ForegroundColor Red
  exit 1
}

$saida = & clasp status 2>&1 | Out-String
if ($LASTEXITCODE -ne 0) {
  Write-Host 'ERRO: `clasp status` falhou (sem login ou sem rede?).' -ForegroundColor Red
  Write-Host $saida
  exit 1
}

# Extrai apenas a secao "Tracked files:" (o que seria enviado).
$linhas = $saida -split "`r?`n"
$tracked = @()
$naSecao = $false
foreach ($l in $linhas) {
  if ($l -match '^\s*Tracked files:') { $naSecao = $true; continue }
  if ($l -match '^\s*Untracked files:') { $naSecao = $false; continue }
  if ($naSecao -and $l -match '([\\/]?)([^\s\\/]+\.(js|gs|html|json))\s*$') {
    $tracked += $Matches[2]
  }
}
$tracked = $tracked | Sort-Object -Unique

Write-Host ("Rastreados para envio: {0}" -f $tracked.Count)
$tracked | ForEach-Object { Write-Host ("  + {0}" -f $_) -ForegroundColor DarkGray }

$erros = @()

# 1) Nada fora da lista esperada.
foreach ($t in $tracked) {
  if ($Esperado -notcontains $t) {
    $erros += "ARQUIVO INESPERADO no push: $t"
  }
}

# 2) Nada da lista esperada faltando.
foreach ($e in $Esperado) {
  if ($tracked -notcontains $e) {
    $erros += "ARQUIVO ESPERADO AUSENTE no push: $e"
  }
}

# 3) Nenhum arquivo proibido (nem em subpastas).
foreach ($p in $Proibidos) {
  if ($tracked -contains $p) { $erros += "ARQUIVO PROIBIDO no push: $p" }
}
if ($tracked | Where-Object { $_ -like 'backup*' }) {
  $erros += 'A pasta backup/ NUNCA pode ser enviada (funcoes duplicadas quebram o projeto).'
}

Write-Host ''
if ($erros.Count -eq 0) {
  Write-Host 'OK: escopo do clasp correto (19 arquivos, incl. anvisa.js). Pode fazer clasp push.' -ForegroundColor Green
  exit 0
}

Write-Host 'FALHA no escopo do clasp:' -ForegroundColor Red
$erros | ForEach-Object { Write-Host ("  x {0}" -f $_) -ForegroundColor Red }
Write-Host ''
Write-Host 'Nao faca `clasp push` antes de corrigir o .claspignore / .clasp.json.' -ForegroundColor Red
exit 1
