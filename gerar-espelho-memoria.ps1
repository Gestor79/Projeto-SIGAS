<#
  ============================================================================
  SIGAS — Gerador do espelho sigasMemory.js
  ============================================================================
  O Apps Script não aceita .md. O conteúdo canônico da memória vive em
  sigasMemory.md; este script gera o espelho sigasMemory.js (mesmo conteúdo,
  linha a linha, prefixado com "// ") que é o arquivo enviado pelo clasp.

  Uso (a partir da raiz do projeto):
      powershell -ExecutionPolicy Bypass -File gerar-espelho-memoria.ps1

  Regra (AGENTS.js §1.3): regenere o espelho no MESMO commit da alteração do
  .md. NUNCA edite sigasMemory.js manualmente.
  ============================================================================
#>
$ErrorActionPreference = 'Stop'

$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
$md = Join-Path $raiz 'sigasMemory.md'
$js = Join-Path $raiz 'sigasMemory.js'

if (-not (Test-Path $md)) {
  Write-Host 'ERRO: sigasMemory.md nao encontrado na raiz do projeto.' -ForegroundColor Red
  exit 1
}

$cabecalho = @(
  '// === SIGAS MEMORY - ESPELHO DE sigasMemory.md ===============================',
  '//',
  '// Este arquivo existe para que a memoria viaje com o projeto Apps Script',
  '// (o clasp nao envia .md). A FONTE CANONICA e sigasMemory.md.',
  '//',
  '// REGRA: ao alterar sigasMemory.md, regenere este espelho no mesmo commit.',
  '// NAO editar este arquivo manualmente.',
  '//',
  '// Se este arquivo veio de um clasp pull, recrie sigasMemory.md removendo o',
  '// prefixo // de cada linha.',
  '//',
  '// Gerado por gerar-espelho-memoria.ps1 - mesmo conteudo do .md, linha a linha.',
  '// ============================================================================'
)

$linhasMd = Get-Content $md -Encoding UTF8
$corpo = @()
foreach ($l in $linhasMd) {
  if ($l -eq '') { $corpo += '//' } else { $corpo += ('// ' + $l) }
}

$saida = @($cabecalho + '//' + $corpo)
# UTF-8 SEM BOM e com LF (mesmo padrao do .md; o .gitattributes forca eol=lf).
$utf8SemBom = New-Object System.Text.UTF8Encoding($false)
$texto = ([string]::Join("`n", $saida)) + "`n"
[System.IO.File]::WriteAllText($js, $texto, $utf8SemBom)

Write-Host ("OK: sigasMemory.js regenerado ({0} linhas a partir de {1} linhas do .md)." -f $corpo.Count, $linhasMd.Count) -ForegroundColor Green
exit 0
